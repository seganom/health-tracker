# Health Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a personal Hebrew RTL health tracker (weight + steps) as a Next.js 14 app with Supabase backend and Vercel deployment.

**Architecture:** Next.js 14 App Router with a middleware auth guard. The dashboard is a server component that fetches all logs from Supabase and passes them as props to client components (forms and charts). The upsert on form submit goes directly from the client component to Supabase using the browser client.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Supabase (@supabase/ssr), Recharts, date-fns, Jest + Testing Library.

---

## File Map

```
/Users/edenosmam/health-tracker/
├── app/
│   ├── layout.tsx              # Root layout: dir="rtl", lang="he", Heebo font, gray-50 bg
│   ├── page.tsx                # Dashboard server component: fetches logs, assembles page
│   ├── login/
│   │   └── page.tsx            # Login page: centered card with ScaleIllustration + LoginForm
│   └── globals.css             # Tailwind base directives
├── components/
│   ├── LoginForm.tsx           # Client: email/password form, calls supabase.auth.signInWithPassword
│   ├── LogoutButton.tsx        # Client: calls supabase.auth.signOut, redirects to /login
│   ├── TodayInput.tsx          # Client: weight + steps inputs, upserts to daily_logs
│   ├── WeightCharts.tsx        # Client: daily LineChart + weekly BarChart for weight
│   ├── StepsCharts.tsx         # Client: daily LineChart + weekly BarChart for steps
│   ├── HistoryLog.tsx          # Client: scrollable past entries list with expand-on-tap detail
│   └── illustrations/
│       ├── ScaleIllustration.tsx   # Inline SVG: friendly bathroom scale character
│       └── SneakerIllustration.tsx # Inline SVG: friendly sneaker character
├── lib/
│   ├── supabase/
│   │   ├── client.ts           # createBrowserClient() for use in client components
│   │   └── server.ts           # createServerClient() with cookie store for server components
│   └── utils.ts                # DailyLog type, WeeklyAverage type, groupByWeek(), formatDateHebrew(), todayISO()
├── lib/utils.test.ts           # Jest unit tests for groupByWeek and formatDateHebrew
├── middleware.ts               # Auth guard: unauthenticated requests redirect to /login
├── jest.config.ts              # Jest config with next/jest and @/* alias
├── .env.local                  # NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY (not committed)
└── next.config.ts              # Minimal Next.js config
```

---

## Task 1: Scaffold Next.js project and install dependencies

**Files:**
- Create: all Next.js scaffold files in `/Users/edenosmam/health-tracker/`
- Create: `package.json`, `tsconfig.json`, `tailwind.config.ts`, `next.config.ts`, `app/globals.css`

- [ ] **Step 1: Scaffold into existing directory**

```bash
cd /Users/edenosmam/health-tracker
npx create-next-app@latest . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*" --no-turbopack
```

When prompted about the existing directory, confirm yes. When asked about the default import alias `@/*`, confirm yes.

Expected output: `Success! Created health-tracker`

- [ ] **Step 2: Install Supabase SSR, Recharts, and date-fns**

```bash
cd /Users/edenosmam/health-tracker
npm install @supabase/ssr @supabase/supabase-js recharts date-fns
```

Expected: packages installed with no errors.

- [ ] **Step 3: Install Jest and Testing Library**

```bash
npm install -D jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom ts-jest @types/jest
```

- [ ] **Step 4: Write jest.config.ts**

```typescript
// jest.config.ts
import type { Config } from 'jest'
import nextJest from 'next/jest.js'

const createJestConfig = nextJest({ dir: './' })

const config: Config = {
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
}

export default createJestConfig(config)
```

- [ ] **Step 5: Add test script to package.json**

Open `package.json` and add `"test": "jest"` to the `"scripts"` section.

- [ ] **Step 6: Replace app/globals.css with minimal Tailwind directives**

```css
/* app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 7: Write app/layout.tsx with Hebrew RTL and Heebo font**

```tsx
// app/layout.tsx
import type { Metadata } from 'next'
import { Heebo } from 'next/font/google'
import './globals.css'

