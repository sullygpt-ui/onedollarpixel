# One Dollar Pixel

A modern take on the Million Dollar Homepage. Users can buy pixels on a 1000x1000 grid for $1 each.

## Features

- 🎨 Interactive pixel grid with zoom and pan
- 🛒 Purchase flow with area selection
- 🖼️ Image upload for pixel blocks
- 🔗 Clickable pixels linking to buyer's URL
- 👤 Admin panel for managing pixels
- 💰 Stripe payment integration (placeholder ready)

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS
- **Database:** SQLite with Prisma ORM
- **Payments:** Stripe (placeholder)

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
cd /Users/michaelsullivan/claude-projects/onedollarpixel.com

# Install dependencies
npm install

# Set up database
npx prisma db push

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Environment Variables

Copy `.env.example` to `.env` and configure:

```env
DATABASE_URL="file:./dev.db"

# Stripe (replace with real keys)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Admin
ADMIN_PASSWORD=your_secure_password

# App
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Pages

- **/** - Home page with pixel grid and stats
- **/buy** - Purchase page with selection tool
- **/about** - About page with FAQ
- **/admin** - Admin dashboard (password protected)

## Admin Access

Default password: `changeme123` (set in `.env`)

Features:
- View all pixel purchases
- Approve/reject pending pixels
- Delete pixels
- View revenue stats

## Stripe Integration

The Stripe integration is scaffolded but disabled. To enable:

1. Add your Stripe keys to `.env`
2. Uncomment the Stripe code in `/src/app/api/pixels/purchase/route.ts`
3. Set up Stripe webhook for payment confirmation
4. Create a webhook endpoint at `/api/webhooks/stripe`

## Deployment

For production:

```bash
# Build
npm run build

# Start
npm start
```

Consider:
- Switch to PostgreSQL for production
- Set up proper admin authentication (NextAuth)
- Configure Stripe webhooks
- Add rate limiting
- Set up image CDN (Cloudinary, S3)

## License

MIT
