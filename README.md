# Jaju Cement Suppliers
Bilingual (English/Hindi) e-commerce starter for Jaju Cement Suppliers, Shri Dungargarh, Rajasthan.

## Included
- Responsive storefront, product catalogue and individual `/product/:slug` pages
- Owner-managed daily product prices, availability and price-update timestamps
- Cart, mandatory email OTP sign-in, checkout and order history
- COD / Pay at Shop only (no online payment gateway)
- Configurable delivery fee and 80 km delivery radius check
- Admin dashboard at `/admin.html`, with `Ctrl+Shift+A` shortcut
- Product, order, offer and delivery settings management
- MongoDB Atlas integration, FormSubmit business notifications, SMTP OTP
- Owner/partner business portfolio and Sparsh Portfolio footer credit

## Setup
1. Copy `backend/.env.example` to `backend/.env` and fill in values.
2. Create a free MongoDB Atlas M0 cluster and set `MONGODB_URI`.
3. Configure SMTP for email OTP. FormSubmit is only for business notifications.
4. Verify `harshjaju07@gmail.com` when FormSubmit sends its first verification email.
5. In `backend/`, run `npm install` then `npm start`.
6. Visit http://localhost:5000.

Initial admin is created from `ADMIN_EMAIL` and `ADMIN_PASSWORD` on first DB connection. Change the password before launch.

## Deployment
Render Web Service:
- Build: `cd backend && npm install`
- Start: `cd backend && npm start`
- Add environment variables from `.env.example`.
- Do not commit `.env`.

## Important
- Replace the sample shop latitude/longitude with exact verified shop coordinates.
- This starter uses straight-line distance, not road distance. Borderline delivery addresses need manual confirmation.
- Product images are URL-based; use trusted image URLs or add Cloudinary/storage before large-scale uploads.
- Seed catalogue items other than UltraTech are sample categories and should be replaced with actual inventory.
- Review privacy, terms, taxes, invoices and local consumer requirements before launch.
