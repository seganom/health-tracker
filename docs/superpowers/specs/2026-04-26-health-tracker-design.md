# Health Tracker — Design Spec
**Date:** 2026-04-26  
**Status:** Approved

---

## Overview

A personal health tracking web app for daily weight and steps logging, with trend charts and history. Single-user, Hebrew RTL, mobile-first. Deployed on Vercel, data stored in Supabase.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| Charts | Recharts |
| i18n / RTL | next-intl (Hebrew, RTL) |
| Database + Auth | Supabase (PostgreSQL + Auth) |
| Deployment | Vercel |
| Font | Heebo (Google Fonts — Hebrew-optimized) |

---

## Authentication

- Supabase Auth with a **single hardcoded user** (email + password set once in Supabase dashboard).
- No sign-up flow — login page only.
- `middleware.ts` intercepts all routes. Unauthenticated requests redirect to `/login`. Session stored in a Supabase cookie.
- Logout button visible on dashboard (top corner).

---

## Pages

### `/login`
- Centered card layout.
- Email + password fields, submit button.
- Cute static SVG scale illustration above the form.
- Full Hebrew RTL text.

### `/` (Dashboard)
Single page, all content stacked vertically for mobile. Sections top to bottom:

1. **Input cards** — Two cards side by side (or stacked on small screens):
   - Weight card: numeric input in kg (e.g. 82.5), cute scale SVG, label in Hebrew.
   - Steps card: integer input, cute sneaker SVG, label in Hebrew.
   - Submit button does an **upsert** for today's date. Can resubmit to correct today's entry.
   - If today already has data, inputs are pre-filled with existing values.

2. **Weight charts**
   - Daily timeline: line chart of all logged weight entries by date.
   - Weekly average: bar chart of average weight per week.

3. **Steps charts**
   - Daily timeline: line chart of all logged step entries by date.
   - Weekly average: bar chart of average steps per week.

4. **History log**
   - Scrollable list of all past entries, newest first.
   - Each row: date, weight (kg), steps count.
   - Read-only. Tap/click a row to see that day's exact numbers in a small detail view.

---

## Database Schema

**Table: `daily_logs`**

| Column | Type | Constraints |
|---|---|---|
| `id` | uuid | primary key, default gen_random_uuid() |
| `user_id` | uuid | references auth.users |
| `date` | date | not null |
| `weight_kg` | numeric(5,2) | nullable |
| `steps` | integer | nullable |
| `created_at` | timestamptz | default now() |

- Unique constraint on `(user_id, date)` — one entry per day.
- Saturday entries are simply absent (no data logged on Saturdays — skipped naturally in charts).
- Upsert logic: `INSERT ... ON CONFLICT (user_id, date) DO UPDATE SET ...`

---

## Visual Design

- **Background:** White / very light gray.
- **Cards:** Soft rounded corners, subtle shadow.
- **Accent color:** Warm teal (e.g. `#2DD4BF`).
- **Illustrations:** Two static SVG characters — friendly scale (weight) and sneaker (steps). Used decoratively on input cards and login page. Small, charming, not dominant.
- **Charts:** Line charts for daily timelines, bar charts for weekly averages. Single accent color, minimal labels.
- **Typography:** Heebo, all Hebrew text, RTL direction (`dir="rtl"`).
- **Mobile-first:** Large tap targets, full-width cards, charts fit phone width without horizontal scroll.

---

## Data Logic

- **Daily upsert:** On form submit, upsert by `(user_id, date)`. Pre-fill inputs if today's row exists.
- **Daily timeline:** All `daily_logs` rows ordered by `date` ascending.
- **Weekly average:** Rows grouped by ISO week, `AVG(weight_kg)` and `AVG(steps)` per week.
- **Saturdays:** No special handling — just no row for that date. Charts connect the nearest available points.

---

## Out of Scope (v1)

- Multiple users / sign-up flow
- Push notifications / reminders
- Additional health metrics (sleep, calories, etc.)
- Editing or deleting past entries
- Export / data download
