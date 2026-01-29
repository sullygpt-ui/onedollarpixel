'use client'

import { useState, useRef, useEffect } from 'react'

interface Pixel {
  id: number
  x: number
  y: number
  width: number
  height: number
  imageUrl: string | null
  linkUrl: string | null
  title: string | null
}

interface PixelGridProps {
  pixels: Pixel[]
  selectionMode?: boolean
  onSelect?: (selection: { x: number; y: number; width: number; height: number }) => void
}

const GRID_SIZE = 1000
const DISPLAY_SIZE = 1000 // Display size in CSS pixels
const SCALE = DISPLAY_SIZE / GRID_SIZE

export default function PixelGrid({ pixels, selectionMode = false, onSelect }: PixelGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hoveredPixel, setHoveredPixel] = useState<Pixel | null>(null)
  const [tooltip, setTooltip] = useState<{ x: number; y: number } | null>(null)
  const [selection, setSelection] = useState<{ startX: number; startY: number; endX: number; endY: number } | null>(null)
  const [isSelecting, setIsSelecting] = useState(false)

  // Load and cache images
  const imagesRef = useRef<Map<string, HTMLImageElement>>(new Map())

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.fillStyle = '#1f2937' // gray-800
    ctx.fillRect(0, 0, DISPLAY_SIZE, DISPLAY_SIZE)

    // Draw grid lines (subtle)
    ctx.strokeStyle = '#374151' // gray-700
    ctx.lineWidth = 0.5
    for (let i = 0; i <= GRID_SIZE; i += 100) {
      ctx.beginPath()
      ctx.moveTo(i * SCALE, 0)
      ctx.lineTo(i * SCALE, DISPLAY_SIZE)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i * SCALE)
      ctx.lineTo(DISPLAY_SIZE, i * SCALE)
      ctx.stroke()
    }

    // Draw pixels
    pixels.forEach((pixel) => {
      const x = pixel.x * SCALE
      const y = pixel.y * SCALE
      const width = pixel.width * SCALE
      const height = pixel.height * SCALE

      if (pixel.imageUrl) {
        // Check if image is cached
        let img = imagesRef.current.get(pixel.imageUrl)
        if (!img) {
          img = new Image()
          img.crossOrigin = 'anonymous'
          img.src = pixel.imageUrl
          img.onload = () => {
            ctx.drawImage(img!, x, y, width, height)
          }
          imagesRef.current.set(pixel.imageUrl, img)
        } else if (img.complete) {
          ctx.drawImage(img, x, y, width, height)
        }
      } else {
        // Draw placeholder color
        ctx.fillStyle = `hsl(${(pixel.id * 37) % 360}, 70%, 50%)`
        ctx.fillRect(x, y, width, height)
      }
    })

    // Draw selection if in selection mode
    if (selection && selectionMode) {
      const x = Math.min(selection.startX, selection.endX) * SCALE
      const y = Math.min(selection.startY, selection.endY) * SCALE
      const width = Math.abs(selection.endX - selection.startX) * SCALE
      const height = Math.abs(selection.endY - selection.startY) * SCALE

      ctx.strokeStyle = '#22c55e' // green-500
      ctx.lineWidth = 2
      ctx.strokeRect(x, y, width, height)
      ctx.fillStyle = 'rgba(34, 197, 94, 0.2)'
      ctx.fillRect(x, y, width, height)
    }
  }, [pixels, selection, selectionMode])

  const getGridPosition = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return null

    const rect = canvas.getBoundingClientRect()
    const x = Math.floor((e.clientX - rect.left) / SCALE)
    const y = Math.floor((e.clientY - rect.top) / SCALE)

    return { x: Math.max(0, Math.min(GRID_SIZE - 1, x)), y: Math.max(0, Math.min(GRID_SIZE - 1, y)) }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getGridPosition(e)
    if (!pos) return

    setTooltip({ x: e.clientX, y: e.clientY })

    if (selectionMode && isSelecting && selection) {
      // Snap to 10-pixel grid
      const snappedX = Math.ceil(pos.x / 10) * 10
      const snappedY = Math.ceil(pos.y / 10) * 10
      setSelection({ ...selection, endX: snappedX, endY: snappedY })
    } else if (!selectionMode) {
      // Check if hovering over a pixel
      const hovered = pixels.find(
        (p) => pos.x >= p.x && pos.x < p.x + p.width && pos.y >= p.y && pos.y < p.y + p.height
      )
      setHoveredPixel(hovered || null)
    }
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!selectionMode) return

    const pos = getGridPosition(e)
    if (!pos) return

    // Snap to 10-pixel grid
    const snappedX = Math.floor(pos.x / 10) * 10
    const snappedY = Math.floor(pos.y / 10) * 10

    setIsSelecting(true)
    setSelection({ startX: snappedX, startY: snappedY, endX: snappedX + 10, endY: snappedY + 10 })
  }

  const handleMouseUp = () => {
    if (!selectionMode || !selection) return

    setIsSelecting(false)

    const x = Math.min(selection.startX, selection.endX)
    const y = Math.min(selection.startY, selection.endY)
    const width = Math.abs(selection.endX - selection.startX)
    const height = Math.abs(selection.endY - selection.startY)

    if (width >= 10 && height >= 10 && onSelect) {
      onSelect({ x, y, width, height })
    }
  }

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (selectionMode) return

    const pos = getGridPosition(e)
    if (!pos) return

    const clicked = pixels.find(
      (p) => pos.x >= p.x && pos.x < p.x + p.width && pos.y >= p.y && pos.y < p.y + p.height
    )

    if (clicked?.linkUrl) {
      window.open(clicked.linkUrl, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <div className="relative inline-block">
      <canvas
        ref={canvasRef}
        width={DISPLAY_SIZE}
        height={DISPLAY_SIZE}
        className={`border border-gray-600 ${selectionMode ? 'cursor-crosshair' : 'cursor-pointer'}`}
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          setHoveredPixel(null)
          setTooltip(null)
          if (isSelecting) handleMouseUp()
        }}
        onClick={handleClick}
      />

      {/* Tooltip */}
      {hoveredPixel && tooltip && (
        <div
          className="fixed z-50 bg-black text-white text-sm px-3 py-2 rounded shadow-lg pointer-events-none"
          style={{ left: tooltip.x + 10, top: tooltip.y + 10 }}
        >
          <div className="font-bold">{hoveredPixel.title || 'Untitled'}</div>
          {hoveredPixel.linkUrl && (
            <div className="text-gray-400 text-xs">{hoveredPixel.linkUrl}</div>
          )}
          <div className="text-gray-400 text-xs">
            {hoveredPixel.width}x{hoveredPixel.height} pixels
          </div>
        </div>
      )}

      {/* Selection info */}
      {selectionMode && selection && (
        <div className="absolute bottom-4 left-4 bg-black/80 text-white px-4 py-2 rounded">
          Selection: {Math.abs(selection.endX - selection.startX)}x
          {Math.abs(selection.endY - selection.startY)} pixels = $
          {Math.abs(selection.endX - selection.startX) * Math.abs(selection.endY - selection.startY)}
        </div>
      )}
    </div>
  )
}
