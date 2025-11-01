# Zakatify - Zakat & Sadaqah Tracker

<div align="center">
  <img src="./assets/image-1761845915.png" alt="Zakatify Logo" width="120" height="120" />
</div>

**Making Zakat Easy for All**

A beautiful, comprehensive mobile app for tracking charitable giving (Zakat and Sadaqah) built with Expo and React Native.

## Overview

Zakatify helps Muslims manage their charitable giving by:
- **Welcoming new users** with an interactive tutorial showcasing app features
- **Calculating Zakat obligations** based on assets and nisab thresholds
- **Tracking donations** (both Zakat and Sadaqah)
- **Setting and monitoring goals** for annual Zakat and monthly Sadaqah
- **Visualizing impact** with beautiful dashboards and progress indicators
- **Quick actions** via Floating Action Button (FAB) with speed dial menu

## Features

### ✨ Core Features

- **Welcome Tutorial**: Beautiful first-time user experience
  - **4 Interactive Slides** - Showcase key features with beautiful gradients
  - **App Branding** - Zakatify logo and tagline on first slide
  - **Feature Overview** - Calculate Zakat, Track Donations, Set Goals
  - **Skip Option** - Skip tutorial anytime or complete for full introduction
  - **Automatic Flow** - After tutorial, seamlessly navigate to login/signup
  - **One-time Display** - Only shown on first app launch using AsyncStorage
  - **Emerald Theme** - Gradient cards matching app's design language
  - **Haptic Feedback** - Smooth interactions throughout tutorial

- **Smart Zakat Calculator**: Calculate your annual Zakat based on:
  - Cash and bank accounts
  - Gold and silver holdings
  - Business assets and investments
  - Crypto holdings
  - Receivables
  - Automatic nisab calculation (Gold or Silver benchmark)
  - Asset management with AssetForm component
  - **NEW: Reordered Asset Types** - Intuitive ordering: Cash → Investments & Stocks → Cryptocurrency → Business Inventory → Gold → Silver → Money Owed to You
  - **NEW: Live Gold Price Fetching** - Automatic real-time gold price per gram (USD) when adding gold assets, fetched via backend API (metals.live) to avoid mobile network/CORS issues, with fallback support
  - **NEW: Visual asset breakdown chart** - Ring/donut chart showing proportions of each asset type, displayed prominently above the asset list for immediate visualization
  - **NEW: Debt tracking** - Add immediate debts (within 1 month) with dedicated DebtForm
  - **NEW: "+ Add Debt" button** - Quick access to add liabilities
  - **NEW: Save as Annual Goal** - Automatically create Zakat goal from calculation results
  - **NEW: Currency converter toggle** - Placeholder for multi-currency support (coming soon)
  - **NEW: AI Helper button** - Direct access to Zakat Assistant for calculation guidance
  - **NEW: Record Payment Modal** - After calculating Zakat, click "Record Zakat Payment" to open an inline modal pre-filled with your calculated amount, making it quick and easy to log your payment without leaving the calculator

- **Donation Tracking**: Record and manage all charitable giving
  - Categorize by type (Zakat, Sadaqah, Zakat al-Fitr, etc.)
  - Add recipients, amounts, dates, and notes
  - **NEW: Receipt Attachment** - Take photos or upload images of donation receipts directly in the donation form with camera or gallery picker
  - Filter by donation type (All, Zakat, Sadaqah)
  - View total donated per category
  - Delete donations with confirmation
  - Beautiful category emojis for visual organization
  - Verified Zakat badge for confirmed obligatory payments
  - **NEW: Grouped sections** - Zakat and Sadaqah displayed in separate sections with colored headers
  - **NEW: Alternating backgrounds** - Emerald for Zakat, Amber for Sadaqah with matching borders
  - **NEW: Enhanced empty state** - HandHeart icon illustration with helpful tips and prominent CTA
  - **NEW: Smaller emoji icons** - Reduced from 2xl to xl to prevent text overlap on small screens
  - **NEW: Better spacing** - Improved layout with proper margins and padding

