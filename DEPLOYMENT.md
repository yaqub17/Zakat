# Zakatify - App Store & Play Store Deployment Guide

## Prerequisites

Before deploying, you need:

### For iOS (App Store)
- **Apple Developer Account** ($99/year) — https://developer.apple.com
- **App Store Connect** app created (already done - App ID: `6754778720`)
- **EAS CLI** installed: `npm install -g eas-cli`
- **Expo account** linked: `eas login`

### For Android (Google Play)
- **Google Play Developer Account** ($25 one-time) — https://play.google.com/console
- **Google Play Console** app listing created
- **Service account JSON key** for automated uploads (optional, can do manual)

---

## Step 1: Configure EAS Project

Run this once to link your Expo project:

```bash
cd mobile
eas init
```

This will generate a `projectId` in your `app.json` under `extra.eas.projectId`.

---

## Step 2: Build for iOS

```bash
# Preview build (TestFlight internal testing)
eas build --platform ios --profile preview

# Production build (App Store submission)
eas build --platform ios --profile production
```

EAS will:
- Ask you to log in to your Apple Developer account
- Generate provisioning profiles and certificates automatically
- Build and sign the app in the cloud

---

## Step 3: Build for Android

```bash
# Preview build (internal testing APK)
eas build --platform android --profile preview

# Production build (Play Store AAB)
eas build --platform android --profile production
```

---

## Step 4: Submit to Stores

### iOS — Submit to App Store / TestFlight
```bash
eas submit --platform ios --profile production
```
You'll need your **Apple Team ID** — add it to `eas.json` under `submit.production.ios.appleTeamId`.

### Android — Submit to Google Play
```bash
eas submit --platform android --profile production
```
You'll need a **Google Play service account JSON key file**. Create one in Google Play Console under Settings > API access.

---

## Step 5: App Store Listing (iOS)

In **App Store Connect**, fill in:
- App name: **Zakatify**
- Subtitle: **Zakat & Sadaqah Tracker**
- Category: **Finance** (primary), **Lifestyle** (secondary)
- Description (suggested):

> Zakatify helps Muslims calculate and track their Zakat obligations with precision. Enter your assets — cash, gold, silver, investments, crypto, and more — and Zakatify calculates your Zakat based on the current Nisab threshold with live gold prices.
>
> Features:
> - Smart Zakat Calculator with multiple asset types
> - Automatic Nisab threshold (Gold or Silver benchmark)
> - Track Zakat and Sadaqah donations with receipt photos
> - Set annual Zakat goals and monthly Sadaqah targets
> - AI-powered assistant for Zakat questions
> - Hijri calendar support and reminders
> - Export donation history as CSV
> - Beautiful dashboard with impact statistics

- Privacy Policy URL: *(you need to host one — see below)*
- Keywords: `zakat, sadaqah, islamic finance, charity, donation, calculator, muslim, ramadan`

---

## Step 6: Play Store Listing (Android)

In **Google Play Console**, fill in similar details plus:
- Content rating: Complete the questionnaire (select "Finance")
- Target audience: 18+ (financial app)
- Data safety: Declare email collection, financial data (Zakat amounts)

---

## Privacy Policy

Both stores **require** a privacy policy. You need to host one that covers:
- Data collected: email, name, financial asset data, donation records
- How data is used: Zakat calculation, donation tracking, personalization
- Data storage: SQLite database on secure servers
- Third-party services: OpenAI (AI assistant), Gold price API
- User rights: Data export (CSV), account deletion

You can use a free generator like Termly or PrivacyPolicies.com, then host it on a simple webpage.

---

## Quick Commands Reference

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Initialize project
eas init

# Build iOS for TestFlight
eas build --platform ios --profile preview

# Build iOS for App Store
eas build --platform ios --profile production

# Build Android for Play Store
eas build --platform android --profile production

# Submit iOS
eas submit --platform ios --profile production

# Submit Android
eas submit --platform android --profile production

# Build + Submit in one command
eas build --platform ios --profile production --auto-submit
eas build --platform android --profile production --auto-submit
```

---

## Important Notes

1. **Backend must stay running** — Your app connects to `https://tasseled-bugle.vibecode.run`. Make sure this stays accessible.
2. **Version bumping** — `autoIncrement` is enabled in `eas.json`, so build numbers auto-increment with each build.
3. **ITSAppUsesNonExemptEncryption** — Set to `false` in `app.json` so you skip the export compliance questionnaire on each TestFlight upload.
4. **Update the `owner` field** — Change `"owner": "zakatify"` in `app.json` to your actual Expo username.
5. **Fill in `projectId`** — Run `eas init` to auto-populate this.
6. **Fill in `appleTeamId`** — Find this at https://developer.apple.com/account under Membership.
