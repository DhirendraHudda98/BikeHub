# 🚀 Deploy BikeHub Backend to Heroku - Complete Guide

## Prerequisites
✅ GitHub account (BikeHub repository)
✅ MongoDB Atlas setup (or create one - FREE)
✅ Heroku account (create if you don't have one)
✅ Heroku CLI installed

---

## Step 1: Install Heroku CLI

### Windows
1. Download from: https://devcenter.heroku.com/articles/heroku-cli
2. Run the installer
3. Verify installation:
```bash
heroku --version
```

### macOS
```bash
brew tap heroku/brew && brew install heroku
```

### Linux
```bash
curl https://cli-assets.heroku.com/install.sh | sh
```

---

## Step 2: Login to Heroku

```bash
heroku login
```

This will:
- Open browser login page
- Authenticate your Heroku account
- Return to terminal (logged in)

---

## Step 3: Create MongoDB Database (FREE)

### 3.1 Create MongoDB Atlas Account
Go to: https://www.mongodb.com/cloud/atlas

### 3.2 Create Free Cluster
1. Click "Create" → "Build a Cluster"
2. Select "M0 Free" tier (completely FREE)
3. Select your region (closest to users)
4. Click "Create Cluster"
5. Wait 3-5 minutes for cluster to initialize

### 3.3 Create Database User
1. Go to "Database Access"
2. Click "Add New Database User"
3. Username: `bikehub_user`
4. Password: Auto-generate a strong one
   - ⚠️ **SAVE THIS PASSWORD** - you'll need it!
5. Click "Add User"

### 3.4 Whitelist IP Address
1. Go to "Network Access"
2. Click "Add IP Address"
3. Select "Allow Access from Anywhere"
   - ✅ This allows Heroku to connect
4. Click "Confirm"

### 3.5 Get Connection String
1. Go to "Databases" → Your Cluster
2. Click "Connect"
3. Select "Connect your application"
4. Choose "Node.js" driver
5. **Copy the connection string**
6. Replace: `<password>` with your MongoDB password

**Example:**
```
mongodb+srv://bikehub_user:YourPasswordHere123@cluster.mongodb.net/bikehub?retryWrites=true&w=majority
```

---

## Step 4: Create Heroku App

### 4.1 Create App
```bash
heroku create bikehub-api
```

Replace `bikehub-api` with your unique app name (must be globally unique)

**Output:**
```
Creating ⬢ bikehub-api... done
https://bikehub-api.herokuapp.com/ | https://git.heroku.com/bikehub-api.git
```

**Save your Heroku URL:** `https://bikehub-api.herokuapp.com`

### 4.2 Verify App Created
```bash
heroku apps
```

Should list your `bikehub-api` app

---

## Step 5: Set Environment Variables

Add all required environment variables to Heroku:

### 5.1 MongoDB URI
```bash
heroku config:set MONGODB_URI='mongodb+srv://bikehub_user:YOUR_PASSWORD@cluster.mongodb.net/bikehub?retryWrites=true&w=majority'
```

⚠️ Replace `YOUR_PASSWORD` with your MongoDB password

### 5.2 JWT Secret
```bash
heroku config:set JWT_SECRET='your_super_secure_minimum_32_character_secret_key_here_12345678'
```

💡 Use long random string for security

### 5.3 Node Environment
```bash
heroku config:set NODE_ENV='production'
```

### 5.4 Client URL (Frontend)
```bash
heroku config:set CLIENT_URL='https://your-vercel-frontend.vercel.app'
```

⚠️ Replace with your actual Vercel frontend URL
(You can update this later after Vercel deployment)

### 5.5 Port
```bash
heroku config:set PORT='5000'
```

### 5.6 Verify Variables Set
```bash
heroku config
```

Should display all 5 environment variables:
- ✅ MONGODB_URI
- ✅ JWT_SECRET
- ✅ NODE_ENV = production
- ✅ CLIENT_URL
- ✅ PORT = 5000

---

## Step 6: Deploy to Heroku

### 6.1 Navigate to Project
```bash
cd "d:\download\download from last\BikeHub\server"
```

### 6.2 Add Heroku Remote
```bash
heroku git:remote -a bikehub-api
```

⚠️ Replace `bikehub-api` with your app name

### 6.3 Deploy
```bash
git push heroku main
```

This will:
- Push code to Heroku
- Install dependencies
- Build the app
- Start the server
- Show you the URL

**Wait for deployment to complete** (~2-3 minutes)

### 6.4 View Deployment Logs
```bash
heroku logs --tail
```

Look for: **"Server running on port 5000"** or similar success message

### 6.5 Stop Watching Logs
Press: `Ctrl+C`

---

## Step 7: Test Backend Deployment

### 7.1 Test in Browser
Open: `https://bikehub-api.herokuapp.com/api/bikes`

**Expected Response:**
```json
{
  "success": true,
  "data": [
    { "name": "Honda CB350", "price": 425000, ... },
    { "name": "Yamaha MT-15", "price": 160000, ... },
    ...
  ]
}
```

### 7.2 Test API Endpoints
```bash
# Get all bikes
curl https://bikehub-api.herokuapp.com/api/bikes

# Get single bike
curl https://bikehub-api.herokuapp.com/api/bikes/1

# Test signup
curl -X POST https://bikehub-api.herokuapp.com/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@example.com",
    "password":"TestPass123!",
    "fullName":"Test User"
  }'
```

### 7.3 Verify Database
1. Go to MongoDB Atlas Dashboard
2. Click "Collections"
3. Check "users" collection
4. Your test user should appear! ✅

---

## Step 8: Update Frontend with Backend URL

### 8.1 Update Vercel Environment Variables
1. Go to: https://vercel.com/dashboard
2. Select your **BikeHub** frontend project
3. Go to **Settings** → **Environment Variables**
4. Find: `VITE_API_URL`
5. Update to: `https://bikehub-api.herokuapp.com/api`
   - Replace `bikehub-api` with your Heroku app name
6. Click **Save**
7. Redeploy (Vercel auto-redeploys with env changes)

Now your frontend will connect to your live Heroku backend! ✅

---

## 🎯 Your Backend URLs

### After Heroku Deployment:
```
Production URL: https://bikehub-api.herokuapp.com
API Base URL:   https://bikehub-api.herokuapp.com/api
```

⚠️ Replace `bikehub-api` with YOUR actual Heroku app name

### Example Endpoints:
```
GET  https://bikehub-api.herokuapp.com/api/bikes
GET  https://bikehub-api.herokuapp.com/api/bikes/:id
POST https://bikehub-api.herokuapp.com/api/auth/signup
POST https://bikehub-api.herokuapp.com/api/auth/login
GET  https://bikehub-api.herokuapp.com/api/cart
POST https://bikehub-api.herokuapp.com/api/orders
```

---

## 🔄 Update Code & Redeploy

### Every Time You Update Backend Code:
```bash
cd "d:\download\download from last\BikeHub\server"
git add .
git commit -m "Update: your changes here"
git push heroku main
```

Heroku auto-redeploys on every push!

---

## 📊 Monitor Your App

### View Live Logs
```bash
heroku logs --tail
```

### View Dynos (Processes)
```bash
heroku ps
```

### View Config Variables
```bash
heroku config
```

### View Deployment History
```bash
heroku releases
```

### Restart App
```bash
heroku restart
```

---

## 🆘 Troubleshooting

### Issue: "Build Failed"
**Solution:**
1. Check Heroku logs: `heroku logs --tail`
2. Verify all files pushed correctly: `git push heroku main`
3. Check `package.json` has all dependencies
4. Retry: `git push heroku main`

### Issue: "MongoDB Connection Failed"
**Solutions:**
1. Verify connection string is correct
2. Check IP whitelist in MongoDB Atlas (should allow anywhere)
3. Verify password in connection string
4. Test MongoDB connection locally first
5. Update variable: `heroku config:set MONGODB_URI='...'`

### Issue: "CORS Error" from Frontend
**Solution:**
1. Update `CLIENT_URL`: `heroku config:set CLIENT_URL='https://your-vercel-url.vercel.app'`
2. Redeploy: `git push heroku main`
3. Verify Vercel URL is exactly correct

### Issue: "Cannot Connect from Frontend"
**Solutions:**
1. Verify frontend `VITE_API_URL` matches Heroku URL
2. Ensure `/api` is included in URL
3. Check both apps are deployed (not localhost)
4. Test endpoint directly in browser first

### Issue: Deployment Hangs
**Solution:**
1. Check logs: `heroku logs --tail`
2. May need to scale: `heroku ps:scale web=1`
3. Check available hours (free tier has limitations)

---

## 💡 Heroku Free Tier Notes

✅ **FREE includes:**
- One app deployment
- 512 MB RAM
- Automatic sleeping after 30 min inactivity
- Cold starts (slight delay after sleep)

⏸️ **If you get "Free dyno hours exhausted":**
- Add credit card to Heroku account
- Or wait until next month (free tier resets monthly)

---

## 🔐 Security Checklist

- [ ] JWT_SECRET is 32+ characters
- [ ] MongoDB password is strong
- [ ] Credentials NOT in code
- [ ] Environment variables set in Heroku
- [ ] HTTPS enabled (automatic on Heroku)
- [ ] CORS configured correctly
- [ ] IP whitelist set in MongoDB
- [ ] NODE_ENV = production

---

## 📋 Complete Deployment Checklist

- [ ] Heroku CLI installed and verified
- [ ] Heroku account created and logged in
- [ ] MongoDB Atlas cluster created (FREE)
- [ ] Database user created with password saved
- [ ] Connection string obtained
- [ ] IP whitelist configured
- [ ] Heroku app created
- [ ] All 5 environment variables set:
  - [ ] MONGODB_URI
  - [ ] JWT_SECRET
  - [ ] NODE_ENV = production
  - [ ] CLIENT_URL
  - [ ] PORT = 5000
- [ ] Code deployed: `git push heroku main`
- [ ] Deployment successful (no errors)
- [ ] Backend URL obtained
- [ ] API endpoint returns bikes data
- [ ] Test user signup worked
- [ ] User appears in MongoDB
- [ ] Frontend updated with backend URL
- [ ] Frontend redeploy complete
- [ ] Frontend can call backend API

---

## ✅ Success!

Your backend is now LIVE on Heroku! 🎉

### Your Production URLs:
```
🌐 Frontend:  https://your-vercel-app.vercel.app
🔗 Backend:   https://bikehub-api.herokuapp.com
📊 Database:  MongoDB Atlas (MongoDB.com)
```

---

## 🚀 Next Steps

1. ✅ Backend deployed to Heroku
2. ⏳ Ensure frontend deployed to Vercel
3. ⏳ Test end-to-end user flow
4. ⏳ Add payment gateway (Stripe)
5. ⏳ Setup error monitoring (Sentry)
6. ⏳ Add analytics (Google Analytics)

---

## 📚 Useful Commands Reference

```bash
# Authentication
heroku login
heroku logout

# App Management
heroku create app-name
heroku apps                    # List all apps
heroku apps:destroy app-name   # Delete app

# Environment
heroku config                  # View all variables
heroku config:set KEY=value    # Add variable
heroku config:unset KEY        # Remove variable

# Deployment
git push heroku main           # Deploy
heroku releases               # View deployment history
heroku rollback               # Revert to previous version

# Monitoring
heroku logs --tail            # View live logs
heroku ps                     # View running processes
heroku ps:scale web=1         # Scale dynos
heroku restart                # Restart app

# Database
heroku addons:create cleardb:ignite  # Add MySQL addon
heroku addons:list                   # View addons
```

---

**Happy Deploying!** 🏍️

Your BikeHub backend is production-ready and LIVE! 🌟
