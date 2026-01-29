import PixelGrid from '@/components/PixelGrid'
import Header from '@/components/Header'
import { prisma } from '@/lib/prisma'

async function getPixels() {
  try {
    const pixels = await prisma.pixel.findMany({
      where: { status: 'approved' },
      select: {
        id: true,
        x: true,
        y: true,
        width: true,
        height: true,
        imageUrl: true,
        linkUrl: true,
        title: true,
      },
    })
    return pixels
  } catch {
    return []
  }
}

async function getStats() {
  try {
    const pixels = await prisma.pixel.findMany({
      where: { status: 'approved' },
    })
    const totalSold = pixels.reduce((acc, p) => acc + (p.width * p.height), 0)
    const totalRevenue = pixels.reduce((acc, p) => acc + (p.amountPaid || 0), 0)
    return { totalSold, totalRevenue, pixelCount: pixels.length }
  } catch {
    return { totalSold: 0, totalRevenue: 0, pixelCount: 0 }
  }
}

export default async function Home() {
  const pixels = await getPixels()
  const stats = await getStats()

  return (
    <main className="min-h-screen bg-gray-900">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
            One Dollar Pixel
          </h1>
          <p className="text-xl text-gray-300 mb-6">
            Own a piece of internet history. $1 per pixel!
          </p>
          
          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-6 mb-8">
            <div className="bg-gray-800 rounded-lg px-6 py-4">
              <div className="text-3xl font-bold text-white">
                $1.00
              </div>
              <div className="text-gray-400">Per Pixel</div>
            </div>
            <div className="bg-gray-800 rounded-lg px-6 py-4">
              <div className="text-3xl font-bold text-green-400">
                {(1000000 - stats.totalSold).toLocaleString()}
              </div>
              <div className="text-gray-400">Pixels Available</div>
            </div>
            <div className="bg-gray-800 rounded-lg px-6 py-4">
              <div className="text-3xl font-bold text-blue-400">
                {stats.totalSold.toLocaleString()}
              </div>
              <div className="text-gray-400">Pixels Sold</div>
            </div>
            <div className="bg-gray-800 rounded-lg px-6 py-4">
              <div className="text-3xl font-bold text-yellow-400">
                ${(stats.totalRevenue / 100).toLocaleString()}
              </div>
              <div className="text-gray-400">Total Raised</div>
            </div>
          </div>

          <a
            href="/buy"
            className="inline-block bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors"
          >
            Buy Pixels Now
          </a>
        </div>

        {/* Pixel Grid */}
        <div className="bg-gray-800 rounded-lg p-4 overflow-auto flex justify-center">
          <PixelGrid pixels={pixels} />
        </div>

        {/* How it works */}
        <div className="mt-12 grid md:grid-cols-3 gap-8 text-center">
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="text-4xl mb-4">🎯</div>
            <h3 className="text-xl font-bold text-white mb-2">1. Choose Your Spot</h3>
            <p className="text-gray-400">Select where you want your pixels on the grid</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="text-4xl mb-4">🖼️</div>
            <h3 className="text-xl font-bold text-white mb-2">2. Upload Your Image</h3>
            <p className="text-gray-400">Add your logo, art, or message (min 10x10 pixels)</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="text-4xl mb-4">💰</div>
            <h3 className="text-xl font-bold text-white mb-2">3. Pay $1 Per Pixel</h3>
            <p className="text-gray-400">10×10 block = $100. Secure checkout with Stripe!</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-400">
          <p>© {new Date().getFullYear()} OneDollarPixel.com. All rights reserved.</p>
        </div>
      </footer>
    </main>
  )
}