const heebo = Heebo({ subsets: ['hebrew'] })

export const metadata: Metadata = {
  title: 'מעקב בריאות',
  description: 'מעקב משקל וצעדים יומי',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body className={`${heebo.className} bg-gray-50 min-h-screen`}>
        {children}
      </body>
    </html>
  )
}
```

- [ ] **Step 8: Verify dev server starts**

```bash
npm run dev
```

Expected: `▲ Next.js ... ready on http://localhost:3000`

Stop with Ctrl+C.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: scaffold Next.js 14 project with Tailwind, Supabase, Recharts"
```

---

## Task 2: Supabase client setup

**Files:**
- Create: `lib/supabase/client.ts`
- Create: `lib/supabase/server.ts`
- Create: `.env.local`

- [ ] **Step 1: Create .env.local**

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Fill in real values from: Supabase Dashboard → Project Settings → API. Copy "Project URL" and "anon public" key.

- [ ] **Step 2: Create lib/supabase/client.ts**

```typescript
// lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

- [ ] **Step 3: Create lib/supabase/server.ts**

```typescript
// lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )
}
```

- [ ] **Step 4: Add .env.local to .gitignore**

Open `.gitignore` and verify `.env.local` is listed (create-next-app adds it automatically). If not, add it.

- [ ] **Step 5: Commit**

```bash
git add lib/supabase/
git commit -m "feat: add Supabase browser and server clients"
```

---

## Task 3: Auth middleware

**Files:**
- Create: `middleware.ts`

- [ ] **Step 1: Create middleware.ts**

```typescript
// middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  if (!user && !request.nextUrl.pathname.startsWith('/login')) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
```

- [ ] **Step 2: Commit**

```bash
git add middleware.ts
git commit -m "feat: add auth middleware guard redirecting unauthenticated to /login"
```

---

## Task 4: Database schema in Supabase

**Files:** None in the codebase — SQL runs in Supabase dashboard.

- [ ] **Step 1: Create the daily_logs table**

Open Supabase Dashboard → SQL Editor → New query. Run:

```sql
create table public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  date date not null,
  weight_kg numeric(5,2),
  steps integer,
  created_at timestamptz default now(),
  unique(user_id, date)
);

alter table public.daily_logs enable row level security;

create policy "Users can only access their own logs"
  on public.daily_logs
  for all
  using (auth.uid() = user_id);
```

Expected: "Success. No rows returned"

- [ ] **Step 2: Create your user account in Supabase Auth**

Open Supabase Dashboard → Authentication → Users → "Add user" → "Create new user". Enter your email and a strong password. Copy the User UID shown.

---

## Task 5: Utility functions and tests

**Files:**
- Create: `lib/utils.ts`
- Create: `lib/utils.test.ts`

- [ ] **Step 1: Write the failing tests**

