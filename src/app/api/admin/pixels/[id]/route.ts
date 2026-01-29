import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { status } = await request.json()
    
    const pixel = await prisma.pixel.update({
      where: { id: parseInt(id) },
      data: { status },
    })
    
    return NextResponse.json(pixel)
  } catch (error) {
    console.error('Error updating pixel:', error)
    return NextResponse.json({ error: 'Failed to update pixel' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    await prisma.pixel.delete({
      where: { id: parseInt(id) },
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting pixel:', error)
    return NextResponse.json({ error: 'Failed to delete pixel' }, { status: 500 })
  }
}
