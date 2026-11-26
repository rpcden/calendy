# Calendar store

Next.js 15 + Tailwind 4 storefront for wall and desk calendars (ready-made and personalised).

## Run
    npm install
    npm run dev        # http://localhost:3000

## Connect real services (copy .env.example to .env.local)
- Supabase: run supabase/schema.sql, then set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
  Without them, orders are saved to .data/orders.json (local testing only).
- Razorpay: set RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET (server) in .env.local. Without them only Cash on Delivery works.
- VK Edition: apply `supabase/migrations/20261125_vk_edition_launch.sql` to an existing database. Set `VK_ADMIN_TOKEN` to a long random secret before using `/api/admin/vk-orders`.

## VK Edition 2027 launch
- Product page: `/cricketers/vk-journey-edition`.
- Pricing changes automatically at midnight IST on 5 December 2026. The API recalculates prices at order creation and snapshots them into each order.
- VK COD uses Razorpay for the ₹500 per-calendar booking advance; the remaining balance is collected on delivery.
- Admin order API: `GET /api/admin/vk-orders` and `PATCH /api/admin/vk-orders`, authenticated with `Authorization: Bearer $VK_ADMIN_TOKEN`. A refund can only be marked complete when the actual refund transaction ID is supplied.
- Customer cancellation requests are available on `/order/[id]`; requests are stored for admin review and do not automatically mark a refund complete.
- This project has no admin UI or Razorpay webhook receiver. The protected API is the admin integration surface; payment confirmation currently uses Razorpay signature verification from Checkout. Configure and verify the real gateway/account before accepting orders.

## Replace placeholders
- Brand name, email, WhatsApp number, shipping rules: src/lib/site.ts
- Products, prices, copy: src/lib/products.ts
- Colour themes: src/lib/themes.ts
- Calendar mockups are SVG (src/components/CalendarArt.tsx). To use real photos, swap the <CalendarArt> in ProductCard / ProductView for an <Image>.
- Testimonials are placeholders: src/components/Testimonials.tsx

## Updating an order's status
Change status, courier and tracking_number on the orders row in Supabase. The /order/[id] page reads it live.
