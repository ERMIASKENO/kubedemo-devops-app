# API Server - E-Commerce Backend

Node.js/Express REST API for e-commerce platform.

## Features

- RESTful API endpoints
- JWT authentication & authorization
- Prisma ORM with PostgreSQL
- Redis caching
- Bull job queue integration
- Request validation with Joi
- Comprehensive error handling
- Logging with Winston
- Rate limiting
- CORS support

## Development

```bash
npm install
npm run dev
```

API runs on http://localhost:3000

## Database

```bash
npm run migrate
```

## Environment Variables

```env
DATABASE_URL=postgresql://user:password@localhost:5432/ecommerce_db
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key-change-in-prod
JWT_EXPIRES_IN=24h
PORT=3000
NODE_ENV=development
```

## API Documentation

### Auth Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh` - Refresh JWT token

### Products
- `GET /api/products` - List products
- `GET /api/products/:id` - Get product
- `POST /api/products` - Create product (admin)
- `PATCH /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order details
- `PATCH /api/orders/:id/status` - Update order status (admin)

### Cart
- `GET /api/cart` - Get user cart
- `POST /api/cart/items` - Add to cart
- `PATCH /api/cart/items/:id` - Update cart item
- `DELETE /api/cart/items/:id` - Remove from cart
- `DELETE /api/cart` - Clear cart
