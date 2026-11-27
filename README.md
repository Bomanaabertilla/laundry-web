# Laundry Services Booking App — Web

React + TypeScript + Supabase web application for the Laundry Services Booking MVP.

## Stack

- **Frontend**: React 19, TypeScript, Vite, TailwindCSS v4
- **State**: Zustand (auth), TanStack Query (server state)
- **Backend**: Supabase (PostgreSQL, Auth, RLS)
- **Routing**: React Router v6

## Setup

### 1. Create Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. In the SQL editor, run the contents of `supabase-schema.sql`
3. Copy your project URL and anon key from **Settings → API**

### 2. Configure environment

```bash
cp .env.example .env
```

Fill in your Supabase credentials in `.env`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Install and run

```bash
npm install
npm run dev
```

## Project Structure

```
src/
├── components/ui/     # Reusable UI components
├── hooks/             # React Query data hooks
├── layouts/           # Customer and Owner layouts
├── lib/               # Supabase client, utilities
├── pages/
│   ├── customer/      # Browse, book, confirmation
│   └── owner/         # Dashboard, profile, categories,
│                        services, availability, bookings,
│                        sales, expenses
├── store/             # Zustand auth store
└── types/             # TypeScript types
```

## Features

### Customer
- Browse laundry providers
- View services, availability and time slots
- Book without creating an account
- Receive booking reference on confirmation

### Owner
- Register and manage business profile
- Manage categories (Bedsheets, Jeans, White Shirts, etc.)
- Configure services and pricing
- Publish weekly availability with time slots and capacity
- Manage bookings and update status
- Record and track sales with order/payment status
- Track business expenses by category
