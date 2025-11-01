# ✅ TestFlight Deployment Checklist

Copy this checklist and check off items as you complete them!

## Phase 1: GitHub Setup
- [ ] Go to https://github.com/new
- [ ] Create repository named `zakatify-backend`
- [ ] Set to PRIVATE
- [ ] Do NOT check "Initialize with README"
- [ ] Click "Create repository"
- [ ] Copy the repository URL

## Phase 2: Push Code
From terminal/command line:
```bash
cd /home/user/workspace/backend
git remote add origin https://github.com/YOUR_USERNAME/zakatify-backend.git
git branch -M main
git push -u origin main
```

- [ ] Run `git remote add origin ...` (with your URL)
- [ ] Run `git branch -M main`
- [ ] Run `git push -u origin main`
- [ ] Verify files appear on GitHub

## Phase 3: Railway Setup
- [ ] Go to https://railway.app
- [ ] Sign up / Log in (can use GitHub)
- [ ] Click "New Project"
- [ ] Select "Deploy from GitHub repo"
- [ ] Authorize Railway to access GitHub
- [ ] Select `zakatify-backend` repository
- [ ] Wait for initial deployment (2-3 min)

## Phase 4: Configure Railway

### Environment Variables
Click "Variables" tab, add these one by one:

- [ ] `BETTER_AUTH_SECRET=vVluXQeh2SX7OuvZr3soq6afdjhiz7l4`
- [ ] `DATABASE_URL=file:/app/data/prod.db`
- [ ] `NODE_ENV=production`
- [ ] `PORT=3000`

### Add Volume (IMPORTANT!)
- [ ] Click "Settings" tab
- [ ] Scroll to "Volumes" section
- [ ] Click "Add Volume"
- [ ] Mount path: `/app/data`
- [ ] Click "Add"

### Generate Domain
- [ ] Still in "Settings" tab
- [ ] Scroll to "Networking" section
- [ ] Click "Generate Domain"
- [ ] Copy the generated URL
- [ ] Save it somewhere (you'll need it next!)

### Update BACKEND_URL
- [ ] Go back to "Variables" tab
- [ ] Add new variable: `BACKEND_URL`
- [ ] Value: Paste your Railway URL
- [ ] Example: `https://zakatify-backend.up.railway.app`

## Phase 5: Update Vibecode
- [ ] Open Vibecode mobile app
- [ ] Tap "ENV" tab
- [ ] Find `EXPO_PUBLIC_VIBECODE_BACKEND_URL`
- [ ] Update value to your Railway URL
- [ ] Save changes

## Phase 6: Test Backend
- [ ] Open browser
- [ ] Visit: `https://your-railway-url.up.railway.app/health`
- [ ] Should see: `{"status":"ok"}`
- [ ] If not, check Railway logs

## Phase 7: Build & Test
- [ ] Build new TestFlight version
- [ ] Upload to App Store Connect
- [ ] Install on device
- [ ] Try signing in
- [ ] Test creating donations
- [ ] Test Zakat calculator
- [ ] Verify everything works!

## Troubleshooting

If health check fails:
- [ ] Check Railway logs (Deployments → View Logs)
- [ ] Verify all environment variables are set
- [ ] Ensure volume is mounted

If app can't connect:
- [ ] Verify ENV variable in Vibecode is correct
- [ ] Check Railway URL includes `https://`
- [ ] Rebuild the app after ENV change

If database issues:
- [ ] Check volume is at `/app/data`
- [ ] Verify DATABASE_URL points to `/app/data/prod.db`
- [ ] Check Railway logs for migration errors

## Resources
- Detailed guide: `/home/user/workspace/backend/DEPLOYMENT.md`
- Summary: `/home/user/workspace/TESTFLIGHT_FIX.md`
- Railway docs: https://docs.railway.app

---

**Estimated time: 15-20 minutes**

Once all boxes are checked, your TestFlight app should work perfectly! 🎉
