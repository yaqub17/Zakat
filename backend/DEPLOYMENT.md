# 🚀 Railway Deployment Guide for Zakatify Backend

## Prerequisites
- GitHub account
- Railway account (sign up at https://railway.app)

## Step 1: Push Backend to GitHub

1. **Create a new GitHub repository** for your backend:
   - Go to https://github.com/new
   - Name it something like `zakatify-backend`
   - Keep it **private** (contains sensitive code)
   - Do NOT initialize with README (we have existing code)

2. **Push the backend code**:
   ```bash
   cd /home/user/workspace/backend
   git init
   git add .
   git commit -m "Initial backend deployment"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/zakatify-backend.git
   git push -u origin main
   ```

## Step 2: Deploy to Railway

1. **Go to Railway Dashboard**:
   - Visit https://railway.app/new
   - Click "Deploy from GitHub repo"

2. **Connect GitHub**:
   - Authorize Railway to access your GitHub account
   - Select the `zakatify-backend` repository

3. **Configure Environment Variables**:
   Click "Variables" tab and add these:

   ```
   BETTER_AUTH_SECRET=vVluXQeh2SX7OuvZr3soq6afdjhiz7l4
   DATABASE_URL=file:/app/data/prod.db
   NODE_ENV=production
   PORT=3000
   ```

4. **Add Volume for SQLite Database** (IMPORTANT):
   - Click "Settings" tab
   - Scroll to "Volumes"
   - Click "Add Volume"
   - Mount path: `/app/data`
   - This ensures your database persists across deployments

5. **Deploy**:
   - Railway will automatically detect the Dockerfile
   - Click "Deploy" and wait for build to complete (2-3 minutes)

6. **Get Your Production URL**:
   - Once deployed, click "Settings"
   - Scroll to "Networking"
   - Click "Generate Domain"
   - Copy the URL (format: `https://your-app-name.up.railway.app`)

7. **Update BACKEND_URL**:
   - Go back to "Variables" tab
   - Add: `BACKEND_URL=https://your-app-name.up.railway.app`
   - This is needed for Better Auth

## Step 3: Update Frontend Environment Variable

In the Vibecode app:
1. Go to the **ENV tab**
2. Update `EXPO_PUBLIC_VIBECODE_BACKEND_URL` to your Railway URL
3. Example: `https://zakatify-backend.up.railway.app`

## Step 4: Test Your Deployment

1. **Health Check**:
   - Visit: `https://your-app-name.up.railway.app/health`
   - Should return: `{"status":"ok"}`

2. **Test Auth**:
   - Restart your Expo app in Vibecode
   - Try signing in
   - Check the logs to ensure it connects to Railway

## Step 5: Rebuild for TestFlight

Now that your backend is live:
1. Build a new version of your app for TestFlight
2. The app will now connect to the production Railway backend
3. Users can sign in and use all features!

## Troubleshooting

### Build Fails
- Check Railway logs in the "Deployments" tab
- Ensure all environment variables are set
- Verify Dockerfile is in the backend root

### Database Issues
- Make sure volume is mounted at `/app/data`
- Check that DATABASE_URL points to `/app/data/prod.db`
- Run migrations: `bunx prisma migrate deploy`

### Auth Errors
- Verify BACKEND_URL matches your Railway domain
- Check BETTER_AUTH_SECRET is set
- Ensure CORS is enabled in the backend

## Cost
- Railway offers $5 free credit per month
- After that, it's ~$5-10/month for a hobby app
- No credit card required for trial

## Alternative: Quick Deploy Button

Railway also offers one-click deployment. You can add this to your repo's README:

```markdown
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/template/...)
```

## Need Help?

If you run into issues:
- Check Railway logs: Dashboard → Your Project → Deployments → Logs
- Verify environment variables are correct
- Make sure the volume is mounted properly
- Test the backend health endpoint first

---

Once deployed, your TestFlight app will work perfectly! 🎉