- **Goal Setting**: Set and track charitable giving goals
  - Annual Zakat goals with progress tracking
  - Monthly Sadaqah targets
  - One-time and custom period goals
  - Visual progress bars and completion percentages
  - Automatic goal updates when donations are recorded
  - GoalForm component with validation
  - **NEW: Edit Goal Functionality** - Inline editing of goal amounts directly from Dashboard cards with save/cancel actions
  - **NEW: Delete Goal Functionality** - Remove goals with confirmation dialog
  - **NEW: Regular Donations Goal Card** - Smaller purple-themed card promoting recurring donation habits (coming soon feature)
  - **NEW: Dynamic Year Display** - Annual goal now displays as "Donation Goal for [Year]" (e.g., "Donation Goal for 2025") that automatically updates each January 1st
  - **NEW: Edit Goal End Date** - Click "Change end date" to customize when your annual goal expires, with date picker and save/cancel controls
  - **NEW: Calendar Year Default** - Goals default to ending December 31st of the current year, but can be customized to any date

- **Beautiful Dashboard**: See your giving journey at a glance
  - Personalized "Assalamu Alaikum" greeting
  - **Next Zakat countdown** - displays days until Zakat due date
  - **NEW: Donation Goal for [Year]** - Replaces "Annual Zakat" with dynamic year-based display
  - **NEW: Create Goal Prompt** - Users without goals see a helpful card with "Create Goal Now" button for instant goal creation, plus "Calculate Zakat First" option
  - Monthly Sadaqah progress with visual progress bar
  - Recent donations list
  - Total impact statistics with beautiful cards
  - Quick access to 5 trusted Zakat organizations with external links:
    - Islamic Relief
    - Hidayah Foundation
    - MyTenNights (https://www.mytennights.com/)
    - Zakat Foundation of America
    - Muslim Global Relief (https://www.muslimglobalrelief.org/)

- **Floating Action Button (FAB)**: Quick access to key actions
  - Speed dial menu with 3 actions:
    - Add Donation (emerald green)
    - Calculate Zakat (blue)
    - Ask Assistant (purple - launches AI Chatbot)
  - Smooth animations and haptic feedback
  - Available on all main screens (Home, Donations, Zakat)
  - Beautiful labels and color-coded buttons
  - Controls AI Chatbot visibility through parent component state
  - **FIXED: Auto-close on assistant open** - FAB menu automatically closes and icon resets to + when assistant opens
  - **FIXED: Icon rotation timing** - Plus icon properly animates back to + when any action is selected
  - **FIXED: Close assistant via FAB** - Clicking FAB button when assistant is open now closes the assistant
  - **FIXED: Icon always shows +** - Added useEffect to ensure icon stays at + rotation when both menu and assistant are closed

- **Enhanced Navigation**: Better tab bar experience
  - **Filled icons** for active tabs
  - **Bold labels** for active tabs
  - Thicker stroke width for visual emphasis
  - Improved height and spacing

- **AI Zakat Assistant**: Get instant answers with GPT-powered chatbot
  - Available on every screen via FAB (Floating Action Button)
  - 10 preset questions covering common Zakat and Sadaqah topics
  - Smart, contextual responses based on Islamic jurisprudence
  - Beautiful chat interface with conversation history
  - Reminders to consult local scholars for specific rulings
  - **Conversational Memory** - AI remembers context from previous questions in the same session
  - **Scholarly Citations** - Automatic parsing and display of Islamic sources (Quran, Hadith, scholars)
  - **Visual Source Badges** - Color-coded citation badges (Emerald for Quran, Blue for Hadith, Amber for scholars)
  - **Step-by-Step Examples** - AI provides concrete numerical examples for calculations
  - **Enhanced System Prompt** - Instructs AI to cite sources, provide examples, and maintain context
  - **Citation Parser** - Automatically extracts references from AI responses
  - **Example Indicators** - Badge shows when response includes practical examples
  - **Haptic Feedback** - Success/error haptics on message send
  - **Increased Token Limit** - 600 tokens for detailed answers
  - **FIXED: FAB Integration** - Removed internal floating button, now controlled by parent screens via FAB

- **Welcome Video**: Professional AI-generated introduction
  - Cinematic 12-second Sora-2 generated video
  - Warm, faith-inspired presentation
  - Explains core app features
  - Automatic playback for first-time users
  - Emerald green branding throughout

- **Beautiful Login Screen**: Secure and inviting authentication
  - **Bold Branding** - Large "Zakatify" title (48pt, ultra-bold) with subtle text shadow
  - **Tagline Display** - "Making Zakat Easy for All" in uppercase with letter spacing
  - **Centered Layout** - Vertically centered design for optimal viewing
  - **Zakatify Logo** - Prominently displayed between tagline and welcome message
  - **Emerald Green Theme** - Sign in button matches app's primary color (#059669)
  - **Visible Cursor** - Emerald green cursor (#059669) in all input fields for clear visibility
  - **Welcome Messages** - Dynamic headers ("Welcome Back" / "Join Zakatify")
  - **Elegant Form Card** - Clean white card with rounded corners and subtle shadows
  - **Smooth Animations** - Haptic feedback on all interactions
  - **Responsive Design** - Keyboard-aware scrolling for comfortable typing
  - **Toggle Sign Up/Sign In** - Easy switching between login modes
  - **Info Banner** - Emerald card explaining app purpose and community focus

- **Profile & Settings**: Comprehensive preference management
  - **Account Management** - View signed-in user email and secure logout functionality with confirmation
  - **Secure Logout** - Sign out clears session and returns to login screen immediately
  - **Session Protection** - App requires authentication; all features disabled when logged out
  - **Annual Zakat Reminder Toggle** - Enable/disable Zakat due date notifications
  - **Calendar Type Selection** - Choose between Hijri (Islamic lunar) or Gregorian calendar for reminders
  - **Privacy Mode** - Toggle between public impact stats or private donation amounts
  - **Data Export (CSV)** - Export all donation history as CSV for tax records or personal use
  - **Data Export (PDF)** - PDF export coming soon for formatted reports
  - **Multiple Family Profiles** - Manage household members' charitable giving (coming soon)
  - **Quick Access** - View current settings status at a glance from Profile tab
  - **Beautiful UI** - Clean settings interface with icons, badges, and helpful info boxes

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
- **Better Auth** for authentication with session management
- **Zod** for validation

### Authentication Flow
- **Welcome Screen**: First-time users see interactive tutorial before login
- **Login Required**: Users must sign in to access the app
- **Session Guard**: RootNavigator checks welcome, auth, and onboarding status
- **Auto-redirect**: Logging out automatically returns to login screen
- **Session Persistence**: Better Auth maintains secure session tokens
- **Protected Routes**: All app features disabled until authenticated
- **Flow**: Welcome (first time) → Login → Onboarding → App
- **Mandatory Goal Setup**: New users must set an annual Zakat goal during onboarding (skip removed for step 1)

## Architecture

### Database Schema
- **User**: Core user authentication
- **UserSettings**: Currency, timezone, Hijri preferences, nisab settings, **Zakat reminders, privacy mode**
- **Asset**: Zakatable assets (cash, gold, silver, investments, etc.)
- **Donation**: Charitable giving records
- **Goal**: Annual and monthly giving goals
- **Profile**: User profiles with family member support (coming soon)

### API Endpoints
- `GET /api/dashboard` - Dashboard summary
- `GET/POST/PATCH/DELETE /api/donations` - Donation management
- `GET/POST/PATCH/DELETE /api/assets` - Asset management
- `GET/POST/PATCH/DELETE /api/goals` - Goal management
- `GET/PUT /api/settings` - User settings
- `POST /api/zakat/calculate` - Zakat calculation engine

### Navigation
6 main screens:
1. **Login** - Secure authentication (email/password)
2. **Dashboard** (Home) - Overview and quick actions (requires auth)
3. **Donations** - Full donation history and management (requires auth)
4. **Zakat** - Calculator and asset management (requires auth)
5. **Profile** - Quick access to settings and preferences (requires auth)
6. **Settings** - Comprehensive preference management (reminders, privacy, export, logout)

## Design Philosophy

### Colors & Styling
- **Primary**: Emerald green (#059669) - represents growth and prosperity
- **Accent**: Gold (#F59E0B) - traditional Islamic aesthetic
- **Background**: Stone/cream tones for warmth
- **Cards**: Subtle shadows and rounded corners for depth
- **Logo**: Prominently displayed on Onboarding and Profile screens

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
│   │   ├── HomeScreen.tsx               # Dashboard with overview
│   │   ├── DonationsScreen.tsx          # Donation history & management
│   │   ├── AddDonationModalScreen.tsx   # Add/record donations
│   │   ├── ZakatScreen.tsx              # Zakat calculator
│   │   ├── ProfileScreen.tsx            # User profile & quick settings access
│   │   └── SettingsScreen.tsx           # Comprehensive settings & preferences
│   │   ├── components/
│   │   │   ├── FAB.tsx                      # Floating Action Button with speed dial
│   │   │   ├── Card.tsx                     # Reusable card component
│   │   │   ├── Section.tsx                  # Section header component
│   │   │   ├── Empty.tsx                    # Empty state component
│   │   │   ├── ProgressBar.tsx              # Progress bar with gradient
│   │   │   ├── AssetForm.tsx                # Add/edit asset form
│   │   │   ├── GoalForm.tsx                 # Create goal form
│   │   │   ├── DebtForm.tsx                 # Add immediate debts form
│   │   │   ├── ZakatBreakdownChart.tsx      # Ring chart for asset breakdown
│   │   │   ├── HadithBanner.tsx             # Enhanced rotating hadith quotes with animations
│   │   │   ├── Accordion.tsx                # Collapsible info sections
│   │   │   ├── AIChatbot.tsx                # AI assistant (controlled by FAB)
│   │   │   └── WelcomeVideo.tsx             # Welcome video player
│   ├── navigation/
│   │   ├── RootNavigator.tsx            # App navigation structure
│   │   └── types.ts                     # Navigation type definitions
│   ├── lib/
│   │   └── api.ts                       # API client
│   └── types.ts                         # Shared frontend types
├── backend/
│   ├── prisma/
│   │   └── schema.prisma                # Database schema
│   ├── src/
│   │   ├── index.ts                     # Server entry point
│   │   ├── routes/                      # API route handlers
│   │   │   ├── assets.ts
│   │   │   ├── donations.ts
│   │   │   ├── goals.ts
│   │   │   ├── settings.ts
│   │   │   ├── zakat.ts
│   │   │   └── dashboard.ts
│   │   └── lib/
│   │       └── zakat.ts                 # Zakat calculation engine
├── scripts/
│   └── generate-welcome-video.js       # Sora-2 video generation
├── docs/
│   └── WELCOME_VIDEO.md                # Video generation guide
└── shared/
    └── contracts.ts                     # Shared types between frontend/backend
```

## New Components & Features (Latest Update)

### 🎨 Reusable UI Components

All new components follow the design philosophy with emerald green accents and stone/cream backgrounds:

- **FAB (Floating Action Button)**: Speed dial menu with smooth animations
  - Usage: `<FAB onAddDonation={...} onCalculateZakat={...} onAskAssistant={...} />`
  - Features: Haptic feedback, rotating icon, color-coded actions

- **Card**: Flexible card component with optional gradient
  - Usage: `<Card gradient gradientColors={['#059669', '#10B981']}>...</Card>`
  - Supports both solid white and gradient backgrounds

- **Section**: Consistent section headers with icons
  - Usage: `<Section title="Your Assets" icon={Calculator} action={{ label: "Add", onPress: ... }}>...</Section>`

- **Empty**: Beautiful empty states with CTAs
  - Usage: `<Empty icon={Heart} title="No donations yet" description="..." actionLabel="Add Donation" onAction={...} />`

- **ProgressBar**: Animated progress with labels
  - Usage: `<ProgressBar progress={75} target={1000} current={750} />`

### 📝 Form Components

- **AssetForm**: Full-featured asset creation with validation
  - 7 asset types with visual chips
  - Quantity and unit price inputs
  - Zakatable toggle with explanation
  - Real-time total value calculation

- **GoalForm**: Goal creation with period selection
  - Annual, Monthly, and One-time periods
  - Automatic date calculation
  - Prefill support for Zakat calculator integration
  - Info boxes explaining each period type

- **DebtForm**: Immediate debt tracking (NEW)
  - 6 debt categories (Credit Card, Loan, Rent, Bills, Medical, Other)
  - Amount input with current debt display
  - Due date and notes fields
  - Visual preview of new total debts
  - Educational info about what debts to include
  - Red accent colors for clarity

### 🎁 Feature Enhancement Components

- **HadithBanner**: Rotating Islamic wisdom
  - 6 authentic hadiths about charity
  - Auto-rotates every 10 seconds
  - Beautiful emerald-green gradient background
  - Includes source citations (Bukhari, Muslim, Tirmidhi)

- **Accordion**: Collapsible info sections
  - Smooth LayoutAnimation transitions
  - Haptic feedback on toggle
  - Perfect for "How it works" sections
  - Rotating chevron icon

- **ZakatBreakdownChart**: Visual asset distribution (NEW)
  - Ring/donut chart using react-native-svg
  - Color-coded asset types with legend
  - Percentage and dollar value display
  - Automatic grouping by asset type
  - Shows only zakatable assets
  - Total value displayed in center

### 🎯 Enhanced User Experience

- **Tab Navigation**: Active tabs now show filled icons, bold labels, and increased height
- **Next Zakat Countdown**: Green pill showing days until Zakat due date on Dashboard
- **FAB Integration**: Available on Dashboard, Donations, and Zakat screens for quick actions
- **Conditional Assistant**: AI Chatbot now toggles via FAB instead of always visible
- **Collapsible Info**: "How Zakat is Calculated" now uses accordion (saves space)
- **Improved Typography**: Better hierarchy with semibold labels and clear spacing
- **Hadith Motivation**: Beautiful rotating authentic hadiths on Dashboard for spiritual inspiration
  - **Enhanced Design** - Rounded borders (20px), gradient background (emerald tones), elegant shadows
  - **Fade Animation** - Smooth 300ms fade transitions between hadiths every 10 seconds
  - **Visual Elements** - White elevated icon container, decorative sparkle accent, source badge
  - **Progress Indicators** - 6 dot indicators showing current hadith in rotation
  - **Larger Text** - Increased font size for better readability
  - **Better Spacing** - More padding and breathing room for elegant appearance

**Zakat Calculator Enhancements:**
- **NEW: Asset Breakdown Visualization**: Ring chart showing zakatable asset distribution, now displayed above the asset list for immediate visualization (visible as soon as you add assets)
- **NEW: Debt Management**: "+ Add Debt" button with dedicated form for liabilities
- **NEW: Save Calculation as Goal**: One-tap creation of annual Zakat goal from results
- **NEW: Currency Converter UI**: Toggle switch (implementation coming in future update)
- **NEW: AI Helper Integration**: Prominent "Need Help?" button launches Zakat Assistant
- **NEW: Record Payment Modal**: Inline modal popup for recording Zakat payments directly after calculation, pre-filled with remaining amount and calculation details

**Donations Screen Enhancements:**
- **NEW: Sectioned Layout**: Zakat and Sadaqah donations grouped separately when viewing "All"
- **NEW: Color-Coded Backgrounds**: Emerald-tinted sections for Zakat, amber-tinted for Sadaqah
- **NEW: Section Headers**: Icon badges and divider lines for clear visual separation
- **NEW: Enhanced Empty State**: Large HandHeart icon, descriptive text, and prominent CTA button
- **NEW: Responsive Design**: Smaller emoji icons (xl instead of 2xl) prevent text overlap on small screens
- **NEW: Better Visual Hierarchy**: Improved spacing, proper flex layouts, and consistent padding

**Scrolling & UX Improvements:**
- **NEW: Smooth Scrolling**: All screens now have proper `contentContainerStyle` with bottom padding
- **NEW: Full Content Access**: Bottom content is now fully reachable on all screens
- **NEW: FAB Clearance**: 100px bottom padding accounts for Floating Action Button
- **NEW: Safe Area Handling**: Proper inset handling for devices with notches/home indicators
- **Fixed**: HomeScreen, DonationsScreen, ZakatScreen, and AddDonationModalScreen scrolling issues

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
- [⏳] Multi-currency support (UI in place, conversion logic pending)
- [⏳] Family/household tracking (database ready, UI coming soon)
- [✅] Export reports (CSV implemented, PDF coming soon)
- [✅] Zakat reminder toggles (Hijri/Gregorian calendar selection)
- [✅] Privacy mode for donation amounts
- [ ] Push notifications for reminders
- [ ] Social features (anonymous leaderboards)
- [ ] Integration with banking APIs
- [ ] Edit donation functionality
- [ ] Edit asset functionality
- [ ] Persistent debt tracking (currently session-based)

## Production Deployment

### Backend Deployment to Railway

For TestFlight and App Store releases, you'll need to deploy the backend to a production server. Railway is the recommended option:

**Quick Start:**
```bash
cd backend
./deploy.sh
```

**Manual Deployment:**
1. Create a GitHub repository for the backend
2. Push the backend code to GitHub
3. Deploy to Railway (https://railway.app/new)
4. Configure environment variables
5. Add a volume for SQLite database persistence
6. Update `EXPO_PUBLIC_VIBECODE_BACKEND_URL` in Vibecode ENV tab

For detailed instructions, see: **[backend/DEPLOYMENT.md](backend/DEPLOYMENT.md)**

### Environment Variables for Production

The app requires these environment variables to be set in Vibecode's ENV tab:

- `EXPO_PUBLIC_VIBECODE_BACKEND_URL` - Your Railway backend URL (e.g., https://zakatify-backend.up.railway.app)
- API keys for AI features (OpenAI, Anthropic, etc.)

### Why Deployment is Needed

The development backend uses a sandbox URL (`preview-*.share.sandbox.dev`) that only works within Vibecode's development environment. TestFlight builds need a publicly accessible backend URL.

## Support

For questions or issues, please reach out through the Vibecode app.

## Recent Changes

### Production Deployment Setup (Latest)
- **Railway Deployment Guide**: Complete step-by-step guide for deploying backend to production
- **Dockerfile Configuration**: Production-ready Docker setup with Bun runtime
- **Database Persistence**: SQLite volume configuration for Railway
- **Automated Migrations**: Startup script runs database migrations automatically
- **Environment Variables**: Production environment configuration documented
- **Deployment Script**: Quick-start script (`deploy.sh`) for easy deployment
- **TestFlight Ready**: Backend can now be deployed for App Store/TestFlight releases

### Authentication & Error Handling
- **Enhanced Auth Client Logging**: Added detailed logging to track authentication requests and errors
- **Better Error Messages**: Improved error handling with specific messages for connection issues
- **Fixed Lint Configuration**: Resolved ESLint issues with generated Prisma files and zod imports
- Backend authentication is fully functional and tested
- Frontend can successfully connect to backend endpoints

---

**Built with ❤️ for the Muslim community**
