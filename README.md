# Laravel 12 + Vue 3 Starter Kit

A production-ready starter kit combining Laravel 12 backend with Vue 3 frontend, featuring Sanctum SPA authentication, role-based access control, and Bootstrap 5 UI.

## 📋 Table of Contents

- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Authentication System](#authentication-system)
- [Frontend Configuration](#frontend-configuration)
- [Adding New Features](#adding-new-features)
- [Documentation](#documentation)

## 🏗️ Project Structure

```
lara12vue3/
├── backend/              # Laravel 12 API server
│   ├── app/
│   │   ├── Http/Controllers/
│   │   ├── Models/
│   │   └── Middleware/
│   ├── database/
│   │   ├── migrations/
│   │   ├── seeders/
│   │   └── factories/
│   ├── routes/
│   ├── .env.example
│   └── composer.json
├── frontend/            # Vue 3 frontend (Vite)
│   ├── src/
│   │   ├── api/         # Axios configuration
│   │   ├── stores/      # Pinia state management
│   │   ├── router/      # Vue Router & guards
│   │   ├── layouts/     # Layout components
│   │   ├── pages/       # Page components
│   │   └── components/  # Reusable components
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── auth.md              # Comprehensive authentication guide
└── README.md            # This file
```

## 🚀 Quick Start

### Backend Setup

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

The backend runs on `http://localhost:8000`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`

## 🔐 Authentication System

This project uses **Laravel Sanctum** with cookie-based SPA authentication (no tokens in localStorage).

### Key Components

- **Backend**: `backend/app/Http/Controllers/AuthController.php`
- **Frontend Store**: `frontend/src/stores/auth.js`
- **Axios Config**: `frontend/src/api/axios.js`
- **Router Guards**: `frontend/src/router/index.js`

For detailed authentication flow documentation, see **[auth.md](./auth.md)**

## 🎯 Frontend Configuration

### Public Pages Configuration

When adding new public pages to your application, you **must** register them in the Axios interceptor to prevent unintended redirects to login.

**Location**: `frontend/src/api/axios.js`

### Why This Matters

The axios response interceptor handles 401 (Unauthorized) errors globally. When an unauthenticated user tries to fetch their data via `fetchUser()`, the API returns 401, which is normal. The interceptor needs to know which pages are public so it doesn't redirect on these expected 401 errors.

### How to Add New Public Pages

1. **Create your new page** in `frontend/src/pages/` (e.g., `MyPublicPage.vue`)

2. **Add it to the router** in `frontend/src/router/index.js`:
   ```javascript
   {
     path: '/my-page',
     name: 'my-page',
     component: () => import('@/pages/MyPublicPage.vue'),
     // Don't add meta: { requiresAuth: true }
   }
   ```

3. **Register it in axios interceptor** `frontend/src/api/axios.js`:
   ```javascript
   const publicPaths = [
     '/login',
     '/register',
     '/',
     '/about',
     '/contact',
     '/my-page',           // Add your new public page here
   ]
   ```

### Current Public Pages

```javascript
const publicPaths = [
  '/login',      // Login page
  '/register',   // Registration page
  '/',           // Homepage
  '/about',      // About page
  '/contact',    // Contact page
]
```

**Important**: If you forget to add a public page to this array and it makes API requests during initialization, users will experience unexpected redirects.

### Protected Pages

Protected pages are automatically handled by router guards. Add `meta: { requiresAuth: true }` to protected routes in `frontend/src/router/index.js`:

```javascript
{
  path: '/admin',
  component: () => import('@/layouts/AdminLayout.vue'),
  meta: { requiresAuth: true, requiresRole: 'admin' },  // Requires authentication
  children: [...]
}
```

## 📚 Adding New Features

Comprehensive guides for expanding the project:

- **[DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)** - High-level overview and learning paths
- **[IMPLEMENTATION_QUICK_START.md](./IMPLEMENTATION_QUICK_START.md)** - Quick reference with patterns
- **[IMPLEMENTATION_CHECKLIST.md](./IMPLEMENTATION_CHECKLIST.md)** - Step-by-step checklist
- **[category-implementation.md](./category-implementation.md)** - Complete working example (Category CRUD)

### Quick Example: Adding a Public Page

1. Create page: `frontend/src/pages/Pricing.vue`
2. Add route in `frontend/src/router/index.js`
3. Add `/pricing` to `publicPaths` in `frontend/src/api/axios.js`
4. Add navbar link in `frontend/src/components/AppNavbar.vue`

## 📖 Documentation

- **[auth.md](./auth.md)** - Complete authentication flow documentation
- **[DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)** - Developer guide for feature expansion
- **[category-implementation.md](./category-implementation.md)** - Concrete example: implementing Category management

## 🛠️ Tech Stack

- **Backend**: Laravel 12, PHP 8.2, MySQL
- **Frontend**: Vue 3, Vite, Pinia, Vue Router
- **Authentication**: Laravel Sanctum (cookie-based)
- **UI Framework**: Bootstrap 5.3
- **HTTP Client**: Axios
- **Icons**: Font Awesome 6

## 🔄 Development Workflow

### Backend
```bash
cd backend
php artisan serve                    # Start server on :8000
php artisan make:model Model -mcrsfR # Generate model with migration & controller
php artisan migrate                  # Run migrations
```

### Frontend
```bash
cd frontend
npm run dev                           # Start dev server on :5173
npm run build                         # Build for production
npm run preview                       # Preview production build
```

## 🚨 Common Issues

### Homepage redirects to login
- **Cause**: Public pages not registered in axios `publicPaths` array
- **Fix**: Add page path to `frontend/src/api/axios.js` publicPaths list

### 401 errors on public pages
- **Cause**: Page is calling API endpoints without being registered as public
- **Fix**: Either add to publicPaths (if truly public) or add `meta: { requiresAuth: true }` (if protected)

### CSRF token errors
- **Cause**: Frontend not calling `/sanctum/csrf-cookie` before login/register
- **Fix**: Check `frontend/src/stores/auth.js` `getCsrfCookie()` is called before API requests

## 📝 License

This starter kit is open source and available under the MIT license.

## 👥 Support

For issues or questions:
1. Check existing documentation in `auth.md` and developer guides
2. Review the `category-implementation.md` for implementation patterns
3. Check router configuration in `frontend/src/router/index.js`
4. Verify axios configuration in `frontend/src/api/axios.js`
