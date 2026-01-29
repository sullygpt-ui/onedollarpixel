'use client'

import { useState } from 'react'
import Header from '@/components/Header'
import PixelGrid from '@/components/PixelGrid'

export default function BuyPage() {
  const [selection, setSelection] = useState<{ x: number; y: number; width: number; height: number } | null>(null)
  const [formData, setFormData] = useState({
    email: '',
    title: '',
    linkUrl: '',
    image: null as File | null,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const totalPixels = selection ? selection.width * selection.height : 0
  const totalPrice = totalPixels // $1 per pixel

  const handleSelect = (sel: { x: number; y: number; width: number; height: number }) => {
    setSelection(sel)
    setMessage(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selection) return

    setIsSubmitting(true)
    setMessage(null)

    try {
      const formDataToSend = new FormData()
      formDataToSend.append('x', selection.x.toString())
      formDataToSend.append('y', selection.y.toString())
      formDataToSend.append('width', selection.width.toString())
      formDataToSend.append('height', selection.height.toString())
      formDataToSend.append('email', formData.email)
      formDataToSend.append('title', formData.title)
      formDataToSend.append('linkUrl', formData.linkUrl)
      if (formData.image) {
        formDataToSend.append('image', formData.image)
      }

      const response = await fetch('/api/pixels/purchase', {
        method: 'POST',
        body: formDataToSend,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create order')
      }

      // Redirect to Stripe checkout (placeholder)
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl
      } else {
        setMessage({ type: 'success', text: 'Order created! Payment integration coming soon.' })
        setSelection(null)
        setFormData({ email: '', title: '', linkUrl: '', image: null })
      }
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Something went wrong' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-900">
      <Header />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-white mb-2">Buy Your Pixels</h1>
        <p className="text-gray-400 mb-8">
          Click and drag on the grid below to select your pixel area. Minimum size: 10x10 pixels ($100).
        </p>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Grid */}
          <div className="lg:col-span-2">
            <div className="bg-gray-800 rounded-lg p-4 overflow-auto">
              <PixelGrid pixels={[]} selectionMode={true} onSelect={handleSelect} />
            </div>
          </div>

          {/* Order Form */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-bold text-white mb-4">Your Order</h2>

            {selection ? (
              <div className="mb-6">
                <div className="bg-gray-700 rounded-lg p-4 mb-4">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="text-gray-400">Position:</div>
                    <div className="text-white">({selection.x}, {selection.y})</div>
                    <div className="text-gray-400">Size:</div>
                    <div className="text-white">{selection.width}x{selection.height}px</div>
                    <div className="text-gray-400">Total Pixels:</div>
                    <div className="text-white">{totalPixels.toLocaleString()}</div>
                    <div className="text-gray-400 font-bold">Total Price:</div>
                    <div className="text-green-400 font-bold text-xl">${totalPrice.toLocaleString()}</div>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-gray-300 text-sm mb-1">Email *</label>
                    <input
                      type="email"
                      required
                      className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 text-sm mb-1">Title (tooltip text)</label>
                    <input
                      type="text"
                      maxLength={100}
                      className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 text-sm mb-1">Link URL</label>
                    <input
                      type="url"
                      className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                      placeholder="https://yourwebsite.com"
                      value={formData.linkUrl}
                      onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 text-sm mb-1">
                      Image ({selection.width}x{selection.height}px recommended)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none file:mr-4 file:py-1 file:px-3 file:rounded file:border-0 file:bg-green-500 file:text-white file:cursor-pointer"
                      onChange={(e) => setFormData({ ...formData, image: e.target.files?.[0] || null })}
                    />
                  </div>

                  {message && (
                    <div className={`p-3 rounded ${message.type === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {message.text}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                  >
                    {isSubmitting ? 'Processing...' : `Pay $${totalPrice.toLocaleString()}`}
                  </button>
                </form>
              </div>
            ) : (
              <div className="text-gray-400 text-center py-8">
                <div className="text-4xl mb-4">👆</div>
                <p>Select an area on the grid to get started</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
