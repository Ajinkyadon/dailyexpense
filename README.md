# SpendWise 💸

A mobile-first daily expense tracker. Track expenses, salary credits, and UPI spends with a beautiful dashboard.

## Features

- 📊 Dashboard with monthly summary, bar chart (daily spend), pie chart (by category)
- 💰 Income / Salary tracking
- 📱 UPI spend tracking (GPay, PhonePe, Paytm, etc.)
- 📋 Transaction history with search, filters, swipe-to-delete
- 🔐 Google OAuth login
- 📲 PWA — installable on Android/iOS
- 🇮🇳 Indian Rupee (₹) formatting

---

## Local Development

### 1. Clone & install

```bash
git clone <repo>
cd dailyexpense
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Fill in `.env`:

| Variable | Where to get |
|---|---|
| `DATABASE_URL` | [neon.tech](https://neon.tech) → create project → copy connection string |
| `NEXTAUTH_SECRET` | Run `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` | Google Cloud Console → APIs & Services → Credentials |
| `GOOGLE_CLIENT_SECRET` | Same as above |

> For Google OAuth, add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI.

### 3. Migrate database

```bash
npm run db:migrate
```

### 4. Run dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

1. Go to [neon.tech](https://neon.tech) and create a free project, copy the connection string
2. Push code to GitHub and import repo in Vercel
3. Add environment variables in Vercel project settings:
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET` (run `openssl rand -base64 32`)
   - `NEXTAUTH_URL` = `https://your-app.vercel.app`
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
4. In Google Cloud Console, add `https://your-app.vercel.app/api/auth/callback/google` as authorized redirect URI
5. Deploy — the build script auto-runs `prisma migrate deploy`

---

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Database:** PostgreSQL via Neon
- **ORM:** Prisma
- **Auth:** NextAuth v5 + Google OAuth
- **UI:** Tailwind CSS + shadcn/ui
- **Charts:** Recharts
- **Hosting:** Vercel
