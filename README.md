# ICICI Life Insurance Advisor Recruitment

Mobile-first Next.js recruitment application with Zustand persistence, Google Sheets storage, and Resend email notifications.

## Setup

1. Install dependencies:

   npm install

2. Copy `.env.example` to `.env.local` and configure:

   - `RESEND_API_KEY`
   - `RESEND_FROM`
   - `ADMIN_EMAIL`
   - `GOOGLE_SHEET_ID` (or `GOOGLE_SPREADSHEET_ID`)
   - `GOOGLE_SHEET_NAME`
   - `GOOGLE_SERVICE_ACCOUNT_JSON`

   Put the complete downloaded service-account JSON on one line and wrap it in single quotes in `.env.local`. Keep the `private_key` newline escapes as `\n`; do not hand-format or double-escape the JSON. Keep these settings server-side—do not prefix them with `NEXT_PUBLIC_`.

3. Create a Google Sheet tab named `Applications` with these headers in row 1:

   Submitted At | Reference ID | Full Name | Phone | Email | State | District | Qualification | Experience | Field Area | Status

4. Share the sheet with the Google service-account email and grant Editor access.

5. Run locally:

   npm run dev

## Production

Add the same variables in Vercel **Project Settings → Environment Variables**. For `GOOGLE_SERVICE_ACCOUNT_JSON`, paste the complete JSON object as the value without surrounding single or double quotes; retain the JSON's `\n` escapes in `private_key`. Select the relevant deployment environments and redeploy after saving. These variables remain server-side; do not add a `NEXT_PUBLIC_` prefix.

Then verify the production build locally:

npm run build

The submission API stores every application in Google Sheets and sends an admin email through Resend.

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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
