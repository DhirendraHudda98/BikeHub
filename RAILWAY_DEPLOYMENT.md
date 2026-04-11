# 🚀 Deploy BikeHub Backend to Railway - Complete Guide

## Prerequisites
✅ GitHub account (already connected to BikeHub repository)
✅ MongoDB Atlas setup (or create one)
✅ Railway account

---

## Step 1: Create Railway Account & Project

### 1.1 Sign Up/Login to Railway
Go to: https://railway.app

### 1.2 Create New Project
- Click "New Project" button
- Select "Deploy from GitHub repo"
- Click "Connect GitHub"
- Authorize Railway to access your repositories
- Select: **BikeHub** repository

### 1.3 Select Branch & Configure
- **Branch**: `main`
- **Root Directory**: `server/`
- **Build Settings**: Leave as default (Railway auto-detects)

---

## Step 2: Get MongoDB Connection String

### If you already have MongoDB Atlas:
1. Go to MongoDB Atlas: https://www.mongodb.com/cloud/atlas
2. Click "Connect" on your cluster
3. Select "Drivers" → "Node.js"
4. Copy the connection string
5. Replace `<password>` with your database user password

**Example:**
```
mongodb+srv://bikehub_user:StrongPassword123@cluster.mongodb.net/bikehub?retryWrites=true&w=majority&appName=BikeHub
```

### If you DON'T have MongoDB yet (Create Free Cluster):
1. Go to: https://www.mongodb.com/cloud/atlas
2. Click "Create" → "Build a Cluster"
3. Select "M0 Free" tier
4. Choose your region (select closest to you)
5. Click "Create Cluster" (wait ~3-5 minutes)
6. Go to "Database Access" → "Add New Database User"
   - Username: `bikehub_user`
   - Password: (Auto-generate a strong one) ⚠️ **SAVE THIS PASSWORD!**
   - Click "Add User"
7. Go to "Network Access" → "Add IP Address"
   - Click "Allow Access from Anywhere"
8. Now get the connection string (see above)

---

## Step 3: Add Environment Variables to Railway

### 3.1 In Railway Dashboard
- Your project should be showing in: https://railway.app/dashboard
- Click on your **BikeHub** project

### 3.2 Add Environment Variables
Click "Add Variable" for each:

#### Variable 1: MongoDB URI
```
Key: MONGODB_URI
Value: mongodb+srv://bikehub_user:YOUR_PASSWORD@cluster.mongodb.net/bikehub?retryWrites=true&w=majority&appName=BikeHub
```
⚠️ **Replace**: `YOUR_PASSWORD` with your MongoDB password

#### Variable 2: JWT Secret
```
Key: JWT_SECRET
Value: your_super_secure_minimum_32_character_secret_key_like_this_12345
```
💡 **Tip**: Use a long random string for security (32+ characters, mixed case, numbers, symbols)

#### Variable 3: Environment Type
```
Key: NODE_ENV
Value: production
```

