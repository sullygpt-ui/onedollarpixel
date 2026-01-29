'use client'

import { useState, useEffect } from 'react'
import Header from '@/components/Header'

interface Pixel {
  id: number
  x: number
  y: number
  width: number
  height: number
  imageUrl: string | null
  linkUrl: string | null
  title: string | null
  email: string
  status: string
  amountPaid: number | null
  createdAt: string
  paidAt: string | null
}

interface Stats {
  totalPixels: number
  pendingCount: number
  approvedCount: number
  totalRevenue: number
}

export default function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [password, setPassword] = useState('')
  const [pixels, setPixels] = useState<Pixel[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      
      if (res.ok) {
        setIsLoggedIn(true)
        fetchData()
      } else {
        setError('Invalid password')
      }
    } catch {
      setError('Login failed')
    }
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      const [pixelsRes, statsRes] = await Promise.all([
        fetch('/api/admin/pixels'),
        fetch('/api/admin/stats'),
      ])
      
      if (pixelsRes.ok) {
        setPixels(await pixelsRes.json())
      }
      if (statsRes.ok) {
        setStats(await statsRes.json())
      }
    } catch {
      setError('Failed to fetch data')
    }
    setLoading(false)
  }

  const updatePixelStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`/api/admin/pixels/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      
      if (res.ok) {
        fetchData()
      }
    } catch {
      setError('Failed to update pixel')
    }
  }

  const deletePixel = async (id: number) => {
    if (!confirm('Are you sure you want to delete this pixel?')) return
    
    try {
      const res = await fetch(`/api/admin/pixels/${id}`, {
        method: 'DELETE',
      })
      
      if (res.ok) {
        fetchData()
      }
    } catch {
      setError('Failed to delete pixel')
    }
  }

  const filteredPixels = pixels.filter((p) => filter === 'all' || p.status === filter)

  if (!isLoggedIn) {
    return (
      <main className="min-h-screen bg-gray-900">
        <Header />
        <div className="max-w-md mx-auto mt-20 p-6 bg-gray-800 rounded-lg">
          <h1 className="text-2xl font-bold text-white mb-6 text-center">Admin Login</h1>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-gray-300 text-sm mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
              />
            </div>
            
            {error && (
              <div className="text-red-400 text-sm">{error}</div>
            )}
            
            <button
              type="submit"
              className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded transition-colors"
            >
              Login
            </button>
          </form>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-900">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <button
            onClick={() => setIsLoggedIn(false)}
            className="text-gray-400 hover:text-white"
          >
            Logout
          </button>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-4 gap-4 mb-8">
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="text-3xl font-bold text-blue-400">{stats.totalPixels.toLocaleString()}</div>
              <div className="text-gray-400">Total Pixels Sold</div>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="text-3xl font-bold text-yellow-400">{stats.pendingCount}</div>
              <div className="text-gray-400">Pending Review</div>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="text-3xl font-bold text-green-400">{stats.approvedCount}</div>
              <div className="text-gray-400">Approved</div>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="text-3xl font-bold text-green-400">${(stats.totalRevenue / 100).toLocaleString()}</div>
              <div className="text-gray-400">Total Revenue</div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex gap-2 mb-4">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded ${filter === f ? 'bg-green-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
          <button
            onClick={fetchData}
            className="ml-auto px-4 py-2 bg-gray-700 text-gray-300 rounded hover:bg-gray-600"
          >
            🔄 Refresh
          </button>
        </div>

        {/* Pixels Table */}
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-4 py-3 text-left text-gray-300">ID</th>
                <th className="px-4 py-3 text-left text-gray-300">Position</th>
                <th className="px-4 py-3 text-left text-gray-300">Size</th>
                <th className="px-4 py-3 text-left text-gray-300">Email</th>
                <th className="px-4 py-3 text-left text-gray-300">Title</th>
                <th className="px-4 py-3 text-left text-gray-300">Status</th>
                <th className="px-4 py-3 text-left text-gray-300">Amount</th>
                <th className="px-4 py-3 text-left text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">Loading...</td>
                </tr>
              ) : filteredPixels.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">No pixels found</td>
                </tr>
              ) : (
                filteredPixels.map((pixel) => (
                  <tr key={pixel.id} className="border-t border-gray-700 hover:bg-gray-750">
                    <td className="px-4 py-3 text-white">{pixel.id}</td>
                    <td className="px-4 py-3 text-white">({pixel.x}, {pixel.y})</td>
                    <td className="px-4 py-3 text-white">{pixel.width}x{pixel.height}</td>
                    <td className="px-4 py-3 text-white">{pixel.email}</td>
                    <td className="px-4 py-3 text-white">{pixel.title || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-sm ${
                        pixel.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                        pixel.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {pixel.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-white">${((pixel.amountPaid || 0) / 100).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {pixel.status === 'pending' && (
                          <>
                            <button
                              onClick={() => updatePixelStatus(pixel.id, 'approved')}
                              className="px-2 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => updatePixelStatus(pixel.id, 'rejected')}
                              className="px-2 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => deletePixel(pixel.id)}
                          className="px-2 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-500"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {error && (
          <div className="mt-4 p-4 bg-red-500/20 text-red-400 rounded">
            {error}
          </div>
        )}
      </div>
    </main>
  )
}
