import Header from '@/components/Header'

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-gray-900">
      <Header />

      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-white mb-8">About One Dollar Pixel</h1>

        <div className="prose prose-invert prose-lg">
          <p className="text-gray-300 text-lg leading-relaxed mb-6">
            Inspired by the legendary{' '}
            <a href="http://www.milliondollarhomepage.com" target="_blank" rel="noopener noreferrer" className="text-green-400 hover:text-green-300">
              Million Dollar Homepage
            </a>
            , One Dollar Pixel offers you the chance to own a permanent piece of internet real estate.
          </p>

          <h2 className="text-2xl font-bold text-white mt-8 mb-4">How It Works</h2>
          <div className="space-y-4 text-gray-300">
            <p>
              <strong className="text-white">1. Choose Your Space:</strong> Select any available area on our 1000x1000 pixel grid. The minimum purchase is a 10x10 block (100 pixels).
            </p>
            <p>
              <strong className="text-white">2. Upload Your Image:</strong> Add your logo, artwork, meme, or message. It will be displayed permanently on the grid.
            </p>
            <p>
              <strong className="text-white">3. Add Your Link:</strong> Every pixel block can link to your website, social media, or any URL you choose.
            </p>
            <p>
              <strong className="text-white">4. Pay $1 Per Pixel:</strong> That&apos;s it! Your pixels are yours forever.
            </p>
          </div>

          <h2 className="text-2xl font-bold text-white mt-8 mb-4">Pricing</h2>
          <div className="bg-gray-800 rounded-lg p-6 text-gray-300">
            <ul className="space-y-2">
              <li>• <strong className="text-white">$1</strong> per pixel</li>
              <li>• Minimum purchase: <strong className="text-white">10x10 pixels ($100)</strong></li>
              <li>• 1000×1000 grid = <strong className="text-white">1 million pixels</strong></li>
              <li>• Maximum: <strong className="text-white">Unlimited</strong> (buy the whole grid if you want!)</li>
              <li>• One-time payment — <strong className="text-white">no recurring fees</strong></li>
            </ul>
          </div>

          <h2 className="text-2xl font-bold text-white mt-8 mb-4">FAQ</h2>
          <div className="space-y-4 text-gray-300">
            <div>
              <p className="font-bold text-white">How long will my pixels stay up?</p>
              <p>Forever! As long as this site exists, your pixels will remain.</p>
            </div>
            <div>
              <p className="font-bold text-white">Can I change my image later?</p>
              <p>Contact us and we&apos;ll help you update your pixels.</p>
            </div>
            <div>
              <p className="font-bold text-white">What file formats are supported?</p>
              <p>PNG, JPG, GIF, and WebP. We recommend PNG for best quality.</p>
            </div>
            <div>
              <p className="font-bold text-white">Is there content moderation?</p>
              <p>Yes. We reserve the right to reject inappropriate content.</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-white mt-8 mb-4">Contact</h2>
          <p className="text-gray-300">
            Questions? Email us at{' '}
            <a href="mailto:hello@onedollarpixel.com" className="text-green-400 hover:text-green-300">
              hello@onedollarpixel.com
            </a>
          </p>
        </div>
      </div>
    </main>
  )
}
