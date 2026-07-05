# InfluAce — Influencer Management Platform

Professional admin dashboard built with **React**, **Vite**, **TypeScript**, and **Tailwind CSS**.

## Features

- **Dashboard** — Overview stats, charts, active campaigns, recent activity
- **Brands & Clients** — Manage brands and client contracts with full CRUD forms
- **Influencers** — Database with filters (niche, platform, location, followers), rate cards, documents
- **Campaigns** — Create campaigns, track budget, deliverables, and performance metrics
- **Communication** — In-app notifications and centralized messaging
- **Payments & Invoices** — Track influencer payments, generate client invoices
- **Reports & Analytics** — ROI charts, client/influencer insights, campaign performance
- **Admin & Security** — Role-based access, team management, permissions matrix

## Tech Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS 4
- React Router 7
- Recharts (analytics)
- Lucide React (icons)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Build

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── types/          # TypeScript data structures
├── data/           # Mock seed data
├── context/        # Global state (CRUD operations)
├── components/
│   ├── layout/     # Sidebar, Header, DashboardLayout
│   └── ui/         # Reusable UI components
└── pages/          # Feature pages
```

## Data Models

All entities are fully typed in `src/types/index.ts`:

- Brand, Client, Influencer, Campaign
- Payment, Invoice, Notification, Message
- TeamMember with role-based access
