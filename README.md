# Zakat & Sadaqah Tracker

A beautiful, comprehensive mobile app for tracking charitable giving (Zakat and Sadaqah) built with Expo and React Native.

## Overview

The Zakat & Sadaqah Tracker helps Muslims manage their charitable giving by:
- **Calculating Zakat obligations** based on assets and nisab thresholds
- **Tracking donations** (both Zakat and Sadaqah)
- **Setting and monitoring goals** for annual Zakat and monthly Sadaqah
- **Visualizing impact** with beautiful dashboards and progress indicators

## Features

### ✨ Core Features
- **Smart Zakat Calculator**: Calculate your annual Zakat based on:
  - Cash and bank accounts
  - Gold and silver holdings
  - Business assets and investments
  - Crypto holdings
  - Receivables
  - Automatic nisab calculation (Gold or Silver benchmark)

- **Donation Tracking**: Record and manage all charitable giving
  - Categorize by type (Zakat, Sadaqah, Zakat al-Fitr, etc.)
  - Add recipients, amounts, dates, and notes
  - Filter by donation type (All, Zakat, Sadaqah)
  - View total donated per category
  - Delete donations with confirmation
  - Beautiful category emojis for visual organization
  - Verified Zakat badge for confirmed obligatory payments

- **Goal Setting**: Set and track charitable giving goals
  - Annual Zakat goals with progress tracking
  - Monthly Sadaqah targets
  - Visual progress bars and completion percentages
  - Automatic goal updates when donations are recorded

- **Beautiful Dashboard**: See your giving journey at a glance
  - Annual Zakat status (due, paid, remaining)
  - Monthly Sadaqah progress
  - Recent donations list
  - Total impact statistics
  - Quick access to top 5 trusted Zakat organizations with external links:
    - Islamic Relief
    - Hidayah Foundation
    - MyTenNights
    - Zakat Foundation of America
    - Muslim Global Relief

- **AI Zakat Assistant**: Get instant answers with GPT-powered chatbot
  - Available on every screen via floating button
  - 10 preset questions covering common Zakat and Sadaqah topics
  - Smart, contextual responses based on Islamic jurisprudence
  - Beautiful chat interface with conversation history
  - Reminders to consult local scholars for specific rulings

- **Welcome Video**: Professional AI-generated introduction
  - Cinematic 12-second Sora-2 generated video
  - Warm, faith-inspired presentation
  - Explains core app features
  - Automatic playback for first-time users
  - Emerald green branding throughout

## Tech Stack

### Frontend
- **Expo SDK 53** with React Native 0.76.7
- **TypeScript** for type safety
- **Nativewind** (Tailwind CSS) for styling
- **React Navigation 7** for navigation
- **TanStack Query** for data fetching and caching
- **Lucide React Native** for icons
- **Expo Linear Gradient** for beautiful card designs
- **Visible text cursors** with emerald color (#059669) for better user experience

### Backend
- **Bun** runtime
- **Hono** web framework
- **Prisma** ORM with SQLite database
- **Better Auth** for authentication
- **Zod** for validation

## Architecture

### Database Schema
- **User**: Core user authentication
- **UserSettings**: Currency, timezone, Hijri preferences, nisab settings
- **Asset**: Zakatable assets (cash, gold, silver, investments, etc.)
- **Donation**: Charitable giving records
- **Goal**: Annual and monthly giving goals

### API Endpoints
- `GET /api/dashboard` - Dashboard summary
- `GET/POST/PATCH/DELETE /api/donations` - Donation management
- `GET/POST/PATCH/DELETE /api/assets` - Asset management
- `GET/POST/PATCH/DELETE /api/goals` - Goal management
- `GET/PUT /api/settings` - User settings
- `POST /api/zakat/calculate` - Zakat calculation engine

### Navigation
4 main tabs:
1. **Dashboard** (Home) - Overview and quick actions
2. **Donations** - Full donation history and management
3. **Zakat** - Calculator and asset management
4. **Profile** - Settings and account management

## Design Philosophy

### Colors & Styling
- **Primary**: Emerald green (#059669) - represents growth and prosperity
- **Accent**: Gold (#F59E0B) - traditional Islamic aesthetic
- **Background**: Stone/cream tones for warmth
- **Cards**: Subtle shadows and rounded corners for depth

### Inspiration
The design draws from premium fintech apps like Copilot and Monarch Money, combined with Islamic aesthetic elements:
- Clean, spacious layouts
- Generous use of whitespace
- Arabic-inspired geometric patterns (subtle)
- Progress visualizations with smooth gradients
- Contextual micro-interactions

## Getting Started

The app is already running! The Expo dev server and backend are automatically managed by Vibecode.

### View the App
Open the Vibecode mobile app to see your Zakat & Sadaqah Tracker in real-time.

### Commands
```bash
bun run typecheck    # Type check with TypeScript
bun run lint         # Lint with ESLint
bun run format       # Format with Prettier
```

### Database Management
Access the Prisma Studio interface through the CLOUD tab in the Vibecode app to view and manage your database.

## Project Structure

```
/home/user/workspace/
├── src/
│   ├── screens/
│   │   ├── HomeScreen.tsx          # Dashboard with overview
│   │   ├── DonationsScreen.tsx     # Donation history & management
│   │   ├── AddDonationModalScreen.tsx  # Add/record donations
│   │   ├── ZakatScreen.tsx         # Zakat calculator
│   │   └── ProfileScreen.tsx       # User profile & settings
│   ├── components/
│   │   ├── AIChatbot.tsx           # AI assistant with presets
│   │   └── WelcomeVideo.tsx        # Welcome video player
│   ├── navigation/
│   │   ├── RootNavigator.tsx       # App navigation structure
│   │   └── types.ts                # Navigation type definitions
│   └── lib/
│       └── api.ts                  # API client
├── backend/
│   ├── prisma/
│   │   └── schema.prisma           # Database schema
│   ├── src/
│   │   ├── index.ts                # Server entry point
│   │   ├── routes/                 # API route handlers
│   │   │   ├── assets.ts
│   │   │   ├── donations.ts
│   │   │   ├── goals.ts
│   │   │   ├── settings.ts
│   │   │   ├── zakat.ts
│   │   │   └── dashboard.ts
│   │   └── lib/
│   │       └── zakat.ts            # Zakat calculation engine
├── scripts/
│   └── generate-welcome-video.js  # Sora-2 video generation
├── docs/
│   └── WELCOME_VIDEO.md           # Video generation guide
└── shared/
    └── contracts.ts                # Shared types between frontend/backend
```

## Zakat Calculation Logic

The app uses standard Islamic jurisprudence for Zakat calculation:
- **Nisab**: Threshold based on 87.48g of gold OR 612.36g of silver
- **Rate**: 2.5% of zakatable wealth
- **Zakatable Assets**: Cash, gold, silver, business inventory, investments, crypto, receivables
- **Deductions**: Immediate debts due now
- **Lunar Year**: Tracked via Hijri calendar (optional)

## Future Enhancements

Potential features for v2:
- [ ] Automated asset price fetching (gold/silver)
- [ ] Hijri date conversion and reminders
- [ ] Charity organization directory
- [ ] Receipt photo upload and storage
- [ ] Receipt scanning and OCR
- [ ] Multi-currency support
- [ ] Family/household tracking
- [ ] Export reports (PDF/CSV)
- [ ] Push notifications for reminders
- [ ] Social features (anonymous leaderboards)
- [ ] Integration with banking APIs
- [ ] Edit donation functionality

## Support

For questions or issues, please reach out through the Vibecode app.

---

**Built with ❤️ for the Muslim community**
