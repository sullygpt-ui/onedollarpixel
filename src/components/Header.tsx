'use client'

import Link from 'next/link'

export default function Header() {
  return (
    <header className="bg-gray-800 border-b border-gray-700">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold text-white">
          💵 OneDollarPixel
        </Link>
        
        <nav className="flex gap-6">
          <Link href="/" className="text-gray-300 hover:text-white transition-colors">
            Home
          </Link>
          <Link href="/buy" className="text-gray-300 hover:text-white transition-colors">
            Buy Pixels
          </Link>
          <Link href="/about" className="text-gray-300 hover:text-white transition-colors">
            About
          </Link>
          <Link href="/admin" className="text-gray-300 hover:text-white transition-colors">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  )
}
