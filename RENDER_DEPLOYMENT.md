# 🚀 Deploy BikeHub Backend to Render - Complete Guide

## Prerequisites
✅ GitHub account (BikeHub repository)
✅ MongoDB Atlas setup (or create one - FREE)
✅ Render account (create at render.com)

---

## Step 1: Create MongoDB Database (FREE)

### 1.1 Create MongoDB Atlas Account
Go to: https://www.mongodb.com/cloud/atlas

### 1.2 Create Free Cluster
1. Click "Create" → "Build a Cluster"
2. Select **"M0 Free"** tier (completely FREE)
3. Choose your region (select closest to you)
4. Click "Create Cluster"
5. Wait 3-5 minutes for cluster to initialize

### 1.3 Create Database User
1. Go to **"Database Access"**
2. Click **"Add New Database User"**
3. **Username**: `bikehub_user`
4. **Password**: Auto-generate a strong password
   - ⚠️ **SAVE THIS PASSWORD** - you'll need it!
5. Leave other settings as default
6. Click **"Add User"**

### 1.4 Whitelist IP Address
1. Go to **"Network Access"**
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"**
   - This allows Render to connect to your database
4. Click **"Confirm"**

### 1.5 Get Connection String
1. Go to **"Databases"** → Your Cluster
2. Click **"Connect"**
3. Select **"Connect your application"**
4. Choose **"Node.js"** driver
5. **Copy the connection string**
6. Replace `<password>` with your MongoDB password (the one you saved!)

**Format:**
```
mongodb+srv://bikehub_user:YourPasswordHere@cluster.mongodb.net/bikehub?retryWrites=true&w=majority
```

---

## Step 2: Create Render Account

### 2.1 Sign Up
Go to: https://render.com

Click **"Sign up"**
- Use GitHub to sign up (recommended - faster!)
- Or email

### 2.2 Authorize GitHub
- Click "Connect with GitHub"
- Authorize Render to access your repositories
- Select **BikeHub** repository (authorize it)

---

## Step 3: Create New Web Service on Render

### 3.1 Create Web Service
1. Go to Render Dashboard: https://dashboard.render.com
2. Click **"New +"** button
3. Select **"Web Service"**

### 3.2 Connect Repository
1. Select **"Deploy from a Git repository"**
2. Click **"Connect GitHub"** (if not already connected)
3. Find and select: **BikeHub** repository
4. Click **"Connect"**

### 3.3 Configure Deployment
In the deployment form, fill in:

| Field | Value |
|-------|-------|
| **Name** | `bikehub-api` |
| **Environment** | `Node` |
| **Region** | Your closest region |
| **Branch** | `main` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` or `node server.js` |
| **Root Directory** | `server/` |

---

## Step 4: Add Environment Variables

### 4.1 Go to Environment Variables
In Render deployment form, scroll down to **"Environment Variables"**

### 4.2 Add Each Variable
Click **"Add Environment Variable"** for each:

#### Variable 1: MongoDB URI
```
Key:   MONGODB_URI
Value: mongodb+srv://bikehub_user:YOUR_PASSWORD@cluster.mongodb.net/bikehub?retryWrites=true&w=majority
```
⚠️ Replace `YOUR_PASSWORD` with your MongoDB password

#### Variable 2: JWT Secret
```
Key:   JWT_SECRET
Value: your_super_secure_minimum_32_character_secret_key_here_12345678901234
```
💡 Use a long random string (32+ characters, mixed case, numbers, symbols)

#### Variable 3: Node Environment
```
Key:   NODE_ENV
Value: production
```

#### Variable 4: Client URL
```
Key:   CLIENT_URL
Value: https://your-vercel-frontend.vercel.app
```
⚠️ Replace with your actual Vercel frontend URL
(You can update this after Vercel deployment)

#### Variable 5: Port
```
Key:   PORT
Value: 5000
```

### 4.3 Verify All Variables
You should see all 5 variables before deploying:
- ✅ MONGODB_URI
- ✅ JWT_SECRET
- ✅ NODE_ENV = production
- ✅ CLIENT_URL
- ✅ PORT = 5000

---

## Step 5: Deploy

### 5.1 Select Plan
- **Free Tier**: Includes free deployment (limited, may sleep)
- **Paid Tier**: $7/month (recommended for production)

For now, select the **Free** tier to test

### 5.2 Deploy
Click the **"Deploy"** button at the bottom

### 5.3 Monitor Deployment
Render will:
1. Pull code from GitHub
2. Install dependencies (`npm install`)
3. Build the app
4. Start the server (`npm start`)

**Watch the deployment logs:**
- Look for: `Server running on port 5000` or success message
- Should complete in 2-5 minutes
- Once complete, you'll see a green ✅ checkmark

---

## Step 6: Get Your Backend URL

### 6.1 Find Your URL
Once deployed successfully:
1. Go to Render Dashboard
2. Click your **bikehub-api** service
3. Look for **"Service URL"** at the top
4. It will look like: `https://bikehub-api.onrender.com`

