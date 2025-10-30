# Welcome Video Generation

This document explains how to generate the welcome video for the Zakat & Sadaqah Tracker app using Sora-2 AI.

## Overview

The welcome video is a professionally produced 12-second cinematic introduction featuring:
- A middle-aged Muslim man in a cozy living room setting
- Clear explanation of the app's core features (Calculate, Track, Give)
- Emerald green branding matching the app's color scheme
- Warm, faith-inspired background music
- Professional camera work and animations

## Quick Start

### Generate the Video

```bash
# Make sure your API key is set
export EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY="your-key-here"

# Run the generation script
node scripts/generate-welcome-video.js
```

The video will be saved to: `assets/videos/welcome.mp4`

### Generation Time

- **Typical duration**: 2-5 minutes
- **Video length**: 12 seconds
- **Resolution**: 1280x720 (landscape)
- **Format**: MP4

## Video Specifications

| Property | Value |
|----------|-------|
| Model | sora-2 |
| Duration | 12 seconds |
| Resolution | 1280x720 (16:9) |
| Format | MP4 |
| Orientation | Landscape |

## Video Content

### Scene Description

**Setting**: Bright, cozy living room with:
- Prayer mat visible in background
- Natural sunlight streaming through window
- Modern, clean aesthetic
- Warm, inviting atmosphere

**Character**:
- Middle-aged Muslim man (~40 years old)
- Smart-casual outfit (light blue shirt, rolled sleeves)
- Light beard
- Calm, trustworthy demeanor

### Script

> "Assalamu Alaikum! Managing your Zakat shouldn't be complicated. That's why we built Zakat & Sadaqah Tracker - your all-in-one tool to calculate, track, and give with confidence."
>
> *[Cut to app screen animations showing Zakat calculator, donation tracking, impact metrics]*
>
> "With just a few taps, you can record every act of giving, set yearly goals, and see your impact grow - all while staying true to your faith."
>
> *[Man smiles, clasping hands]*
>
> "Join thousands simplifying their giving journey. Download Zakat & Sadaqah Tracker today - and make every dollar count for the Hereafter."

### Visual Style

- **Colors**: Emerald green (#059669) and white
- **Typography**: On-screen text highlights for "calculate", "track", "impact"
- **Logo**: App branding animation at end
- **Tagline**: "Zakat & Sadaqah Tracker - Track Your Giving Journey"
- **CTA**: Glowing "Download Now" button animation

### Camera Direction

- Smooth, cinematic lighting
- Shallow depth of field for warmth
- Gentle panning and zoom-in during speaking
- Smooth transitions to floating UI screens
- Professional closing on logo and CTA

## Using the Video

The video is automatically integrated into the HomeScreen for first-time users:

```typescript
import { WelcomeVideo } from "@/components/WelcomeVideo";

// In your component:
<WelcomeVideo
  videoUri={require("../../assets/videos/welcome.mp4")}
  autoPlay={isFirstTimeUser}
/>
```

## Troubleshooting

### API Key Not Found
```
ERROR: EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY environment variable not set
```
**Solution**: Set your OpenAI API key in the environment before running the script.

### Video Generation Failed
```
Video generation failed with status: failed
```
**Solution**: Check the error message for details. Common issues:
- Prompt too long or contains forbidden content
- API rate limits exceeded
- Temporary service outage

### Download Failed
```
Video download failed: HTTP 404
```
**Solution**: The video ID may have expired. Re-run the generation script.

## Customization

To modify the video prompt, edit `scripts/generate-welcome-video.js` and update the `PROMPT` constant.

### Prompt Structure

```javascript
const PROMPT = `
Scene and Character Details:
- [Describe setting and character]

Script to visualize:
- [Write the narration]

Visual Style:
- [Define branding and colors]

Camera Direction:
- [Specify camera work]
`;
```

## API Reference

### Sora-2 Video Generation

**Endpoint**: `POST https://api.openai.com/v1/videos`

**Parameters**:
- `model`: "sora-2"
- `prompt`: Detailed scene description
- `size`: "1280x720" | "720x1280" | "1024x1792" | "1792x1024"
- `seconds`: 4 | 8 | 12

**Response**:
```json
{
  "id": "video_abc123",
  "status": "queued" | "in_progress" | "completed" | "failed",
  "progress": 0-100,
  "model": "sora-2",
  "seconds": "12",
  "size": "1280x720"
}
```

### Status Polling

**Endpoint**: `GET https://api.openai.com/v1/videos/{id}`

Poll every 2-3 seconds until `status === "completed"`.

### Download Content

**Endpoint**: `GET https://api.openai.com/v1/videos/{id}/content`

Returns MP4 binary data.

## Best Practices

1. **Generate once**: Video generation uses API credits. Generate once and commit to repo.
2. **Test locally**: Preview the video before deploying to production.
3. **Optimize size**: Consider compressing the video for mobile if file size is large.
4. **Backup**: Keep a backup of generated videos in case you need to regenerate.

## Cost

Each video generation consumes OpenAI API credits. Sora-2 pricing:
- 12 seconds @ 1280x720 ≈ $X per generation (check current pricing)

**Recommendation**: Generate once during development, not on every app load.

---

For more information about Sora-2, visit: https://platform.openai.com/docs/guides/video-generation
