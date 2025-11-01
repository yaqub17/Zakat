#!/usr/bin/env bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}🚀 Zakatify Backend - Railway Deployment${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"

# Check if git is initialized
if [ ! -d .git ]; then
    echo -e "${YELLOW}📦 Initializing git repository...${NC}"
    git init
    git add .
    git commit -m "Initial backend deployment for Railway"
    echo -e "${GREEN}✅ Git initialized${NC}\n"
else
    echo -e "${GREEN}✅ Git already initialized${NC}\n"
fi

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${YELLOW}📋 Next Steps:${NC}\n"

echo -e "1. ${GREEN}Create GitHub Repository${NC}"
echo -e "   • Go to: ${BLUE}https://github.com/new${NC}"
echo -e "   • Repository name: ${YELLOW}zakatify-backend${NC}"
echo -e "   • Keep it ${RED}PRIVATE${NC}"
echo -e "   • Do NOT initialize with README\n"

echo -e "2. ${GREEN}Push to GitHub${NC}"
echo -e "   Run these commands (replace YOUR_USERNAME):\n"
echo -e "   ${YELLOW}git remote add origin https://github.com/YOUR_USERNAME/zakatify-backend.git${NC}"
echo -e "   ${YELLOW}git branch -M main${NC}"
echo -e "   ${YELLOW}git push -u origin main${NC}\n"

echo -e "3. ${GREEN}Deploy to Railway${NC}"
echo -e "   • Visit: ${BLUE}https://railway.app/new${NC}"
echo -e "   • Click 'Deploy from GitHub repo'"
echo -e "   • Select your ${YELLOW}zakatify-backend${NC} repository\n"

echo -e "4. ${GREEN}Configure Railway${NC}"
echo -e "   ${YELLOW}Environment Variables:${NC}"
echo -e "   BETTER_AUTH_SECRET=vVluXQeh2SX7OuvZr3soq6afdjhiz7l4"
echo -e "   DATABASE_URL=file:/app/data/prod.db"
echo -e "   NODE_ENV=production"
echo -e "   PORT=3000\n"

echo -e "   ${YELLOW}Add Volume:${NC}"
echo -e "   • Settings → Volumes → Add Volume"
echo -e "   • Mount path: ${YELLOW}/app/data${NC}\n"

echo -e "   ${YELLOW}Generate Domain:${NC}"
echo -e "   • Settings → Networking → Generate Domain"
echo -e "   • Copy your URL (e.g., https://zakatify-backend.up.railway.app)\n"

echo -e "   ${YELLOW}Update BACKEND_URL:${NC}"
echo -e "   • Variables → Add new variable"
echo -e "   • BACKEND_URL=https://your-app-name.up.railway.app\n"

echo -e "5. ${GREEN}Update Vibecode ENV${NC}"
echo -e "   • Open Vibecode app → ENV tab"
echo -e "   • Update: ${YELLOW}EXPO_PUBLIC_VIBECODE_BACKEND_URL${NC}"
echo -e "   • Value: Your Railway URL\n"

echo -e "6. ${GREEN}Test Deployment${NC}"
echo -e "   • Visit: ${BLUE}https://your-app-name.up.railway.app/health${NC}"
echo -e "   • Should return: ${GREEN}{\"status\":\"ok\"}${NC}\n"

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}📚 For detailed guide, see: DEPLOYMENT.md${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"
