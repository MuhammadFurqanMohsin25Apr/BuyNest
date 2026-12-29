# BuyNest

A small multi-seller online store: shoppers buy by card or cash on delivery, sellers run their own shops, and an admin watches deliveries and feedback.

**Live demo: https://buy-nest-beta.vercel.app**

> This is a portfolio project. Card payments run in Stripe **test mode**, so no money moves, and nothing is shipped. Please do not enter a real address or card.

![Home page](docs/screenshots/home.jpg)

## Try it

| | |
|---|---|
| Customer login | `customer@buynest.test` / `Customer123` |
| Test card | `4242 4242 4242 4242`, any future date, any CVC |

The demo account is shared, so anyone who logs in sees its orders. You can also register your own account. Seller and admin logins are not published because they can change the store.

The API runs on a free Render instance that sleeps when idle, so the first request after a quiet spell can take about a minute.

## What it does

**Shoppers**
- Browse by category, search, filter by price and sort
- Keep a cart before signing in; it merges into the account at login
- Sign in with email and password or with Google
- Pay by card (Stripe Checkout) or cash on delivery
- Follow each parcel, cancel before anything is sent, and review delivered items

**Sellers**
- Apply for a shop and wait for approval
- Add and edit products with options, stock and photos
- See and ship only their own items, with a delivered-sales total

**Admin**
- Approve or suspend shops
- Watch which items are still waiting to be delivered
- Read and remove customer reviews

| Shop | Product |
|---|---|
| ![Shop](docs/screenshots/shop.jpg) | ![Product](docs/screenshots/product.jpg) |

| Seller dashboard | Admin: sellers |
|---|---|
| ![Seller products](docs/screenshots/seller.jpg) | ![Admin sellers](docs/screenshots/admin.jpg) |

<img src="docs/screenshots/mobile.jpg" alt="Home page on a phone" width="260">

## Stack

| Layer | Tools |
|---|---|
| Client | React, Vite, React Router, Tailwind CSS, TanStack Query, Zustand |
| API | Node.js, Express 4, Mongoose, Zod |
| Data and services | MongoDB Atlas, Stripe, Cloudinary, Google Identity Services |
| Hosting | Vercel (client), Render (API) |

## Architecture

```mermaid
flowchart LR
  B[Browser] -->|pages| V[Vercel: React app]
  B -->|/api| V
  V -->|rewrite| R[Render: Express API]
  R --> M[(MongoDB Atlas)]
  R -->|create payment page| S[Stripe]
  S -->|signed webhook| R
  R -->|upload signature| B
  B -->|photo upload| C[Cloudinary]
```

The API is split by feature (`server/src/modules/<name>`), and each request goes through `routes → validation → controller → service → model`. Responses are always `{ success, data, meta? }` or `{ success: false, message, errors }`.

## Decisions worth a look

- **Prices come from the server.** The client sends product ids and quantities only. Money is stored as integers.
- **No overselling.** Stock is checked and reduced in one atomic update inside a transaction.
- **Only Stripe's webhook marks an order paid.** The signature is verified, the amount is compared, and repeated events change nothing. A sweeper releases stock from abandoned payments.
- **Parcels move separately.** In a mixed order each seller updates their own items; the order is "delivered" only when all have arrived.
- **Cookies stay same-site.** Vercel forwards `/api` to Render, so the login cookie is `httpOnly` and `SameSite=Lax`.
- **Uploads bypass the API.** The server signs the request and the browser sends the file straight to Cloudinary.
- **Stale edits are refused.** Saving a product that changed since it was opened (for example, by an order) returns `409`.
- **Ratings are earned.** Only buyers with a delivered order can review, and sellers cannot review their own products.

## Known limits

- Refunds are flagged in the order and handled by hand.
- There is no email verification, password reset or order email.
- All money goes to the store; there are no seller payouts.
- Delivery is a flat fee per order, free above Rs 5,000.
- Categories are managed through the API; there is no screen for them.

## Credits

Demo product photos are from [Unsplash](https://unsplash.com).
