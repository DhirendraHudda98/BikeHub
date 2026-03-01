# BikeHub - React Frontend

A modern, responsive React + Vite frontend for the BikeHub bike showroom e-commerce platform with dark/light theme support.

## Features

- **React 18** with functional components and hooks
- **Vite** for ultra-fast development and optimized builds
- **React Router v6** for client-side routing
- **Dark/Light Theme Toggle** with system preference detection
- **Context API** for global state management (Auth, Cart, Theme)
- **Responsive Design** with mobile-first approach
- **Modern CSS** with CSS variables and animations
- **Glassmorphism Effects** for premium UI
- **Loading Skeletons** for better UX
- **SEO Optimized** meta tags

## Project Structure

```
frontend/
├── src/
│   ├── pages/           # All page components
│   ├── components/      # Reusable components (Header, Footer)
│   ├── context/         # Global state management
│   │   ├── ThemeContext.jsx
│   │   ├── AuthContext.jsx
│   │   └── CartContext.jsx
│   ├── App.jsx          # Main app component with routing
│   ├── main.jsx         # Entry point
│   └── index.css        # Global styles with theme variables
├── index.html
├── vite.config.js
├── package.json
└── .env.example
```

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env.local`:**
   ```bash
   cp .env.example .env.local
   ```

3. **Configure environment variables:**
   ```
   VITE_API_URL=http://localhost:5000/api
   VITE_APP_NAME=BikeHub
   ```

## Development

Start the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173` with Hot Module Replacement (HMR).

## Build

Create an optimized production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Theme System

The app includes a sophisticated dark/light theme system:

### CSS Variables

Global CSS variables are defined in `src/index.css`:

```css
:root {
  --bg-primary: #ffffff;
  --text-primary: #111827;
  --brand-primary: #ff5722;
  /* ... more variables */
}

[data-theme="dark"] {
  --bg-primary: #0f172a;
  --text-primary: #f1f5f9;
  /* ... dark mode variables */
}
```

### Using Theme in Components

```jsx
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

## State Management

### Theme Context

```jsx
import { useTheme } from './context/ThemeContext'

const { theme, toggleTheme } = useTheme()
```

### Auth Context

```jsx
import { useAuth } from './context/AuthContext'

const { user, token, login, signup, logout, loading, error } = useAuth()
```

### Cart Context

```jsx
import { useCart } from './context/CartContext'

const { items, addToCart, removeFromCart, updateQuantity, clearCart, total } = useCart()
```

## Styling

### CSS Architecture

- **Global Styles**: `src/index.css` - Theme variables, animations, utility classes
- **Component Styles**: Each component has its own CSS file (e.g., `Header.css`)
- **CSS Variables**: Used throughout for consistent theming and spacing

### Utility Classes

```css
.btn              /* Base button styles */
.btn-primary      /* Primary button */
.btn-secondary    /* Secondary button */
.btn-sm           /* Small button */
.card             /* Card container */
.container        /* Max-width container */
.glass            /* Glassmorphism effect */
.skeleton         /* Loading skeleton */
.fade-in          /* Fade in animation */
.slide-up         /* Slide up animation */
```

## API Integration

The app communicates with the Express backend via axios through the `lib/api.js` utility:

```jsx
import api from '../lib/api'

// Example: Fetch bikes
const response = await api.get('/bikes')
```

Base URL is set from `VITE_API_URL` environment variable.

## Pages

- **Home** (`/`) - Landing page with featured bikes
- **Bikes** (`/bikes`) - Browse and filter bikes
- **Bike Detail** (`/bikes/:id`) - Individual bike details
- **Cart** (`/cart`) - Shopping cart management
- **Checkout** (`/checkout`) - Order checkout process
- **Orders** (`/orders`) - Order history
- **Profile** (`/profile`) - User account settings
- **Login** (`/login`) - Authentication
- **Signup** (`/signup`) - User registration
- **Admin** (`/admin`) - Admin dashboard
- **Wishlist** (`/wishlist`) - Saved favorites
- **Search** (`/search`) - Search functionality
- **About** (`/about`) - About page
- **Contact** (`/contact`) - Contact form

## Performance Optimizations

- **Code Splitting**: Routes are lazy loaded
- **Image Optimization**: Responsive images with proper sizing
- **Caching**: Browser caching with service workers
- **Minification**: Vite automatically minifies build output
- **Tree Shaking**: Unused code is removed during build

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### CORS Errors

Ensure the Express server has CORS enabled and `VITE_API_URL` matches the server URL.

### Theme Not Persisting

Check browser localStorage is enabled. The theme preference is saved to `localStorage`.

### Hot Module Replacement Not Working

Make sure you're using `npm run dev` and the browser allows WebSocket connections.

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

MIT
