# NepShip Supabase Setup

NepShip is a Vite React app with React Router, Supabase Auth, Supabase product listings, Storage-backed seller product images, cart/order Edge Functions, and an AI product recommendation Edge Function.

## Environment

Create `.env.local` from `.env.example`:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
```

The current local env points to:

```env
VITE_SUPABASE_URL=https://atxvihkhwtofrmrlszxj.supabase.co
```

Never put a service-role key or OpenAI API key in frontend env files.

## Database

Run this migration:

```bash
supabase db push
```

or paste `supabase/migrations/202607100001_create_commerce_tables.sql` into Supabase SQL Editor.

It creates `user_profiles`, `products`, `carts`, `cart_items`, `orders`, `order_items`, indexes, positive checks, `updated_at` triggers, RLS policies, the product image Storage bucket, an auth profile trigger, and the `create_order_from_payload` RPC.

## Edge Functions

Deploy:

```bash
supabase functions deploy sync-cart
supabase functions deploy create-order
supabase functions deploy recommend-products
supabase functions deploy chatbot
supabase functions deploy generate-listing
```

Set server-side secrets:

```bash
supabase secrets set SUPABASE_URL=https://atxvihkhwtofrmrlszxj.supabase.co
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
supabase secrets set OPENAI_API_KEY=your-openai-api-key
```

`recommend-products`, `chatbot`, and `generate-listing` use OpenAI when `OPENAI_API_KEY` is present. Recommendation/chat functions fall back to local intent parsing for budget and gift-style queries when the key is missing. Listing generation requires the OpenAI key and shows a friendly error if it is not configured.

## Testing

- Add cart item: click `Add to Cart`, confirm local UI updates, then check `carts` and `cart_items`.
- Buyer auth: create a buyer account, confirm it appears in Supabase Auth, then check `user_profiles.role = 'buyer'`.
- Seller auth: create a seller account, confirm it appears in Supabase Auth, then check `user_profiles.role = 'seller'`.
- Increase quantity: use `+` in Cart, confirm `cart_items.quantity`.
- Guest checkout: fill checkout fields, submit, confirm order number and rows in `orders` / `order_items`.
- Seller products: sign up as seller, upload a product image from the seller dashboard, then confirm the product appears in `products` and the image appears in the `product-images` bucket.
- AI listing assistant: upload a product image or enter a seller description, click `Rewrite with AI`, review the editable preview, then apply it to the form before publishing.
- Buyer discovery: search the marketplace with natural language, for example `gift for my mom under 2000 rupees`, and confirm recommendations come back even when keyword search would fail.
- Buyer chatbot: open the floating chat widget and ask for product recommendations by budget, recipient, category, or city.
- Authenticated checkout: sign in before checkout and Edge Functions store `user_id` from the bearer token.
- Failed requests: undeploy an Edge Function or break env config; local cart still works and shows a warning.
- Double click: submit disables while saving; `client_order_id` supports duplicate prevention server-side.
- Confirm records:

```sql
select * from carts order by created_at desc;
select * from cart_items order by created_at desc;
select * from orders order by created_at desc;
select * from order_items order by created_at desc;
select * from products order by created_at desc;
```

## Security Notes

The app uses Supabase Auth for buyer and seller sign-up/sign-in. Guest cart/order writes still use a browser session id. Sellers can write only their own product rows and image paths. Buyers can read active products. Order totals are recalculated inside the `create-order` Edge Function from database products.
