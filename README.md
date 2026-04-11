# BikeHub - Premium Bike Showroom E-Commerce Platform

## 🚀 Live Deployment

**App is LIVE and ready to use!**

| Component | URL | Status |
|-----------|-----|--------|
| **Frontend** | https://bike-hub-gamma.vercel.app | ✅ Live |
| **Backend API** | https://bikehub-iqnj.onrender.com/api | ✅ Live |
| **Repository** | https://github.com/DhirendraHudda98/BikeHub | ✅ GitHub |

**Try it now:** https://bike-hub-gamma.vercel.app 🎉

---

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

#### Complete Render Deployment

1. **Create MongoDB Atlas (FREE)**
   ```bash
   # Go to: https://www.mongodb.com/cloud/atlas
   # Create free M0 cluster
   # Create user: bikehub_user
   # Whitelist: "Allow Access from Anywhere"
   # Get connection string
   ```

2. **Create Render Account**
   ```bash
   # Go to: https://render.com
   # Sign up with GitHub (recommended)
   # Authorize BikeHub repository access
   ```

3. **Create Web Service**
   - New → Web Service
   - Select BikeHub repository
   - Set root directory: `server/`
   - Build command: `npm install`
   - Start command: `npm start`

4. **Add Environment Variables**
   ```bash
   MONGODB_URI=mongodb+srv://bikehub_user:PASSWORD@cluster.mongodb.net/bikehub?retryWrites=true&w=majority
   JWT_SECRET=your_super_secure_minimum_32_character_secret
   NODE_ENV=production
   CLIENT_URL=https://your-vercel-domain.com
   PORT=5000
   ```

5. **Deploy**
   - Click "Deploy" button
   - Wait for build to complete (~3-5 minutes)
   - Your backend URL: `https://bikehub-api.onrender.com/api`

6. **Monitor Deployment**
   - View logs in Render dashboard
   - Look for success message
   - Green checkmark = deployment complete ✅

📖 **For detailed Render setup**: See [RENDER_DEPLOYMENT.md](./RENDER_DEPLOYMENT.md)



2. In Vercel Dashboard → Settings → Environment Variables
3. Update: `VITE_API_URL=https://your-api-url.com/api`
4. Redeploy frontend

## �📖 Documentation

### Comprehensive Guides
- **SETUP_GUIDE.md** - Complete setup instructions, environment variables, database models
- **PROJECT_SUMMARY.md** - Feature overview, file structure, API endpoints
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