#### Variable 4: CORS Origin
```
Key: CLIENT_URL
Value: https://your-vercel-frontend-url.vercel.app
```
⚠️ **Replace**: `your-vercel-frontend-url` with your actual Vercel domain
(You'll update this after you deploy frontend to Vercel)

#### Variable 5: Port
```
Key: PORT
Value: 5000
```

### 3.3 Verify All Variables Added
You should see all 5:
- ✅ MONGODB_URI
- ✅ JWT_SECRET
- ✅ NODE_ENV = production
- ✅ CLIENT_URL
- ✅ PORT = 5000

---

## Step 4: Deploy

### 4.1 Trigger Deployment
Railway auto-deploys when you push to GitHub, but you can manually trigger:

In Railway Dashboard:
1. Go to your project
2. Click "Deployments" tab
3. Click "Deploy" button (or just wait - it auto-deploys on GitHub push)

### 4.2 Monitor Deployment
- Watch the deployment logs in real-time
- Should see `npm start` or `npm run dev` running
- Look for: **"Server running on port 5000"** message
- Wait for green checkmark ✅

### 4.3 Get Your Backend URL
Once deployed:
1. In Railway Dashboard → Your Project
2. Click "Networking" or look for domain
3. You'll see a URL like: `https://your-project-name.railway.app`
4. **Copy this URL** - you'll need it for frontend!

---

## Step 5: Update Frontend with Backend URL

### 5.1 Update Vercel Environment Variables

Once you have your Railway backend URL:

1. Go to Vercel Dashboard: https://vercel.com/dashboard
2. Select your **BikeHub-frontend** project
3. Go to Settings → Environment Variables
4. Find: `VITE_API_URL`
5. Update value to: `https://your-railway-url.railway.app/api`
6. Save and Redeploy

---

## Step 6: Test Backend Deployment

### 6.1 Test API in Browser
Open this URL in your browser:
```
https://your-railway-url.railway.app/api/bikes
```

**Expected**: Should return JSON with bikes data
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

### 6.2 Test API with curl
```bash
# Get all bikes
curl https://your-railway-url.railway.app/api/bikes

# Get single bike
curl https://your-railway-url.railway.app/api/bikes/1

# Test health check (if available)
curl https://your-railway-url.railway.app/api/health
```

### 6.3 Test Signup
```bash
curl -X POST https://your-railway-url.railway.app/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@example.com",
    "password":"TestPass123!",
    "fullName":"Test User"
  }'
```

Expected response: User created successfully

### 6.4 Test Database Connection
- Signup a test user (above)
- Go to MongoDB Atlas Dashboard
- Check "Collections" → "users"
- Should see your test user created! ✅

---

## 🎯 Your Backend URLs

### After Deployment:
```
Production URL: https://your-railway-project.railway.app
API Base URL:   https://your-railway-project.railway.app/api
```

### Example API Endpoints:
```
GET  https://your-railway-project.railway.app/api/bikes
GET  https://your-railway-project.railway.app/api/bikes/:id
POST https://your-railway-project.railway.app/api/auth/signup
POST https://your-railway-project.railway.app/api/auth/login
GET  https://your-railway-project.railway.app/api/cart
POST https://your-railway-project.railway.app/api/orders
```

---

## 🔍 Troubleshooting

### Issue: Build Fails
**Solution:**
1. Check Railway build logs for errors
2. Ensure all dependencies in `server/package.json`
3. Check `.gitignore` doesn't exclude needed files
4. Retry deployment

### Issue: Database Connection Error
**Solutions:**
1. Verify MongoDB URI is correct
2. Check IP whitelist in MongoDB Atlas (should allow Railway)
3. Verify `bikehub_user` password is correct
4. Test MongoDB connection string locally first

### Issue: CORS Error in Frontend
**Solution:**
1. Update `CLIENT_URL` environment variable
2. Must match your Vercel frontend URL exactly
3. Redeploy backend after updating

### Issue: Cannot Connect from Frontend
**Solutions:**
1. Verify `VITE_API_URL` in Vercel matches Railway URL
2. Ensure `/api` is included in URL
3. Check CORS is properly configured
4. Verify both are deployed (not localhost)

### Issue: Port Already in Use
**Solution:**
- Railway automatically handles ports
- Change `PORT` variable if needed
- Default: 5000

---

## ⚡ Next Steps

✅ Backend deployed to Railway
⏳ Now deploy Frontend to Vercel (if not done)
⏳ Connect Frontend to Backend
⏳ Test end-to-end flow

---

## 📋 Final Checklist

- [ ] MongoDB Atlas cluster created
- [ ] Database user created with password saved
- [ ] Railway account created
- [ ] Project linked to GitHub
- [ ] `server/` directory set as root
- [ ] All 5 environment variables added:
  - [ ] MONGODB_URI
  - [ ] JWT_SECRET
  - [ ] NODE_ENV = production
  - [ ] CLIENT_URL
  - [ ] PORT = 5000
- [ ] Deployment successful (green checkmark)
- [ ] Backend URL obtained
- [ ] API endpoint returns data
- [ ] Test user can signup
- [ ] User appears in MongoDB
- [ ] Frontend updated with backend URL

---

## 🚀 Your Backend Is Live!

**Backend URL**: `https://your-railway-url.railway.app`

Share this with your frontend, and you're ready to go! 🎉

For next steps, see **DEPLOYMENT_CHECKLIST.md** for complete Vercel frontend deployment guide.

---

**Happy Coding!** 🏍️