```typescript
// lib/utils.test.ts
import { groupByWeek, formatDateHebrew, todayISO, type DailyLog } from './utils'

const mockLog = (date: string, weight_kg: number | null, steps: number | null): DailyLog => ({
  id: date,
  user_id: 'user1',
  date,
  weight_kg,
  steps,
  created_at: date,
})

describe('groupByWeek', () => {
  it('returns empty array for empty input', () => {
    expect(groupByWeek([])).toEqual([])
  })

  it('groups three logs in the same week into one entry with correct averages', () => {
    const logs = [
      mockLog('2026-04-20', 80.0, 8000),
      mockLog('2026-04-21', 80.5, 9000),
      mockLog('2026-04-22', 79.5, 7000),
    ]
    const result = groupByWeek(logs)
    expect(result).toHaveLength(1)
    expect(result[0].avgWeight).toBe(80.0)
    expect(result[0].avgSteps).toBe(8000)
  })

  it('returns two entries for logs in different weeks', () => {
    const logs = [
      mockLog('2026-04-20', 80.0, 8000),
      mockLog('2026-04-27', 79.0, 9000),
    ]
    const result = groupByWeek(logs)
    expect(result).toHaveLength(2)
  })

  it('computes avgWeight from non-null values only, ignoring null', () => {
    const logs = [
      mockLog('2026-04-20', null, 8000),
      mockLog('2026-04-21', 80.0, null),
    ]
    const result = groupByWeek(logs)
    expect(result[0].avgWeight).toBe(80.0)
    expect(result[0].avgSteps).toBe(8000)
  })

  it('returns null averages when all values in week are null', () => {
    const logs = [mockLog('2026-04-20', null, null)]
    const result = groupByWeek(logs)
    expect(result[0].avgWeight).toBeNull()
    expect(result[0].avgSteps).toBeNull()
  })
})

describe('formatDateHebrew', () => {
  it('formats ISO date string as dd/MM/yyyy', () => {
    expect(formatDateHebrew('2026-04-26')).toBe('26/04/2026')
  })

  it('pads single-digit day and month', () => {
    expect(formatDateHebrew('2026-01-05')).toBe('05/01/2026')
  })
})

describe('todayISO', () => {
  it('returns a string matching YYYY-MM-DD format', () => {
    expect(todayISO()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- lib/utils.test.ts
```

Expected: FAIL — "Cannot find module './utils'"

- [ ] **Step 3: Write lib/utils.ts**

```typescript
// lib/utils.ts
import { format, getISOWeek, getYear } from 'date-fns'

export type DailyLog = {
  id: string
  user_id: string
  date: string
  weight_kg: number | null
  steps: number | null
  created_at: string
}

export type WeeklyAverage = {
  week: string
  weekLabel: string
  avgWeight: number | null
  avgSteps: number | null
}

export function groupByWeek(logs: DailyLog[]): WeeklyAverage[] {
  const weekMap = new Map<string, { weights: number[]; steps: number[]; label: string }>()

  for (const log of logs) {
    const date = new Date(log.date + 'T12:00:00')
    const year = getYear(date)
    const week = getISOWeek(date)
    const key = `${year}-W${String(week).padStart(2, '0')}`

    if (!weekMap.has(key)) {
      weekMap.set(key, { weights: [], steps: [], label: `שבוע ${week}` })
    }
    const entry = weekMap.get(key)!
    if (log.weight_kg !== null) entry.weights.push(log.weight_kg)
    if (log.steps !== null) entry.steps.push(log.steps)
  }

  return Array.from(weekMap.entries()).map(([week, { weights, steps, label }]) => ({
    week,
    weekLabel: label,
    avgWeight:
      weights.length > 0
        ? Math.round((weights.reduce((a, b) => a + b, 0) / weights.length) * 10) / 10
        : null,
    avgSteps:
      steps.length > 0
        ? Math.round(steps.reduce((a, b) => a + b, 0) / steps.length)
        : null,
  }))
}

export function formatDateHebrew(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00')
  return format(date, 'dd/MM/yyyy')
}

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd')
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- lib/utils.test.ts
```

Expected: PASS — 8 tests passing.

- [ ] **Step 5: Commit**

```bash
git add lib/utils.ts lib/utils.test.ts
git commit -m "feat: add DailyLog types and groupByWeek/formatDateHebrew utilities with tests"
```

---

## Task 6: SVG illustrations

**Files:**
- Create: `components/illustrations/ScaleIllustration.tsx`
- Create: `components/illustrations/SneakerIllustration.tsx`

- [ ] **Step 1: Create ScaleIllustration.tsx**