**Save this URL** - you'll need it for your frontend!

### 6.2 Test Backend
Open in browser:
```
https://bikehub-api.onrender.com/api/bikes
```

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

If you see bikes data, your backend is LIVE! ✅

---

## Step 7: Verify Database Connection

### 7.1 Test User Signup
```bash
curl -X POST https://bikehub-api.onrender.com/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@example.com",
    "password":"TestPass123!",
    "fullName":"Test User"
  }'
```

### 7.2 Check MongoDB
1. Go to MongoDB Atlas Dashboard
2. Click **"Collections"**
3. Go to **"users"** collection
4. You should see your test user! ✅

---

## Step 8: Update Frontend with Backend URL

### 8.1 Go to Vercel Dashboard
https://vercel.com/dashboard

### 8.2 Select Frontend Project
Click your **BikeHub** frontend project

### 8.3 Update Environment Variables
1. Go to **Settings** → **Environment Variables**
2. Find: `VITE_API_URL`
3. Update to: `https://bikehub-api.onrender.com/api`
   - Replace `bikehub-api` with your actual Render service name
4. Click **Save**

### 8.4 Redeploy Frontend
Vercel will auto-redeploy with the new environment variable

Now your frontend will connect to your Render backend! ✅

---

## 🎯 Your Production URLs

### After Render Deployment:
```
Frontend:  https://your-project.vercel.app
Backend:   https://bikehub-api.onrender.com
API:       https://bikehub-api.onrender.com/api
Database:  MongoDB Atlas
```

### Example API Endpoints:
```
GET  https://bikehub-api.onrender.com/api/bikes
GET  https://bikehub-api.onrender.com/api/bikes/:id
POST https://bikehub-api.onrender.com/api/auth/signup
POST https://bikehub-api.onrender.com/api/auth/login
GET  https://bikehub-api.onrender.com/api/cart
POST https://bikehub-api.onrender.com/api/orders
```

---

## 🔄 Update Code & Redeploy

### Every Time You Update Backend:
```bash
cd "d:\download\download from last\BikeHub\server"
git add .
git commit -m "Update: describe your changes"
git push origin main
```

**Render will automatically redeploy** when you push to GitHub!

---

## 📊 Monitor Your Backend

### View Logs
1. Go to Render Dashboard
2. Click your **bikehub-api** service
3. Go to **"Logs"** tab
4. View real-time logs

### Metrics
1. Click **"Metrics"** tab
2. View CPU, memory, requests

### Manual Redeploy
1. Go to **"Deploy"** tab
2. Click **"Deploy latest commit"**

---

## 🆘 Troubleshooting

### Issue: Build Failed
**Solutions:**
1. Check build logs in Render dashboard
2. Verify all dependencies in `package.json`
3. Check `start` script in `package.json`:
   ```json
   "scripts": {
     "start": "node server.js",
     "dev": "nodemon server.js"
   }
   ```
4. Retry deployment

### Issue: MongoDB Connection Failed
**Solutions:**
1. Verify connection string is exactly correct
2. Check IP whitelist in MongoDB (should be "allow anywhere")
3. Verify password in connection string
4. Test MongoDB locally first:
   ```bash
   mongosh "mongodb+srv://bikehub_user:PASSWORD@cluster.mongodb.net/bikehub"
   ```
5. Update variable and redeploy:
   - Render Dashboard → Service → Environment
   - Update `MONGODB_URI`
   - Redeploy

### Issue: CORS Error from Frontend
**Solution:**
1. Update `CLIENT_URL` in Render environment variables
2. Must match your Vercel domain exactly
3. Redeploy backend

