import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()

    const x = parseInt(formData.get('x') as string)
    const y = parseInt(formData.get('y') as string)
    const width = parseInt(formData.get('width') as string)
    const height = parseInt(formData.get('height') as string)
    const email = formData.get('email') as string
    const title = formData.get('title') as string
    const linkUrl = formData.get('linkUrl') as string
    const image = formData.get('image') as File | null

    // Validation
    if (isNaN(x) || isNaN(y) || isNaN(width) || isNaN(height)) {
      return NextResponse.json({ error: 'Invalid coordinates' }, { status: 400 })
    }

    if (width < 10 || height < 10) {
      return NextResponse.json({ error: 'Minimum size is 10x10 pixels' }, { status: 400 })
    }

    if (x < 0 || y < 0 || x + width > 1000 || y + height > 1000) {
      return NextResponse.json({ error: 'Selection out of bounds' }, { status: 400 })
    }

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 })
    }

    // Check for overlapping pixels
    const existingPixels = await prisma.pixel.findMany({
      where: {
        status: { in: ['approved', 'pending'] },
      },
    })

    const overlaps = existingPixels.some((p) => {
      return !(x + width <= p.x || x >= p.x + p.width || y + height <= p.y || y >= p.y + p.height)
    })

    if (overlaps) {
      return NextResponse.json({ error: 'Selected area overlaps with existing pixels' }, { status: 400 })
    }

    // Handle image upload
    let imageUrl: string | null = null
    if (image) {
      const bytes = await image.arrayBuffer()
      const buffer = Buffer.from(bytes)

      // Create uploads directory
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
      await mkdir(uploadsDir, { recursive: true })

      // Generate unique filename
      const ext = path.extname(image.name) || '.png'
      const filename = `pixel_${x}_${y}_${Date.now()}${ext}`
      const filepath = path.join(uploadsDir, filename)

      await writeFile(filepath, buffer)
      imageUrl = `/uploads/${filename}`
    }

    // Calculate price
    const totalPixels = width * height
    const priceInCents = totalPixels * 100 // $1 per pixel = 100 cents

    // Create pixel record (pending payment)
    const pixel = await prisma.pixel.create({
      data: {
        x,
        y,
        width,
        height,
        email,
        title: title || null,
        linkUrl: linkUrl || null,
        imageUrl,
        status: 'pending',
        amountPaid: priceInCents,
      },
    })

    // TODO: Create Stripe checkout session
    // For now, return success without actual payment
    // When Stripe is configured, uncomment below:
    
    /*
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
    
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${width}x${height} Pixel Block`,
              description: `Position: (${x}, ${y}) - ${totalPixels} pixels at $1 each`,
            },
            unit_amount: priceInCents,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/buy`,
      metadata: {
        pixelId: pixel.id.toString(),
      },
    })

    // Update pixel with Stripe session ID
    await prisma.pixel.update({
      where: { id: pixel.id },
      data: { stripeSessionId: session.id },
    })

    return NextResponse.json({ checkoutUrl: session.url })
    */

    // Placeholder response (auto-approve for demo)
    await prisma.pixel.update({
      where: { id: pixel.id },
      data: { status: 'approved', paidAt: new Date() },
    })

    return NextResponse.json({
      success: true,
      pixelId: pixel.id,
      message: 'Pixel purchased! (Payment placeholder - Stripe integration pending)',
    })
  } catch (error) {
    console.error('Purchase error:', error)
    return NextResponse.json({ error: 'Failed to process purchase' }, { status: 500 })
  }
}