```tsx
// components/illustrations/ScaleIllustration.tsx
type Props = { size?: number }

export function ScaleIllustration({ size = 48 }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Scale arc top */}
      <path d="M6 22 Q24 6 42 22" fill="#14B8A6" />
      {/* Scale body */}
      <rect x="4" y="20" width="40" height="22" rx="6" fill="#2DD4BF" />
      {/* Display screen */}
      <rect x="12" y="24" width="24" height="10" rx="3" fill="white" opacity="0.95" />
      {/* Eyes */}
      <circle cx="19" cy="28.5" r="1.5" fill="#2DD4BF" />
      <circle cx="29" cy="28.5" r="1.5" fill="#2DD4BF" />
      {/* Smile */}
      <path
        d="M19 31.5 Q24 35 29 31.5"
        stroke="#2DD4BF"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      {/* Feet */}
      <rect x="8" y="39" width="9" height="4" rx="2" fill="#0D9488" />
      <rect x="31" y="39" width="9" height="4" rx="2" fill="#0D9488" />
    </svg>
  )
}
```

- [ ] **Step 2: Create SneakerIllustration.tsx**

```tsx
// components/illustrations/SneakerIllustration.tsx
type Props = { size?: number }

export function SneakerIllustration({ size = 48 }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Sole */}
      <path d="M4 36 Q4 41 9 41 L39 41 Q44 41 44 36 L44 33 L4 33 Z" fill="#0D9488" />
      {/* Upper body */}
      <path d="M7 33 L7 23 Q7 19 12 19 L29 19 Q37 17 42 23 L44 33 Z" fill="#2DD4BF" />
      {/* Toe cap */}
      <path d="M7 33 L7 25 Q7 21 13 21 L19 21 L19 33 Z" fill="#14B8A6" />
      {/* Lace lines */}
      <line x1="21" y1="21" x2="40" y2="21" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="22" y1="25" x2="41" y2="25" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="24" y1="29" x2="43" y2="29" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      {/* Heel detail */}
      <rect x="7" y="19" width="4" height="14" rx="2" fill="#14B8A6" />
    </svg>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add components/illustrations/
git commit -m "feat: add scale and sneaker SVG illustrations"
```

---

## Task 7: Login page

**Files:**
- Create: `components/LoginForm.tsx`
- Create: `app/login/page.tsx`

- [ ] **Step 1: Create LoginForm.tsx**

```tsx
// components/LoginForm.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })

    if (authError) {
      setError('אימייל או סיסמה שגויים')
      setLoading(false)
      return
    }

    router.push('/')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">אימייל</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">סיסמה</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400"
          required
        />
      </div>
      {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-teal-400 text-white rounded-xl font-medium text-base hover:bg-teal-500 transition-colors disabled:opacity-50"
      >
        {loading ? 'מתחבר...' : 'התחבר'}
      </button>
    </form>
  )
}
```

- [ ] **Step 2: Create app/login/page.tsx**

```tsx
// app/login/page.tsx
import { LoginForm } from '@/components/LoginForm'
import { ScaleIllustration } from '@/components/illustrations/ScaleIllustration'

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-md p-8">
        <div className="flex justify-center mb-4">
          <ScaleIllustration size={72} />
        </div>
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">מעקב בריאות</h1>
        <LoginForm />
      </div>
    </main>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add components/LoginForm.tsx app/login/
git commit -m "feat: add login page with Supabase auth form"
```

---

## Task 8: Logout button

**Files:**
- Create: `components/LogoutButton.tsx`

- [ ] **Step 1: Create LogoutButton.tsx**

```tsx
// components/LogoutButton.tsx
'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <button
      onClick={handleLogout}
      className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
    >
      התנתק
    </button>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/LogoutButton.tsx
git commit -m "feat: add logout button component"
```

---

## Task 9: Today's input card

**Files:**
- Create: `components/TodayInput.tsx`

- [ ] **Step 1: Create TodayInput.tsx**

