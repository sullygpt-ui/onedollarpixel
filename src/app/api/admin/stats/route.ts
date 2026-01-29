import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const pixels = await prisma.pixel.findMany()
    
    const stats = {
      totalPixels: pixels
        .filter((p) => p.status === 'approved')
        .reduce((acc, p) => acc + p.width * p.height, 0),
      pendingCount: pixels.filter((p) => p.status === 'pending').length,
      approvedCount: pixels.filter((p) => p.status === 'approved').length,
      totalRevenue: pixels
        .filter((p) => p.status === 'approved')
        .reduce((acc, p) => acc + (p.amountPaid || 0), 0),
    }
    
    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching stats:', error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}
