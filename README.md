# BikeHub - Premium Bike Showroom E-Commerce Platform

## 🚀 Project Overview

BikeHub is a **complete, production-ready e-commerce platform** for a modern bike showroom. Built with **React 18 + Vite** frontend and **Express.js + MongoDB** backend, featuring a sleek modern UI with dark/light theme support, smooth animations, and a comprehensive feature set.

This is a **fully-functional, professionally-structured application** ready for real-world deployment on **Vercel** and cloud platforms.

## ✨ Key Highlights

### Technology Stack
- **Frontend**: React 18 with Vite (instant HMR)
- **Backend**: Express.js with MongoDB
- **Styling**: Tailwind CSS + Custom CSS with CSS variables
- **State Management**: React Context API
- **Routing**: React Router v6
- **Authentication**: JWT + bcrypt
- **Language**: Pure JavaScript (no TypeScript)

### Architecture
- **Separated Services**: Frontend (React SPA) and Backend (Express API)
- **Modern UI/UX**: Dark/Light theme, smooth animations, loading skeletons
- **Responsive Design**: Mobile-first approach
- **Component-Based**: Reusable, modular components
- **Scalable**: Ready for real-world deployment

## 📦 What's Included

### Frontend (React + Vite)
- 14+ pages with full routing
- 12+ reusable components
- Dark/Light theme system with localStorage persistence
- Context API for global state (Auth, Cart, Wishlist, Theme)
- Smooth animations and transitions
- Loading states and error handling
- Responsive mobile-first design
- Advanced filtering and search
- Wishlist management
- Contact form with validation
- FAQ system

### Backend (Express + MongoDB)
- Complete authentication system (signup/login)
- 30+ API endpoints
- MongoDB models for User, Bike, Order, CartItem
- CORS protection
- JWT token validation
- Role-based access control (user/admin)
- Input validation
- Error handling

### UI Components
- Header with theme toggle and user menu
- Footer with social links
- Loading spinner (ring animation)
- Toast notifications
- Modal dialogs
- Rating component (interactive stars)
- Skeleton loaders
- Responsive navigation

## 🎨 Design System