```tsx
// components/TodayInput.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { todayISO } from '@/lib/utils'
import { ScaleIllustration } from './illustrations/ScaleIllustration'
import { SneakerIllustration } from './illustrations/SneakerIllustration'

type Props = {
  initialWeight: number | null
  initialSteps: number | null
}

export function TodayInput({ initialWeight, initialSteps }: Props) {
  const [weight, setWeight] = useState(initialWeight?.toString() ?? '')
  const [steps, setSteps] = useState(initialSteps?.toString() ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    await supabase.from('daily_logs').upsert(
      {
        user_id: user!.id,
        date: todayISO(),
        weight_kg: weight ? parseFloat(weight) : null,
        steps: steps ? parseInt(steps, 10) : null,
      },
      { onConflict: 'user_id,date' }
    )

    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    router.refresh()
  }

  return (
    <section>
      <h2 className="text-lg font-semibold text-gray-700 mb-3">יומן היום</h2>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
            <div className="flex justify-center mb-2">
              <ScaleIllustration size={44} />
            </div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              משקל (ק&quot;ג)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="300"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="85.0"
              className="w-full text-center px-2 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 text-lg font-medium"
            />
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
            <div className="flex justify-center mb-2">
              <SneakerIllustration size={44} />
            </div>
            <label className="block text-sm font-medium text-gray-600 mb-1">צעדים</label>
            <input
              type="number"
              min="0"
              max="100000"
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              placeholder="8000"
              className="w-full text-center px-2 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 text-lg font-medium"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="mt-4 w-full py-3 bg-teal-400 text-white rounded-xl font-medium text-base hover:bg-teal-500 transition-colors disabled:opacity-50"
        >
          {saving ? 'שומר...' : saved ? '✓ נשמר!' : 'שמור היום'}
        </button>
      </form>
    </section>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/TodayInput.tsx
git commit -m "feat: add today's weight and steps input card with upsert"
```

---

## Task 10: Weight charts

**Files:**
- Create: `components/WeightCharts.tsx`

- [ ] **Step 1: Create WeightCharts.tsx**

