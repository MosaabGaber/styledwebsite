This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Environment variables

Copy `.env.example` to `.env.local` and fill in the values. In production, set them in Vercel under **Settings → Environment Variables**, then redeploy.

### Meta Pixel

`NEXT_PUBLIC_META_PIXEL_ID` is the Meta (Facebook/Instagram) Pixel ID (not a secret). The pixel is off when it is unset. It is built into the site, so redeploy after changing it. Event helpers live in `lib/meta.ts`.

## Product feed

`/feed.xml` (Google Merchant RSS 2.0) and `/feed.csv` are public feeds for the Meta and TikTok catalogs. They list every product whose id starts with `adidas-samba-og-mule-fur`, with live stock, cached for 10 minutes. The code is in `lib/feed.ts`.

## Packing dashboard

`/admin/packing` is a private page for packing orders. It needs `ADMIN_PASSWORD` (mark it as Sensitive in Vercel, and use a long one). Sessions last 7 days; changing the password signs everyone out.

It reads and updates the `orders` table, using its `packed` (boolean) and `packed_at` (timestamptz) columns.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