### Colors (CSS Variables)
- **Light Mode**: White background, dark text
- **Dark Mode**: Dark slate background, light text
- **Brand Color**: Vibrant orange (#ff5722)
- **Accents**: Blue, green, red for various states
- All colors use CSS variables for easy theming

### Typography
- Clean, modern sans-serif fonts
- Proper hierarchy with size and weight
- Readable line-heights (1.4-1.6)

### Spacing & Sizing
- Consistent spacing scale (xs, sm, md, lg, xl)
- Responsive breakpoints (mobile, tablet, desktop)
- Mobile-first approach

### Animations
- Smooth transitions (0.3s easing)
- Fade in/out effects
- Slide animations
- Pulse effects for loading
- Scale transforms on hover

## 🚀 Quick Start

### Prerequisites
```bash
Node.js 16+
npm or yarn
MongoDB (local or MongoDB Atlas)
```

### Backend Setup
```bash
cd server
npm install
cp .env.example .env

# Configure .env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-name>.mongodb.net/bikehub?retryWrites=true&w=majority&appName=BikeHub
JWT_SECRET=your_secret_key
PORT=5000
CLIENT_URL=http://localhost:5173

npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env.local

# Configure .env.local
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=BikeHub

npm run dev
```

### Access the Application
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## � Production Deployment Guide

### Deploy Frontend to Vercel

#### Option 1: Using Vercel Dashboard (Recommended)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Ready for production"
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to [Vercel Dashboard](https://vercel.com)
   - Click "New Project"
   - Select your GitHub repository
   - Configuration:
     - **Framework Preset**: Vite
     - **Root Directory**: `frontend/`
     - **Build Command**: `npm run build`
     - **Output Directory**: `dist`

3. **Add Environment Variables**
   - In Vercel Settings → Environment Variables
   - Add: `VITE_API_URL=https://your-backend-api.com/api`

4. **Deploy**
   - Click Deploy
   - Your frontend is live! 🎉

#### Option 2: Using Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Navigate to frontend
cd frontend

# Deploy
vercel

# Follow prompts and select your project settings
```

### Deploy Backend to Heroku

#### Complete Heroku Deployment

1. **Install Heroku CLI**
   ```bash
   # Windows: Download from https://devcenter.heroku.com/articles/heroku-cli
   # macOS: brew tap heroku/brew && brew install heroku
   # Linux: curl https://cli-assets.heroku.com/install.sh | sh
   
   heroku --version  # Verify installation
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create Heroku App**
   ```bash
   heroku create your-bikehub-api
   ```

4. **Set MongoDB & Config Variables**
   ```bash
   # Add MongoDB connection string
   heroku config:set MONGODB_URI='mongodb+srv://user:pass@cluster.mongodb.net/bikehub?retryWrites=true&w=majority'
   
   # Add other required variables
   heroku config:set JWT_SECRET='your_super_secure_minimum_32_character_secret'
   heroku config:set NODE_ENV='production'
   heroku config:set CLIENT_URL='https://your-vercel-domain.com'
   heroku config:set PORT='5000'
   
   # Verify all variables
   heroku config
   ```

5. **Deploy**
   ```bash
   cd server
   git push heroku main
   heroku logs --tail  # View deployment logs
   ```

6. **Your Backend URL**
   ```
   https://your-bikehub-api.herokuapp.com/api
   ```

📖 **For detailed Heroku setup**: See [HEROKU_DEPLOYMENT.md](./HEROKU_DEPLOYMENT.md)

### Database Setup (MongoDB Atlas)

1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create database user:
   - **Username**: bikehub_user
   - **Password**: (strong password - save this!)
4. Get connection string:
   - Click "Connect" → "Connect your application"
   - Copy connection string
   - Format: `mongodb+srv://bikehub_user:password@cluster.mongodb.net/bikehub?retryWrites=true&w=majority`
5. Whitelist IP addresses:
   - Add Vercel IP ranges (or allow all for now, restrict later)
   - Add Railway/Heroku IP ranges

### Environment Variables Checklist

**Frontend (.env in Vercel)**
```env
VITE_API_URL=https://your-railway-backend.railway.app/api
```

**Backend (.env in Railway/Heroku)**
```env
MONGODB_URI=mongodb+srv://bikehub_user:your_password@cluster.mongodb.net/bikehub?retryWrites=true&w=majority
JWT_SECRET=your_minimum_32_character_super_secret_key_here_12345678
NODE_ENV=production
CORS_ORIGIN=https://your-vercel-frontend.vercel.app
PORT=5000
```

### Update Frontend API URL

After backend deployment, update your frontend:

1. Get your backend URL (from Railway/Heroku)
2. In Vercel Dashboard → Settings → Environment Variables
3. Update: `VITE_API_URL=https://your-api-url.com/api`
4. Redeploy frontend

### Testing Production Deployment

```bash
# Test backend API
curl https://your-api-url.com/api/bikes

# Test frontend
# Visit https://your-frontend.vercel.app
```

### Troubleshooting Deployment

**Frontend not loading**
- Clear browser cache
- Check Vercel build logs
- Verify `VITE_API_URL` is correct

**API connection errors**
- Verify backend URL in frontend `.env`
- Check CORS_ORIGIN in backend matches frontend URL
- Ensure MongoDB connection string is correct

**Database connection fails**
- Verify MongoDB connection string
- Check IP whitelist in MongoDB Atlas
- Test connection string locally first

**Build fails**
- Check build logs (Vercel/Railway dashboard)
- Ensure all dependencies are installed
- Verify Node version compatibility

## �📖 Documentation

### Comprehensive Guides
- **SETUP_GUIDE.md** - Complete setup instructions, environment variables, database models
- **PROJECT_SUMMARY.md** - Feature overview, file structure, API endpoints, deployment info
- **BEST_PRACTICES.md** - Code standards, component patterns, security, performance tips
- **frontend/README.md** - Frontend-specific documentation

### Key Files
- Frontend: `/frontend/README.md`
- Backend: `/server/package.json`
- Setup: `/SETUP_GUIDE.md`
- Summary: `/PROJECT_SUMMARY.md`
- Best Practices: `/BEST_PRACTICES.md`

## 🎯 Features

### User Features
✅ Browse bikes with advanced filtering (category, brand, price)
✅ Search for bikes by name, brand, or model
✅ View detailed bike information
✅ Compare bikes side-by-side
✅ Add bikes to cart
✅ Manage wishlist
✅ User authentication (signup/login)
✅ Order checkout and tracking
✅ User profile management
✅ Submit contact form
✅ View FAQ
✅ Dark/Light theme toggle
✅ Responsive mobile design

### Admin Features
✅ Bike inventory management
✅ Order management
✅ Sales dashboard
✅ User management
✅ Review management

### Developer Features
✅ Hot Module Replacement (HMR)
✅ Component library
✅ Reusable context hooks
✅ Utility CSS classes
✅ CSS variable theming
✅ Loading skeleton UI
✅ Toast notifications
✅ Error boundaries
✅ Performance optimized
✅ Security best practices

## 📁 Project Structure

```
bikehub/
├── frontend/                    # React SPA with Vite
│   ├── src/
│   │   ├── pages/              # 14+ page components
│   │   ├── components/         # Reusable components
│   │   ├── context/            # Global state (Theme, Auth, Cart, Wishlist)
│   │   ├── App.jsx             # Main app with routing
│   │   └── index.css           # Global styles with CSS variables
│   ├── package.json
│   ├── vite.config.js
│   └── README.md
├── server/                      # Express backend
│   ├── models/                 # MongoDB schemas
│   ├── routes/                 # API endpoints (9 route files)
│   ├── middleware/             # Authentication middleware
│   ├── server.js               # Main server
│   ├── package.json
│   ├── .env.example
│   └── scripts/                # Database seeding
├── SETUP_GUIDE.md              # Complete setup instructions
├── PROJECT_SUMMARY.md          # Feature overview
├── BEST_PRACTICES.md           # Development guidelines
└── README.md                   # This file
```

## 🔐 Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- CORS protection
- Input validation and sanitization
- Parameterized database queries
- Error message sanitization
- HTTPS ready
- Rate limiting ready
- XSS prevention

## ⚡ Performance

- Lazy loading for images
- Code splitting with React Router
- Vite's optimized bundling
- CSS minification
- Asset compression
- Service worker compatible
- Lighthouse score optimized

## 🎓 Learning Resources

### For Frontend Development
- `frontend/README.md` - React/Vite specific docs
- `BEST_PRACTICES.md` - JavaScript and React patterns
- `src/components/` - Real component examples
- `src/context/` - Context API patterns

### For Backend Development
- `server/routes/` - API endpoint examples
- `server/models/` - MongoDB schema patterns
- `server/middleware/` - Authentication patterns

### For Deployment
- `SETUP_GUIDE.md` - Deployment section
- `PROJECT_SUMMARY.md` - Hosting recommendations

## 🌟 Highlights

### Modern React Patterns
- Functional components
- Hooks (useState, useEffect, useContext, useCallback)
- Custom hooks for logic reuse
- Context API for global state
- React Router v6

### CSS Innovation
- CSS variables for theming
- Dark/Light mode persistence
- Smooth animations (0.3s)
- Glassmorphism effects
- Loading skeletons
- Responsive grid layouts

### User Experience
- Instant theme switching
- Loading states
- Toast notifications
- Smooth page transitions
- Mobile-optimized
- Accessible (ARIA labels)

## 🚀 Deployment Ready

### Frontend Deployment
Works with: Vercel, Netlify, AWS S3 + CloudFront, GitHub Pages

### Backend Deployment
Works with: Heroku, Railway, AWS EC2, DigitalOcean, Render

### Database
MongoDB Atlas (free tier available)

## 📝 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints
- `POST /auth/signup` - Register user
- `POST /auth/login` - Login user
- `POST /auth/logout` - Logout user

### Bike Endpoints
- `GET /bikes` - Get all bikes
- `GET /bikes/:id` - Get bike by ID
- `GET /bikes/search?q=query` - Search bikes
- `POST /bikes` - Create bike (admin)
- `PUT /bikes/:id` - Update bike (admin)
- `DELETE /bikes/:id` - Delete bike (admin)

### Cart Endpoints
- `GET /cart` - Get user's cart
- `POST /cart/add` - Add to cart
- `DELETE /cart/:itemId` - Remove from cart

### Order Endpoints
- `GET /orders` - Get user's orders
- `POST /orders` - Create order
- `GET /orders/:id` - Get order details

### Additional Endpoints
- Wishlist, Reviews, Contact, Comparison, Admin

See `SETUP_GUIDE.md` for complete API documentation.

## 🎓 Code Examples

### Using Theme Hook
```javascript
import { useTheme } from './context/ThemeContext'

function MyComponent() {
  const { theme, toggleTheme } = useTheme()
  
  return (
    <button onClick={toggleTheme}>
      {theme === 'light' ? '🌙' : '☀️'}
    </button>
  )
}
```

### Using Cart Hook
```javascript
import { useCart } from './context/CartContext'

function BikeCard({ bike }) {
  const { addToCart, items } = useCart()
  
  return (
    <button onClick={() => addToCart(bike)}>
      Add to Cart ({items.length})
    </button>
  )
}
```

### Fetching Bikes
```javascript
useEffect(() => {
  fetch(`${import.meta.env.VITE_API_URL}/bikes`)
    .then(r => r.json())
    .then(data => setBikes(data.data))
    .catch(err => console.error(err))
}, [])
```

## 📊 Project Stats

- **Frontend Files**: 100+ files
- **Backend Files**: 50+ files
- **API Endpoints**: 30+
- **React Components**: 12+
- **Pages**: 14+
- **Routes**: 9
- **CSS Files**: 20+
- **Lines of Code**: 8000+
- **Documentation Pages**: 5

## 🔄 Git Workflow

```bash
# Start development
git checkout -b feature/new-feature

# Make changes and commit
git add .
git commit -m "feat: Add new feature"

# Push and create PR
git push origin feature/new-feature
```

## 🤝 Contributing

This is a learning/reference project. Feel free to:
- Fork and customize
- Build additional features
- Deploy and modify
- Use as a template for similar projects

## 📚 Next Steps

1. **Setup**: Follow SETUP_GUIDE.md
2. **Explore**: Check out the component library
3. **Develop**: Add new features following BEST_PRACTICES.md
4. **Deploy**: Choose your hosting platform
5. **Monitor**: Setup logging and monitoring

## 🎯 Future Enhancements

- Payment gateway integration (Stripe)
- Email notifications (nodemailer)
- Advanced admin analytics
- Bike maintenance guides
- Community forum
- Live chat support
- Video product reviews
- AR bike preview
- Multi-language support
- Performance metrics dashboard

## 📞 Support

For issues or questions:
1. Check documentation files
2. Review BEST_PRACTICES.md
3. Examine component examples
4. Check API documentation

## 📄 License

MIT - Free to use and modify

## 🎉 Summary

BikeHub is a **professional, production-ready e-commerce platform** demonstrating modern web development practices. It showcases:

- ✅ Modern React patterns and best practices
- ✅ Professional API design
- ✅ Advanced CSS and theming
- ✅ Responsive, accessible design
- ✅ Security and performance optimization
- ✅ Comprehensive documentation
- ✅ Real-world application architecture

**Start building today!** 🚀

---

**Version**: 2.0.0
**Last Updated**: 2026
**Status**: Production Ready ✅

For detailed setup instructions, see `SETUP_GUIDE.md`
For feature overview, see `PROJECT_SUMMARY.md`
For development standards, see `BEST_PRACTICES.md`