```tsx
// components/WeightCharts.tsx
'use client'

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { type DailyLog, type WeeklyAverage, formatDateHebrew } from '@/lib/utils'

type Props = {
  logs: DailyLog[]
  weeklyAverages: WeeklyAverage[]
}

export function WeightCharts({ logs, weeklyAverages }: Props) {
  const dailyData = logs
    .filter((l) => l.weight_kg !== null)
    .map((l) => ({ date: formatDateHebrew(l.date), weight: l.weight_kg }))

  const weeklyData = weeklyAverages
    .filter((w) => w.avgWeight !== null)
    .map((w) => ({ week: w.weekLabel, weight: w.avgWeight }))

  if (dailyData.length === 0) {
    return (
      <section>
        <h2 className="text-lg font-semibold text-gray-700 mb-3">משקל</h2>
        <p className="text-gray-400 text-sm text-center py-8">אין נתונים עדיין</p>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <h2 className="text-lg font-semibold text-gray-700">משקל</h2>

      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h3 className="text-sm font-medium text-gray-500 mb-3">יומי</h3>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={dailyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} domain={['auto', 'auto']} />
            <Tooltip
              formatter={(value: number) => [`${value} ק"ג`, 'משקל']}
            />
            <Line
              type="monotone"
              dataKey="weight"
              stroke="#2DD4BF"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {weeklyData.length > 0 && (
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500 mb-3">ממוצע שבועי</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weeklyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="week" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} domain={['auto', 'auto']} />
              <Tooltip
                formatter={(value: number) => [`${value} ק"ג`, 'ממוצע']}
              />
              <Bar dataKey="weight" fill="#2DD4BF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/WeightCharts.tsx
git commit -m "feat: add weight daily line chart and weekly bar chart"
```

---

## Task 11: Steps charts

**Files:**
- Create: `components/StepsCharts.tsx`

- [ ] **Step 1: Create StepsCharts.tsx**

```tsx
// components/StepsCharts.tsx
'use client'

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { type DailyLog, type WeeklyAverage, formatDateHebrew } from '@/lib/utils'

type Props = {
  logs: DailyLog[]
  weeklyAverages: WeeklyAverage[]
}

export function StepsCharts({ logs, weeklyAverages }: Props) {
  const dailyData = logs
    .filter((l) => l.steps !== null)
    .map((l) => ({ date: formatDateHebrew(l.date), steps: l.steps }))

  const weeklyData = weeklyAverages
    .filter((w) => w.avgSteps !== null)
    .map((w) => ({ week: w.weekLabel, steps: w.avgSteps }))

  if (dailyData.length === 0) {
    return (
      <section>
        <h2 className="text-lg font-semibold text-gray-700 mb-3">צעדים</h2>
        <p className="text-gray-400 text-sm text-center py-8">אין נתונים עדיין</p>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <h2 className="text-lg font-semibold text-gray-700">צעדים</h2>

      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h3 className="text-sm font-medium text-gray-500 mb-3">יומי</h3>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={dailyData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip
              formatter={(value: number) => [value.toLocaleString('he-IL'), 'צעדים']}
            />
            <Line
              type="monotone"
              dataKey="steps"
              stroke="#2DD4BF"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {weeklyData.length > 0 && (
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500 mb-3">ממוצע שבועי</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weeklyData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="week" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                formatter={(value: number) => [value.toLocaleString('he-IL'), 'ממוצע']}
              />
              <Bar dataKey="steps" fill="#2DD4BF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/StepsCharts.tsx
git commit -m "feat: add steps daily line chart and weekly bar chart"
```

---

## Task 12: History log

**Files:**
- Create: `components/HistoryLog.tsx`

- [ ] **Step 1: Create HistoryLog.tsx**

```tsx
// components/HistoryLog.tsx
'use client'

import { useState } from 'react'
import { type DailyLog, formatDateHebrew } from '@/lib/utils'

type Props = { logs: DailyLog[] }

export function HistoryLog({ logs }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const reversed = [...logs].reverse()

  if (reversed.length === 0) {
    return (
      <section>
        <h2 className="text-lg font-semibold text-gray-700 mb-3">היסטוריה</h2>
        <p className="text-gray-400 text-sm text-center py-8">אין עדיין רשומות</p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="text-lg font-semibold text-gray-700 mb-3">היסטוריה</h2>
      <div className="space-y-2">
        {reversed.map((log) => {
          const isSelected = selectedId === log.id
          return (
            <div key={log.id}>
              <button
                onClick={() => setSelectedId(isSelected ? null : log.id)}
                className="w-full text-right bg-white rounded-xl px-4 py-3 shadow-sm flex justify-between items-center hover:bg-gray-50 transition-colors"
              >
                <span className="text-teal-500 text-sm font-medium">
                  {formatDateHebrew(log.date)}
                </span>
                <div className="flex gap-4 text-sm text-gray-500">
                  {log.weight_kg !== null && <span>{log.weight_kg} ק&quot;ג</span>}
                  {log.steps !== null && (
                    <span>{log.steps.toLocaleString('he-IL')} צעדים</span>
                  )}
                </div>
              </button>
              {isSelected && (
                <div className="mx-1 bg-teal-50 rounded-b-xl px-4 py-3 -mt-1 border-t border-teal-100">
                  <p className="font-medium text-gray-700 mb-1">
                    {formatDateHebrew(log.date)}
                  </p>
                  {log.weight_kg !== null ? (
                    <p className="text-gray-600 text-sm">משקל: {log.weight_kg} ק&quot;ג</p>
                  ) : (
                    <p className="text-gray-400 text-sm">לא נרשם משקל</p>
                  )}
                  {log.steps !== null ? (
                    <p className="text-gray-600 text-sm">
                      צעדים: {log.steps.toLocaleString('he-IL')}
                    </p>
                  ) : (
                    <p className="text-gray-400 text-sm">לא נרשמו צעדים</p>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/HistoryLog.tsx
git commit -m "feat: add history log with expandable day detail"
```

---

## Task 13: Dashboard page

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Replace app/page.tsx with the server component dashboard**

Recharts uses browser APIs so the chart components are imported with `dynamic` and `ssr: false` to prevent hydration errors.

```tsx
// app/page.tsx
import { redirect } from 'next/navigation'
import dynamic from 'next/dynamic'
import { createClient } from '@/lib/supabase/server'
import { groupByWeek, todayISO } from '@/lib/utils'
import { TodayInput } from '@/components/TodayInput'
import { HistoryLog } from '@/components/HistoryLog'
import { LogoutButton } from '@/components/LogoutButton'

const WeightCharts = dynamic(
  () => import('@/components/WeightCharts').then((m) => m.WeightCharts),
  { ssr: false }
)

const StepsCharts = dynamic(
  () => import('@/components/StepsCharts').then((m) => m.StepsCharts),
  { ssr: false }
)

export default async function Dashboard() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: logs } = await supabase
    .from('daily_logs')
    .select('*')
    .order('date', { ascending: true })

  const allLogs = logs ?? []
  const weeklyAverages = groupByWeek(allLogs)
  const today = todayISO()
  const todayLog = allLogs.find((l) => l.date === today) ?? null

  return (
    <main className="max-w-md mx-auto px-4 py-6 space-y-8 pb-16">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">מעקב בריאות</h1>
        <LogoutButton />
      </header>

      <TodayInput
        initialWeight={todayLog?.weight_kg ?? null}
        initialSteps={todayLog?.steps ?? null}
      />

      <WeightCharts logs={allLogs} weeklyAverages={weeklyAverages} />

      <StepsCharts logs={allLogs} weeklyAverages={weeklyAverages} />

      <HistoryLog logs={allLogs} />
    </main>
  )
}
```

- [ ] **Step 2: Run dev server and verify the app loads**

```bash
npm run dev
```

Open http://localhost:3000. Expected: redirects to /login. Log in with your Supabase credentials. Expected: dashboard loads with today's input cards.

- [ ] **Step 3: Run full test suite**

```bash
npm test
```

Expected: all tests PASS.

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx
git commit -m "feat: assemble dashboard server component with charts and history log"
```

---

## Task 14: GitHub repository and Vercel deployment

**Files:** None — configuration steps only.

- [ ] **Step 1: Create GitHub repo and push**

```bash
cd /Users/edenosmam/health-tracker
gh repo create health-tracker --public --source=. --remote=origin --push
```

Expected: repo created at `https://github.com/<your-username>/health-tracker` and code pushed.

- [ ] **Step 2: Deploy to Vercel**

1. Go to https://vercel.com/new
2. Import the `health-tracker` GitHub repo
3. Framework Preset will auto-detect as **Next.js** — leave as is
4. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — your Supabase anon key
5. Click **Deploy**

Expected: Vercel builds and deploys. You'll get a URL like `https://health-tracker-xyz.vercel.app`.

- [ ] **Step 3: Test on phone**

Open the Vercel URL on your phone. Log in with your Supabase credentials. Enter today's weight and steps. Verify the data saves and charts update.

- [ ] **Step 4: Add Vercel URL to README (optional)**

```bash
# If you want to note the live URL
echo "# Health Tracker\n\nLive: https://your-vercel-url.vercel.app" > README.md
git add README.md
git commit -m "docs: add live URL to README"
git push
```

---

## Self-review

**Spec coverage check:**
- ✅ Next.js 14 App Router — Task 1
- ✅ Supabase Auth (single hardcoded user) — Tasks 2, 4, 7
- ✅ Middleware auth guard — Task 3
- ✅ Hebrew RTL, Heebo font — Task 1 (layout.tsx)
- ✅ Metric system (kg, steps) — all input/display labels use ק"ג
- ✅ Daily weight + steps input with upsert — Task 9
- ✅ Pre-fill inputs if today already logged — Task 9 (initialWeight/initialSteps props)
- ✅ Daily line chart for weight — Task 10
- ✅ Weekly average bar chart for weight — Task 10
- ✅ Daily line chart for steps — Task 11
- ✅ Weekly average bar chart for steps — Task 11
- ✅ History log with expandable day detail — Task 12
- ✅ Saturday: no special handling, rows simply absent — schema unique constraint
- ✅ Logout button — Task 8
- ✅ SVG illustrations (scale + sneaker) — Task 6
- ✅ Vercel deployment + GitHub — Task 14
- ✅ Tests for groupByWeek and formatDateHebrew — Task 5
