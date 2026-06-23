# Complete Authentication Guide: Laravel Sanctum + Vue 3

A comprehensive guide to understanding how authentication works in this Laravel 12 + Vue 3 + Sanctum starter kit.

## Table of Contents

1. [Authentication Overview](#authentication-overview)
2. [How Sanctum Works](#how-sanctum-works)
3. [Frontend Authentication Flow](#frontend-authentication-flow)
4. [Backend Authentication Flow](#backend-authentication-flow)
5. [CSRF Protection](#csrf-protection)
6. [Token & Cookie Management](#token--cookie-management)
7. [Axios Request Flow](#axios-request-flow)
8. [User Authentication State](#user-authentication-state)
9. [Authentication Routes](#authentication-routes)
10. [Middleware & Authorization](#middleware--authorization)
11. [Common Scenarios](#common-scenarios)
12. [Troubleshooting](#troubleshooting)

---

## Authentication Overview

This application uses **Laravel Sanctum** for stateful API authentication (cookie-based). This means:

- No separate access tokens needed
- Uses secure HTTP-only cookies
- CSRF protection built-in
- Works like traditional session authentication but is API-friendly

### Key Components

```
Frontend (Vue 3)          Backend (Laravel)           Database
  ├─ Login Page             ├─ AuthController          └─ Users Table
  ├─ Auth Store (Pinia)     ├─ Auth Middleware
  ├─ Axios Config           ├─ Role Middleware
  └─ Route Guards           └─ Sanctum Guards
```

---

## How Sanctum Works

### What is Sanctum?

Sanctum is Laravel's lightweight API authentication package. It provides:

1. **Cookie-based authentication** for SPAs (Single Page Applications)
2. **CSRF protection** via tokens
3. **Stateful sessions** (you're "logged in" on the server)
4. **Authorization** with roles and permissions

### Why Stateful?

```
Traditional Token Auth:        Stateful Session Auth (Sanctum):
┌─────────────────┐            ┌─────────────────┐
│ Send token      │            │ Send credentials│
│ every request   │            │ (email, password)
└────────┬────────┘            └────────┬────────┘
         ↓                              ↓
    ┌─────────────┐              ┌─────────────┐
    │ Server      │              │ Server      │
    │ validates   │              │ validates   │
    │ token       │              │ & creates   │
    │ (stateless) │              │ session     │
    └─────────────┘              └─────────────┘
                                        ↓
                                 ┌─────────────┐
                                 │ Return auth │
                                 │ cookie      │
                                 └─────────────┘
```

---

## Frontend Authentication Flow

### Step 1: User Visits Login Page

```
User opens app
    ↓
Router checks if authenticated
    ↓
If not authenticated → Redirect to /login
    ↓
Login page loads
```

### Step 2: User Submits Login Form

```
User enters email & password
    ↓
Clicks "Login" button
    ↓
@click handler calls: authStore.login(credentials)
    ↓
See: src/pages/Login.vue
```

### Step 3: Frontend Gets CSRF Cookie

Before sending login request, Vue app must get a CSRF cookie:

```javascript
// In auth store: src/stores/auth.js
async function login(credentials) {
  // Step 1: Get CSRF cookie
  await getCsrfCookie()  // Makes request to /sanctum/csrf-cookie
  
  // Step 2: Send login request with credentials
  const response = await api.post('/api/login', credentials)
  
  // Step 3: Store user data
  user.value = response.data.user
  isAuthenticated.value = true
}

async function getCsrfCookie() {
  await api.get('/sanctum/csrf-cookie')  // Gets XSRF-TOKEN cookie
}
```

### Step 4: Browser Receives Cookies

After login succeeds:

```
Backend sends response:
  ├─ XSRF-TOKEN (in cookie)
  ├─ LARAVEL_SESSION (in cookie)
  └─ user data (in JSON)

Browser stores cookies automatically:
  ├─ XSRF-TOKEN cookie (not HTTP-only, JavaScript can read)
  └─ LARAVEL_SESSION (HTTP-only, JavaScript cannot read)
```

### Step 5: User Is Authenticated

```javascript
// Auth store now shows:
user.value = { id: 1, name: "John", email: "john@example.com", role: "admin" }
isAuthenticated.value = true

// Axios now includes cookies in every request automatically
// Pinia persists state (optional)
```

### Step 6: Redirect to Dashboard

```javascript
// After login succeeds:
router.push({ name: 'admin-dashboard' })  // Or home, depending on role
```

---

## Backend Authentication Flow

### Step 1: CSRF Cookie Endpoint

**Endpoint:** `GET /sanctum/csrf-cookie`

**What it does:**
1. Laravel generates CSRF token
2. Sets it in `XSRF-TOKEN` cookie
3. Response body is empty (cookie is what matters)

**From Sanctum:**
```php
// Laravel Sanctum middleware
// Sets XSRF-TOKEN cookie that frontend can read
// Allows CSRF protection on XHR requests
```

### Step 2: Login Endpoint

**Endpoint:** `POST /api/login`

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Controller:** `app/Http/Controllers/AuthController.php`

```php
public function login(Request $request): JsonResponse
{
    // 1. Validate input
    $request->validate([
        'email' => 'required|string|email',
        'password' => 'required|string',
    ]);

    // 2. Attempt authentication
    if (!Auth::attempt($request->only('email', 'password'))) {
        throw ValidationException::withMessages([
            'email' => ['Credentials are incorrect.'],
        ]);
    }

    // 3. Regenerate session (security)
    $request->session()->regenerate();

    // 4. Return authenticated user
    return response()->json([
        'message' => 'Login successful',
        'user' => Auth::user(),
    ]);
}
```

### Step 3: Session Created on Backend

After successful authentication:

```php
// Session is created and stored on server
// Session ID is sent to client in LARAVEL_SESSION cookie
// This cookie proves the user is authenticated

Session::
  ├─ user_id: 1
  ├─ authenticated_at: 2024-06-23 10:30:00
  └─ expires_at: 2024-06-24 10:30:00
```

### Step 4: Protected Route Example

**Endpoint:** `GET /api/me` (requires authentication)

```php
public function me(Request $request): JsonResponse
{
    // $request->user() returns authenticated user or null
    return response()->json([
        'user' => $request->user(),
    ]);
}
```

**Middleware:** `auth:sanctum`

```php
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    // ... more protected routes
});
```

---

## CSRF Protection

### What is CSRF?

**Cross-Site Request Forgery** - Attack where malicious site makes requests on your behalf.

Example:
```
You're logged into banking.com
You visit hacker.com (in another tab)
Hacker's site secretly makes: POST /api/transfer-money
Your bank thinks YOU requested it!
```

### How Sanctum Prevents CSRF

1. **Frontend gets XSRF-TOKEN cookie**
   ```javascript
   await api.get('/sanctum/csrf-cookie')  // Gets token in cookie
   ```

2. **Token is sent in request header**
   ```javascript
   // Axios automatically adds this header if cookie exists:
   Header: X-XSRF-TOKEN: abc123xyz...
   ```

3. **Backend validates token**
   ```php
   // Sanctum middleware checks:
   // "Does the X-XSRF-TOKEN header match the XSRF-TOKEN cookie?"
   // If no match → 419 error (CSRF token mismatch)
   ```

### Flow Diagram

```
1. Get CSRF Cookie
   Browser → /sanctum/csrf-cookie → Backend
   Backend sends: XSRF-TOKEN=abc123xyz
   
2. Frontend reads cookie value
   JavaScript can read XSRF-TOKEN cookie
   
3. Include in request header
   Axios → X-XSRF-TOKEN: abc123xyz (header)
            LARAVEL_SESSION: xyz789 (cookie, auto-included)
   
4. Backend validates
   Middleware checks: header token == cookie token?
   If yes → proceed
   If no → 419 Unauthenticated
```

---

## Token & Cookie Management

### What Gets Stored in Browser

#### 1. XSRF-TOKEN Cookie
```
Name: XSRF-TOKEN
Type: Regular cookie (JavaScript can read)
Path: /
HttpOnly: No (JS can read via document.cookie)
Secure: Yes (HTTPS only in production)
SameSite: strict

Purpose: CSRF protection token
Lifetime: Session (deleted when browser closes)
```

#### 2. LARAVEL_SESSION Cookie
```
Name: LARAVEL_SESSION
Type: Session cookie
Path: /
HttpOnly: Yes (JavaScript CANNOT read for security)
Secure: Yes (HTTPS only in production)
SameSite: strict

Purpose: Proves user is authenticated
Lifetime: Configured timeout (default: 2 hours)
```

### How Cookies Are Sent

#### Every Request Includes Cookies

```javascript
// When axios makes a request:
axios.post('/api/admin/users', data)

// Behind the scenes, axios automatically includes:
// - LARAVEL_SESSION cookie (proven authenticated)
// - X-XSRF-TOKEN header (csrf protection token)

Headers sent:
  ├─ X-XSRF-TOKEN: abc123xyz
  ├─ Cookie: LARAVEL_SESSION=xyz789
  ├─ Content-Type: application/json
  └─ Accept: application/json

Body: { data }
```

#### withCredentials Configuration

In `src/api/axios.js`:

```javascript
const api = axios.create({
  baseURL: '/',
  withCredentials: true,  // ← CRITICAL!
  // This tells axios: "Always include cookies"
  withXSRFToken: true,    // ← Also CRITICAL!
  // This tells axios: "Read XSRF-TOKEN cookie and send as header"
})
```

Without `withCredentials: true`:
- Cookies won't be sent
- Backend doesn't recognize user
- Every request gets 401 Unauthenticated

---

## Axios Request Flow

### Complete Flow: Making Authenticated Request

```
┌─── Step 1: User Action ───┐
│ Click "Create User" button │
└────────────┬────────────────┘
             ↓
     ┌──────────────────┐
     │ Vue handler      │
     │ @click="create()"│
     └────────┬─────────┘
              ↓
    ┌─────────────────────┐
    │ authStore.createUser│
    │ calls: api.post()   │
    └────────┬────────────┘
             ↓
  ┌────────────────────────┐
  │ Axios Request Built    │
  │ ├─ URL: /api/users    │
  │ ├─ Method: POST       │
  │ ├─ Data: {...}        │
  │ └─ Cookies included   │
  └────────┬───────────────┘
           ↓
┌────────────────────────────────┐
│ Interceptor (request)          │
│ - Validates credentials        │
│ - Adds XSRF-TOKEN header       │
│ - Includes cookies             │
└────────┬───────────────────────┘
         ↓
┌────────────────────────────────┐
│ NETWORK REQUEST SENT           │
│ POST /api/users HTTP/1.1       │
│ Host: localhost:8000           │
│ Cookie: LARAVEL_SESSION=...    │
│ X-XSRF-TOKEN: ...              │
│ Content-Type: application/json │
│                                │
│ {"name":"John",...}            │
└────────┬───────────────────────┘
         ↓
┌────────────────────────────────┐
│ Backend receives request       │
│ - Validates XSRF token         │
│ - Checks LARAVEL_SESSION       │
│ - Authenticates user           │
│ - Processes request            │
└────────┬───────────────────────┘
         ↓
┌────────────────────────────────┐
│ Backend sends response         │
│ 200 OK                         │
│ Content-Type: application/json │
│                                │
│ {"message":"Created",...}      │
└────────┬───────────────────────┘
         ↓
┌────────────────────────────────┐
│ Axios Response Interceptor     │
│ - Check status code            │
│ - If 401 → redirect /login     │
│ - Return response data         │
└────────┬───────────────────────┘
         ↓
┌────────────────────────────────┐
│ Vue Component receives data    │
│ - Update UI                    │
│ - Show success message         │
└────────────────────────────────┘
```

### Axios Code Walkthrough

**File:** `src/api/axios.js`

```javascript
// 1. Create axios instance with Sanctum config
const api = axios.create({
  baseURL: '/',                  // Use relative URLs (Vite proxies to backend)
  withCredentials: true,         // Include cookies in requests
  withXSRFToken: true,           // Auto include X-XSRF-TOKEN header
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

// 2. Response interceptor (error handling)
api.interceptors.response.use(
  (response) => response,        // Success → return response
  (error) => {
    if (error.response && error.response.status === 401) {
      // Unauthorized → user session expired
      if (!isLoginPage()) {
        window.location.href = '/login'  // Force re-login
      }
    }
    return Promise.reject(error)  // Reject with error
  }
)

export default api
```

### Making a Request

**File:** `src/stores/auth.js`

```javascript
async function login(credentials) {
  // 1. Get CSRF cookie first (required before any POST)
  await api.get('/sanctum/csrf-cookie')
  
  // 2. Now browser has XSRF-TOKEN cookie
  // 3. Send login request
  const response = await api.post('/api/login', credentials)
  
  // Axios automatically does:
  // - Reads XSRF-TOKEN from cookie
  // - Adds it as X-XSRF-TOKEN header
  // - Includes LARAVEL_SESSION cookie
  // - Sends request
  
  // 4. Backend verifies:
  // - CSRF token valid?
  // - Credentials correct?
  // - Session valid?
  
  // 5. On success, store user
  user.value = response.data.user
}
```

---

## User Authentication State

### Pinia Auth Store

**File:** `src/stores/auth.js`

State:
```javascript
const user = ref(null)           // Currently logged-in user
const isAuthenticated = ref(false) // Is user logged in?
const loading = ref(false)       // Is request in progress?
```

Computed:
```javascript
const isAdmin = computed(() => user.value?.role === 'admin')
const isManager = computed(() => user.value?.role === 'manager')
const isUser = computed(() => user.value?.role === 'user')
const userName = computed(() => user.value?.name || '')
const userEmail = computed(() => user.value?.email || '')
const userRole = computed(() => user.value?.role || '')
```

Methods:
```javascript
// Get CSRF cookie (must be called before login/register)
await authStore.getCsrfCookie()

// Login user
await authStore.login({ email, password })

// Register new user
await authStore.register({ name, email, password, password_confirmation })

// Logout user
await authStore.logout()

// Fetch current user from backend
await authStore.fetchUser()

// Clear auth (when session expires)
authStore.clearAuth()
```

### Using Auth Store in Components

```vue
<script setup>
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
</script>

<template>
  <!-- Check if user is admin -->
  <div v-if="authStore.isAdmin">
    <p>Welcome Admin: {{ authStore.userName }}</p>
  </div>

  <!-- Show content only to authenticated users -->
  <div v-if="authStore.isAuthenticated">
    <p>You are logged in as {{ authStore.userEmail }}</p>
  </div>

  <!-- Show loading state -->
  <div v-if="authStore.loading">Loading...</div>

  <!-- Show user info -->
  <p v-if="authStore.user">Role: {{ authStore.userRole }}</p>
</template>
```

---

## Authentication Routes

### Public Routes (No Login Required)

```
GET    /login               # Login page
GET    /register            # Register page
POST   /api/login           # Login endpoint
POST   /api/register        # Register endpoint
GET    /sanctum/csrf-cookie # Get CSRF token
```

### Protected Routes (Login Required)

```
GET    /api/me              # Get current user
POST   /api/logout          # Logout endpoint
PUT    /api/profile         # Update profile
```

### Admin-Only Routes (Login + Admin Role Required)

```
GET    /admin               # Admin dashboard
GET    /admin/users         # User management
GET    /api/admin/users     # Users API
POST   /api/admin/users     # Create user
PUT    /api/admin/users/:id # Update user
DELETE /api/admin/users/:id # Delete user
```

### Route Configuration

**Backend:** `routes/api.php`

```php
// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected routes (require authentication)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);

    // Admin-only routes
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::apiResource('users', UserController::class);
    });
});
```

**Frontend:** `src/router/index.js`

```javascript
// Public route
{ path: '/login', component: () => import('@/pages/Login.vue'), meta: { guest: true } }

// Protected route
{
  path: '/admin',
  component: () => import('@/layouts/AdminLayout.vue'),
  meta: { requiresAuth: true, requiresRole: 'admin' },
  children: [...]
}
```

---

## Middleware & Authorization

### Frontend Route Guards

**File:** `src/router/index.js`

```javascript
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  // If not authenticated yet, try fetching user
  if (authStore.isAuthenticated === false && authStore.user === null) {
    await authStore.fetchUser()
  }

  // Redirect authenticated users away from login/register
  if (to.meta.guest && authStore.isAuthenticated) {
    return next({ name: 'admin-dashboard' })
  }

  // Protect routes that require authentication
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next({ name: 'login' })
  }

  // Protect routes that require specific role
  if (to.meta.requiresRole && authStore.user) {
    if (authStore.user.role !== to.meta.requiresRole) {
      return next({ name: 'home' })
    }
  }

  next()
})
```

### Backend Middleware

**Auth Middleware:** `middleware/auth:sanctum`

```
// Built into Sanctum, checks:
// 1. Is LARAVEL_SESSION cookie present?
// 2. Is session valid and not expired?
// 3. Is user_id in session valid?
```

**Role Middleware:** `app/Http/Middleware/RoleMiddleware.php`

```php
public function handle(Request $request, Closure $next, string $role): Response
{
    if (!$request->user() || $request->user()->role !== $role) {
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    return $next($request);
}
```

Usage:
```php
// Only admin users can access
Route::middleware('role:admin')->group(function () {
    // routes here
});
```

---

## Common Scenarios

### Scenario 1: User Logs In

```
1. User enters email & password on /login
2. Clicks "Login" button
3. Frontend calls: authStore.login({ email, password })
4. Store calls: getCsrfCookie() → GET /sanctum/csrf-cookie
5. Browser receives: XSRF-TOKEN cookie
6. Store sends: POST /api/login with credentials
7. Axios includes: XSRF-TOKEN header + LARAVEL_SESSION cookie
8. Backend validates CSRF token
9. Backend verifies email/password
10. Backend creates session
11. Backend returns user data
12. Store saves: user.value, isAuthenticated = true
13. Router redirects to /admin
```

### Scenario 2: User Makes Authenticated Request

```
1. User clicks "Create User" in admin panel
2. Component calls: api.post('/api/admin/users', data)
3. Axios sees: withCredentials: true
4. Axios includes cookies automatically:
   - LARAVEL_SESSION (proves user is logged in)
   - X-XSRF-TOKEN header (CSRF protection)
5. Browser sends request to backend
6. Backend middleware checks:
   - Is auth:sanctum → checks LARAVEL_SESSION
   - Is role:admin → checks user.role
7. Backend processes request
8. Backend returns response
9. Component receives data
10. UI updates
```

### Scenario 3: Session Expires

```
1. User is idle for 2 hours (session timeout)
2. User clicks a button in admin panel
3. Request goes to: POST /api/admin/users
4. Backend receives LARAVEL_SESSION cookie
5. Backend checks session: EXPIRED!
6. Backend returns: 401 Unauthorized
7. Axios interceptor catches 401
8. Browser redirects to: /login
9. User must log in again
```

### Scenario 4: CSRF Token Mismatch

```
1. Hacker visits your site, then malicious site
2. Malicious site tries: POST /api/admin/users
3. Request sent but NO X-XSRF-TOKEN header
4. Backend middleware checks:
   - X-XSRF-TOKEN header present? NO
   - Or doesn't match cookie? MISMATCH
5. Backend returns: 419 Token Mismatch
6. Request blocked
```

### Scenario 5: User Logs Out

```
1. User clicks "Logout" in dropdown menu
2. Component calls: authStore.logout()
3. Store sends: POST /api/logout
4. Axios includes cookies + XSRF token
5. Backend receives request
6. Backend checks: user authenticated? YES
7. Backend: invalidates session
8. Backend: regenerates CSRF token
9. Backend returns: 200 success
10. Frontend store clears: user = null, isAuthenticated = false
11. Router redirects to: /login
12. Browser: LARAVEL_SESSION cookie deleted
```

---

## Troubleshooting

### Issue: 419 Error (Token Mismatch)

**Symptom:** POST/PUT/DELETE requests fail with 419 error

**Cause:** CSRF token not included or doesn't match

**Solutions:**
```javascript
// 1. Make sure getCsrfCookie() is called before login
await authStore.getCsrfCookie()

// 2. Verify axios has withXSRFToken: true
const api = axios.create({
  withXSRFToken: true,  // This must be set
})

// 3. Verify XSRF-TOKEN cookie exists
console.log(document.cookie)  // Should include XSRF-TOKEN=...
```

### Issue: 401 Unauthorized

**Symptom:** All requests return 401, can't access protected routes

**Causes & Solutions:**
```
1. Not logged in
   → Go to /login and enter credentials

2. Session expired
   → Session timeout (default 2 hours)
   → Log in again

3. LARAVEL_SESSION cookie not sent
   → Check: withCredentials: true in axios
   → Check: browser cookies enabled
   → Check: same-origin requests (no cross-origin)

4. User role doesn't match
   → Check: user.role in database
   → Admin-only routes require role='admin'
```

### Issue: Cookies Not Being Sent

**Symptom:** Requests fail to authenticate, but no XSRF or 401 errors

**Cause:** `withCredentials: false` or `baseURL` is cross-origin

**Solutions:**
```javascript
// 1. Ensure withCredentials is true
const api = axios.create({
  baseURL: '/',              // Use relative URL!
  withCredentials: true,     // MUST be true
})

// WRONG:
const api = axios.create({
  baseURL: 'http://localhost:8000',  // Cross-origin breaks cookies
  withCredentials: false,             // Doesn't send cookies
})

// 2. In development, use Vite proxy
// vite.config.js
server: {
  proxy: {
    '/api': 'http://localhost:8000',
    '/sanctum': 'http://localhost:8000',
  }
}
```

### Issue: User Data Lost on Page Refresh

**Symptom:** After page refresh, isAuthenticated becomes false

**Solution:** Call `fetchUser()` on app load

```javascript
// src/main.js or App.vue
onMounted(async () => {
  const authStore = useAuthStore()
  if (!authStore.isAuthenticated) {
    await authStore.fetchUser()
  }
})
```

Or use router guard:
```javascript
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  if (authStore.isAuthenticated === false && authStore.user === null) {
    await authStore.fetchUser()  // Restore from session
  }
  
  next()
})
```

### Issue: CORS Errors in Development

**Symptom:** Frontend can't reach backend API

**Solution:** Configure Vite proxy in `vite.config.js`

```javascript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    },
    '/sanctum': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    },
  },
}
```

### Issue: "Remember me" Not Working

**Note:** This implementation uses session-based auth (no "remember me")

**For persistent login:**
- Session lasts until timeout or logout
- On page refresh, `fetchUser()` restores session
- No "remember me" checkbox (session-based)

**If you need persistent auth:**
```javascript
// Store session ID in localStorage
localStorage.setItem('sessionId', sessionId)

// On app load
const sessionId = localStorage.getItem('sessionId')
if (sessionId) {
  await authStore.fetchUser()
}
```

---

## Security Best Practices

### DO ✅

- ✅ Always call `getCsrfCookie()` before login/register
- ✅ Keep `withCredentials: true` in axios
- ✅ Use HTTPS in production
- ✅ Set `HttpOnly` flag on session cookies
- ✅ Validate on both frontend and backend
- ✅ Check user role before showing admin features
- ✅ Use strong passwords (min 8 chars)
- ✅ Regenerate session after login/logout

### DON'T ❌

- ❌ Store passwords in localStorage
- ❌ Use `withCredentials: false` (breaks auth)
- ❌ Include secrets in response data
- ❌ Trust frontend role checks alone (backend must validate)
- ❌ Send session IDs in URLs
- ❌ Use HTTP in production
- ❌ Log sensitive data

---

## Summary

### Authentication Flow (TL;DR)

```
1. User logs in
   ↓
2. Frontend gets CSRF cookie
   ↓
3. Frontend sends login request (with CSRF token & credentials)
   ↓
4. Backend creates session & returns user data
   ↓
5. Browser stores LARAVEL_SESSION cookie
   ↓
6. Frontend stores user data in Pinia store
   ↓
7. Every subsequent request includes:
   - LARAVEL_SESSION cookie (proves logged in)
   - X-XSRF-TOKEN header (prevents CSRF)
   ↓
8. Backend validates both before processing
   ↓
9. User stays logged in until session expires or logout
```

### Key Concepts

| Concept | Purpose |
|---------|---------|
| XSRF-TOKEN | CSRF protection token |
| LARAVEL_SESSION | Proves user is authenticated |
| withCredentials | Includes cookies in requests |
| getCsrfCookie() | Gets XSRF-TOKEN before login |
| auth:sanctum | Backend middleware checking auth |
| role:admin | Backend middleware checking admin role |
| fetchUser() | Restores user from backend session |

---

**Questions?** Check the specific scenario or troubleshooting section above.

**Need more help?** Refer to the example authentication flow in `src/pages/Login.vue` and `src/stores/auth.js`.
