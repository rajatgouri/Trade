# Shopify E-Commerce Website (Node.js)

This project is a Node.js + Express e-commerce website integrated with Shopify Storefront API.

## Features

- Product listing page
- Product search and sorting
- Product detail page
- Collections listing and collection product pages
- Add to cart
- Cart page with update quantity and remove item
- RRP (compare-at price) support
- User marketplace (buy, sell, trade) with listing and offers
- Redirect to Shopify checkout
- Environment-based Shopify API integration

## Tech Stack

- Node.js
- Express
- EJS templates
- Shopify Storefront GraphQL API

## 1) Create Shopify credentials

In your Shopify admin:

1. Go to **Apps** -> **Develop apps** (enable custom app development if required).
2. Create a custom app.
3. Configure **Storefront API** access and grant product/cart permissions.
4. Install the app.
5. Copy the **Storefront access token**.
6. Note your store domain, for example: `my-store.myshopify.com`.

## 2) Configure environment

Copy `.env.example` to `.env` and fill values:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

## 3) Install and run

```bash
npm install
npm run dev
```

For production:

```bash
npm start
```

Open `http://localhost:3000`.

## Routes

- `/` -> product listing
- `/collections` -> collections listing
- `/collection/:handle` -> products for a specific collection
- `/product/:handle` -> product detail
- `/cart` -> cart details
- `/cart/update` -> update cart line quantity
- `/cart/remove` -> remove cart line
- `/checkout` -> redirect to Shopify checkout
- `/health` -> health endpoint
- `/account` -> set session username for marketplace
- `/marketplace` -> community listings
- `/marketplace/new` -> create a new listing
- `/marketplace/offers` -> incoming trade offers

## Notes

- This starter uses session storage in memory (good for local development).
- For production, use a persistent session store and secure session settings.