### Issue: Cannot Connect from Frontend
**Solutions:**
1. Verify `VITE_API_URL` in Vercel matches Render URL
2. Ensure `/api` is included
3. Check both are deployed (not localhost)
4. Test endpoint directly in browser first

### Issue: Backend Spins Down (Free Tier)
**Note:** Free tier on Render spins down after 15 minutes of inactivity
- **Solution 1:** Use paid tier ($7/month) - keeps service running
- **Solution 2:** Add uptime monitoring (pings backend periodically)

### Issue: Cannot Deploy
**Solutions:**
1. Check branch is `main`
2. Verify `server/` directory set as root
3. Ensure GitHub integration working
4. Check environment variables don't have invalid characters

---

## 💡 Render Free vs Paid Tier

### Free Tier (Spins down after inactivity)
- ✅ Free hosting
- ✅ Auto-deploy on push
- ✅ Free SSL/HTTPS
- ❌ Spins down after 15 min inactivity (slow first request)
- ❌ Limited to 100 requests/hour initially

### Paid Tier ($7/month)
- ✅ Always running (no spin down)
- ✅ No request limits
- ✅ Better performance
- ✅ Priority support
- ✅ Best for production

**Recommendation:** Use Free to test, upgrade to Paid for production

---

## 🔐 Security Checklist

- [ ] JWT_SECRET is 32+ characters
- [ ] MongoDB password is strong (16+ chars)
- [ ] Credentials NOT in code (only in Render env vars)
- [ ] Environment variables set correctly
- [ ] HTTPS enabled (automatic on Render)
- [ ] CORS configured for your frontend domain
- [ ] IP whitelist set to "allow anywhere" in MongoDB
- [ ] NODE_ENV = production

---

## 📋 Complete Deployment Checklist

- [ ] MongoDB Atlas account created
- [ ] Free cluster created and running
- [ ] Database user created (bikehub_user)
- [ ] Password saved securely
- [ ] IP whitelist configured
- [ ] Connection string obtained
- [ ] Render account created
- [ ] GitHub connected to Render
- [ ] Web service created
- [ ] Root directory set to `server/`
- [ ] All 5 environment variables added:
  - [ ] MONGODB_URI
  - [ ] JWT_SECRET
  - [ ] NODE_ENV = production
  - [ ] CLIENT_URL
  - [ ] PORT = 5000
- [ ] Deployment successful (green checkmark)
- [ ] Backend URL obtained
- [ ] API endpoint returns bikes data
- [ ] Test user signup works
- [ ] User appears in MongoDB
- [ ] Frontend updated with backend URL
- [ ] Frontend redeployed
- [ ] Frontend can call backend API
- [ ] End-to-end testing complete

---

## ✅ Success!

Your backend is now LIVE on Render! 🎉

### Your Production URLs:
```
🌐 Frontend:  https://your-vercel-app.vercel.app
🔗 Backend:   https://bikehub-api.onrender.com
📊 Database:  MongoDB Atlas (Free)
```

---

## 🚀 Next Steps

1. ✅ Backend deployed to Render
2. ⏳ Ensure frontend deployed to Vercel
3. ⏳ Test end-to-end user flow:
   - Browse bikes
   - Add to cart
   - Checkout
   - Check order creation
4. ⏳ Setup monitoring (optional)
5. ⏳ Add payment gateway (Stripe)
6. ⏳ Setup error tracking (Sentry)

---

## 📚 Useful Render Commands

### View Logs
```bash
# In Render dashboard
# Service → Logs → View live logs
```

### Environment Variables
```bash
# In Render dashboard
# Service → Environment → Manage variables
```

### Redeploy
```bash
# In Render dashboard
# Service → Deploy → Deploy latest commit
```

### View Metrics
```bash
# In Render dashboard
# Service → Metrics → View CPU, Memory, Requests
```

---

## 🎓 What We Did

1. ✅ Created FREE MongoDB cluster
2. ✅ Created Render web service
3. ✅ Connected GitHub repository
4. ✅ Set environment variables
5. ✅ Auto-deployed on push
6. ✅ Got production URL
7. ✅ Connected frontend
8. ✅ Tested API endpoints
9. ✅ Verified database connection

**Your BikeHub backend is now production-ready!** 🏍️

---

**Happy Deploying!** 🌟

Need help? Check Render docs: https://render.com/docs
