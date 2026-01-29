import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const pixels = await prisma.pixel.findMany({
      orderBy: { createdAt: 'desc' },
    })
    
    return NextResponse.json(pixels)
  } catch (error) {
    console.error('Error fetching pixels:', error)
    return NextResponse.json({ error: 'Failed to fetch pixels' }, { status: 500 })
  }
}
