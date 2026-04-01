# 🎓 Internship Tracker

A full-stack Next.js app — **one project, one command, deploys to Vercel**.

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
Copy the example file and fill in your values:
```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/internship-tracker
JWT_SECRET=any-random-secret-string
```

### 3. Run the dev server
```bash
npm run dev
```

Open **http://localhost:3000** 🎉

---

## Deploy to Vercel

1. Push this folder to a GitHub repository
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Add these Environment Variables in Vercel:
   - `MONGODB_URI` → your MongoDB Atlas connection string
   - `JWT_SECRET` → any long random string
4. Click **Deploy** ✅

No separate backend needed — Next.js API routes handle everything.

---

## Project Structure

```
internship-tracker/
├── app/
│   ├── api/
│   │   ├── auth/login/route.ts      # POST login
│   │   ├── auth/signup/route.ts     # POST signup
│   │   ├── attendance/route.ts      # GET/PUT attendance
│   │   ├── calculator/route.ts      # POST date calculator
│   │   └── user/route.ts            # GET/PUT user profile
│   ├── dashboard/page.tsx           # Dashboard (protected)
│   ├── calendar/page.tsx            # Calendar + attendance editor
│   ├── settings/page.tsx            # Settings (protected)
│   ├── home/page.tsx                # Public calculator
│   ├── login/page.tsx               # Login
│   ├── signup/page.tsx              # Signup wizard
│   ├── globals.css                  # Full design system
│   ├── layout.tsx                   # Root layout
│   └── page.tsx                     # Redirects based on auth
├── components/
│   └── Sidebar.tsx                  # App sidebar
├── lib/
│   ├── mongodb.ts                   # DB connection (cached)
│   ├── auth.ts                      # JWT sign/verify
│   ├── client.ts                    # Client-side fetch helper
│   ├── dates.ts                     # Date utilities
│   ├── useAuth.ts                   # Auth hook
│   └── useTheme.ts                  # Theme hook
├── models/
│   ├── User.ts                      # User Mongoose model
│   └── Attendance.ts                # Attendance Mongoose model
├── types/index.ts                   # TypeScript types
├── utils/
│   ├── holidays.ts                  # PH holiday detection
│   └── calculator.ts                # Completion date engine
├── .env.local.example
├── next.config.js
├── package.json
└── tsconfig.json
```

## Features

- 🔐 **Auth** — JWT login/signup with 2-step internship setup wizard
- 🧮 **Public Calculator** — Estimate completion date without an account
- 📊 **Dashboard** — Progress stats, estimated completion date, attendance summary
- 📅 **Calendar** — Click any past date to log Present / Absent / Holiday + hours
- 🎌 **Holiday Detection** — Philippine public holidays auto-detected (2024–2026)
- ⚙️ **Settings** — Update name, schedule, hours per day
- 🌙 **Dark / Light Mode** — Persisted in localStorage
