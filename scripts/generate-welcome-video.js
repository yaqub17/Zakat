#!/usr/bin/env node

/**
 * Generate Welcome Video for Zakat & Sadaqah Tracker
 *
 * This script uses the Sora-2 API to generate a professional welcome video.
 *
 * Usage:
 *   node scripts/generate-welcome-video.js
 *
 * Requirements:
 *   - EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY must be set in your environment
 *   - Video will be saved to: assets/videos/welcome.mp4
 */

/* eslint-disable no-undef */
const https = require('https');
const fs = require('fs');
const path = require('path');
const { Buffer } = require('buffer');

const API_KEY = process.env.EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY;

if (!API_KEY) {
  console.error('ERROR: EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY environment variable not set');
  process.exit(1);
}

const PROMPT = `Create a 30-45 second cinematic welcome video for an Islamic fintech mobile app called "Zakat & Sadaqah Tracker" - a modern platform that makes Zakat calculation simple and enables seamless tracking of Sadaqah and donations.

Scene and Character Details:
- The main character is a middle-aged Muslim man (around 40 years old) with a calm, trustworthy demeanor
- He's wearing a smart-casual outfit (light blue shirt, rolled sleeves, no tie) and a light beard
- Setting: a bright, cozy living room with a prayer mat visible in the background, sunlight streaming in through the window
- The tone should be warm, modern, and inspiring, with gentle background music that reflects faith and optimism (light oud or piano)

Script to visualize:
The man smiles and speaks directly to the camera:
"Assalamu Alaikum! Managing your Zakat shouldn't be complicated. That's why we built Zakat & Sadaqah Tracker - your all-in-one tool to calculate, track, and give with confidence."

Cut to app screen animations floating beside him: showing simple forms for Zakat calculation, donation tracking charts, and impact metrics like 'Families Helped'.

"With just a few taps, you can record every act of giving, set yearly goals, and see your impact grow - all while staying true to your faith."

He smiles, clasping his hands.

"Join thousands simplifying their giving journey. Download Zakat & Sadaqah Tracker today - and make every dollar count for the Hereafter."

Visual Style:
- Clean, minimalist branding in emerald green and white (app's colors)
- Include app logo animation at the end with the tagline: "Zakat & Sadaqah Tracker - Track Your Giving Journey"
- Add subtle on-screen text highlights as he mentions "calculate", "track", and "impact"

Camera Direction:
- Smooth, cinematic lighting and shallow depth of field for warmth
- Gentle panning and zoom-in as he speaks
- Transitions to floating UI screens showing app features
- End on the app logo and a glowing "Download Now" button animation`;

async function makeRequest(url, options) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve({ data, headers: res.headers });
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${data}`));
        }
      });
    });
    req.on('error', reject);
    if (options.body) {
      req.write(options.body);
    }
    req.end();
  });
}

async function generateVideo() {
  console.log('🎬 Starting Sora-2 video generation...\n');

  // Create multipart form data
  const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
  const formData = [
    `--${boundary}`,
    'Content-Disposition: form-data; name="model"',
    '',
    'sora-2',
    `--${boundary}`,
    'Content-Disposition: form-data; name="prompt"',
    '',
    PROMPT,
    `--${boundary}`,
    'Content-Disposition: form-data; name="size"',
    '',
    '1280x720',
    `--${boundary}`,
    'Content-Disposition: form-data; name="seconds"',
    '',
    '12',
    `--${boundary}--`
  ].join('\r\n');

  // Create video generation job
  const createResponse = await makeRequest('https://api.openai.com/v1/videos', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
      'Content-Length': Buffer.byteLength(formData)
    },
    body: formData
  });

  const job = JSON.parse(createResponse.data);
  console.log(`✅ Video job created: ${job.id}`);
  console.log(`📊 Status: ${job.status}\n`);

  // Poll for completion
  let pollCount = 0;
  let currentJob = job;

  while (currentJob.status === 'queued' || currentJob.status === 'in_progress') {
    pollCount++;
    const progress = currentJob.progress || 0;
    console.log(`⏳ Polling (${pollCount}) - Status: ${currentJob.status} | Progress: ${progress}%`);

    await new Promise(r => setTimeout(r, 3000));

    const statusResponse = await makeRequest(`https://api.openai.com/v1/videos/${job.id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${API_KEY}`
      }
    });

    currentJob = JSON.parse(statusResponse.data);
  }

  if (currentJob.status !== 'completed') {
    throw new Error(`Video generation failed with status: ${currentJob.status}`);
  }

  console.log('\n🎉 Video generation completed!');
  console.log(`📹 Video ID: ${currentJob.id}`);
  console.log(`⏱️  Duration: ${currentJob.seconds} seconds`);
  console.log(`📐 Size: ${currentJob.size}\n`);

  // Download the video
  console.log('⬇️  Downloading video...');

  const contentResponse = await makeRequest(`https://api.openai.com/v1/videos/${job.id}/content`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${API_KEY}`
    }
  });

  // Save to file
  const scriptDir = path.dirname(require.main.filename || process.cwd());
  const videoDir = path.join(scriptDir, '..', 'assets', 'videos');
  if (!fs.existsSync(videoDir)) {
    fs.mkdirSync(videoDir, { recursive: true });
  }

  const videoPath = path.join(videoDir, 'welcome.mp4');
  fs.writeFileSync(videoPath, contentResponse.data, 'binary');

  console.log(`💾 Video saved to: ${videoPath}`);
  console.log('\n✨ Success! The welcome video is ready to use.\n');

  return {
    videoId: currentJob.id,
    videoPath: videoPath,
    size: currentJob.size,
    duration: currentJob.seconds
  };
}

// Run the script
generateVideo()
  .then(() => {
    console.log('🎊 All done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ ERROR:', error.message);
    process.exit(1);
  });
