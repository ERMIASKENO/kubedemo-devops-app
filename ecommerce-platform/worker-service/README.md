# Worker Service - Background Job Processor

Node.js background worker for asynchronous job processing.

## Features

- Order processing
- Email notifications
- Image optimization & resizing
- Payment processing (Stripe)
- Inventory management
- Report generation
- Data synchronization
- Job retry logic

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm start
```

## Environment Variables

```env
DATABASE_URL=postgresql://user:password@localhost:5432/ecommerce_db
REDIS_URL=redis://localhost:6379
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your-email@gmail.com
MAIL_PASS=your-app-password
STRIPE_API_KEY=sk_test_xxxxx
NODE_ENV=development
```

## Supported Jobs

### Email Jobs
- Order confirmation
- Payment receipt
- Shipping notification
- Account verification

### Image Jobs
- Product image optimization
- Thumbnail generation
- CDN sync

### Order Jobs
- Order processing
- Inventory update
- Fulfillment

### Payment Jobs
- Stripe payment processing
- Refund handling
- Invoice generation
