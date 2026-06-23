# Implementation Checklist for New Features

Use this checklist when adding a new feature (e.g., Products, Orders, Tags, etc.)

## Step 1: Backend - Model & Database

- [ ] Generate model: `php artisan make:model Feature -mcrsfR`
- [ ] Define model in `app/Models/Feature.php`:
  - [ ] Add `$fillable` array with attributes
  - [ ] Add `casts()` method for type casting
  - [ ] Add business logic methods if needed
- [ ] Define migration in `database/migrations/`:
  - [ ] Add all necessary columns
  - [ ] Add indexes for frequently searched fields
  - [ ] Add timestamps
- [ ] Run migration: `php artisan migrate`
- [ ] Create factory (optional but recommended)
- [ ] Test model: `php artisan tinker` → `Feature::create([...])`

## Step 2: Backend - Controller

- [ ] Create controller: `app/Http/Controllers/Admin/FeatureController.php`
- [ ] Implement `index()` method:
  - [ ] Add search functionality
  - [ ] Add filtering
  - [ ] Return paginated results
- [ ] Implement `show()` method:
  - [ ] Return single record
- [ ] Implement `store()` method:
  - [ ] Validate input
  - [ ] Create record
  - [ ] Return success message
- [ ] Implement `update()` method:
  - [ ] Validate input
  - [ ] Update record
  - [ ] Handle unique validation with ID exclusion
- [ ] Implement `destroy()` method:
  - [ ] Delete record
  - [ ] Return success message
- [ ] Test all methods with Postman

## Step 3: Backend - Routes

- [ ] Edit `routes/api.php`
- [ ] Add import: `use App\Http\Controllers\Admin\FeatureController;`
- [ ] Add route inside admin middleware group:
  ```php
  Route::apiResource('features', FeatureController::class);
  ```
- [ ] Verify routes: `php artisan route:list`
- [ ] Test endpoints:
  - [ ] `GET /api/admin/features`
  - [ ] `POST /api/admin/features`
  - [ ] `GET /api/admin/features/1`
  - [ ] `PUT /api/admin/features/1`
  - [ ] `DELETE /api/admin/features/1`

## Step 4: Frontend - API Service

- [ ] Create `frontend/src/api/features.js`
- [ ] Implement functions:
  - [ ] `getAll(page, perPage, search, filter)`
  - [ ] `get(id)`
  - [ ] `create(data)`
  - [ ] `update(id, data)`
  - [ ] `delete(id)`
- [ ] Test in browser console:
  ```javascript
  import featureApi from '@/api/features'
  featureApi.getAll().then(r => console.log(r))
  ```

## Step 5: Frontend - Vue Component

- [ ] Create `frontend/src/pages/admin/FeatureManagement.vue`
- [ ] Copy structure from UserManagement.vue or CategoryManagement.vue
- [ ] Implement template:
  - [ ] Header with title and "Add" button
  - [ ] Search input field
  - [ ] Filter dropdown (if needed)
  - [ ] Results table with:
     - [ ] Index column
     - [ ] Data columns
     - [ ] Status badge (if applicable)
     - [ ] Created date
     - [ ] Edit and Delete buttons
  - [ ] Pagination controls
- [ ] Implement modals:
  - [ ] Create/Edit modal
  - [ ] Delete confirmation modal
- [ ] Implement script:
  - [ ] Data refs for state
  - [ ] Form refs for creating/editing
  - [ ] Modal instances
  - [ ] All CRUD functions
  - [ ] Validation error handling
  - [ ] Success/error toasts
  - [ ] Debounced search
- [ ] Test component locally:
  - [ ] List loads
  - [ ] Search works
  - [ ] Filter works
  - [ ] Pagination works
  - [ ] Modal opens/closes
  - [ ] Create works
  - [ ] Update works
  - [ ] Delete works

## Step 6: Frontend - Router

- [ ] Edit `frontend/src/router/index.js`
- [ ] Add import if needed
- [ ] Add route to `/admin` children:
  ```javascript
  { 
    path: 'features', 
    name: 'admin-features', 
    component: () => import('@/pages/admin/FeatureManagement.vue') 
  }
  ```
- [ ] Test route: Visit `http://localhost:5173/admin/features`

## Step 7: Frontend - Sidebar Menu

- [ ] Edit `frontend/src/layouts/AdminLayout.vue`
- [ ] Find `.sidebar-nav` section
- [ ] Add new menu item (in appropriate order):
  ```vue
  <router-link 
    to="/admin/features" 
    class="nav-item"
    :class="{ active: $route.name === 'admin-features' }"
    @click="closeSidebar"
  >
    <i class="nav-icon bi bi-icon-name"></i>
    <span>Features</span>
  </router-link>
  ```
- [ ] Choose appropriate Bootstrap icon
- [ ] Test sidebar navigation

## Step 8: Frontend - Build & Test

- [ ] Run `npm run build` in frontend directory
- [ ] Check for build errors
- [ ] Test in browser:
  - [ ] Navigate to admin dashboard
  - [ ] Click new menu item
  - [ ] Verify page loads
  - [ ] All CRUD operations work
  - [ ] Responsive design works (mobile/desktop)

## Step 9: Integration Testing

- [ ] Full end-to-end testing:
  - [ ] Login as admin
  - [ ] Navigate to feature management
  - [ ] Create new feature
  - [ ] Verify it appears in list
  - [ ] Search for feature
  - [ ] Filter features
  - [ ] Edit feature
  - [ ] Verify changes saved
  - [ ] Delete feature
  - [ ] Verify deletion
- [ ] Test error scenarios:
  - [ ] Invalid input
  - [ ] Duplicate entries
  - [ ] Network errors
  - [ ] Server errors
- [ ] Test on multiple browsers
- [ ] Test on mobile devices

## Step 10: Documentation (Optional but Recommended)

- [ ] Document the feature
- [ ] Add comments to code
- [ ] Create usage examples
- [ ] Document database schema

## Quick Verification Checklist

Before considering complete:

- [ ] All CRUD operations work
- [ ] Validation works (backend + frontend)
- [ ] Error messages display correctly
- [ ] Success messages display
- [ ] Search functionality works
- [ ] Pagination works
- [ ] Responsive design works
- [ ] Sidebar menu appears
- [ ] Route accessible
- [ ] No console errors
- [ ] No validation errors in tests

## Troubleshooting

### Common Issues

1. **404 on API endpoint**
   - [ ] Check route is registered in api.php
   - [ ] Verify controller exists
   - [ ] Check namespace in controller import
   - [ ] Verify middleware groups

2. **Modal not opening**
   - [ ] Import Modal from bootstrap
   - [ ] Create Modal instance in onMounted
   - [ ] Verify ref name matches

3. **Search not working**
   - [ ] Check backend search query
   - [ ] Verify input is bound with v-model
   - [ ] Check debounce is working
   - [ ] Verify API receives search parameter

4. **Validation errors not showing**
   - [ ] Check formErrors property names match fields
   - [ ] Verify backend returns correct error field names
   - [ ] Check HTML has correct error display

5. **Icon not showing**
   - [ ] Use valid Bootstrap Icons class (bi bi-*)
   - [ ] Verify Bootstrap Icons CSS is loaded
   - [ ] Check icon name spelling

## Performance Optimization (Advanced)

- [ ] Add pagination to avoid loading too much data
- [ ] Implement debounced search (already in template)
- [ ] Use computed properties for filtering
- [ ] Lazy load modals if many
- [ ] Optimize database queries with indexes
- [ ] Consider caching for frequently accessed data

## Security Checklist

- [ ] API routes protected with `auth:sanctum`
- [ ] Admin routes protected with `role:admin` middleware
- [ ] User cannot delete their own account (if applicable)
- [ ] Sensitive data not exposed in API
- [ ] Validation on both backend and frontend
- [ ] CSRF protection enabled
- [ ] SQL injection prevented (Laravel ORM)
- [ ] XSS prevention (Vue auto-escaping)

## Final Steps

1. [ ] Code review by team
2. [ ] Merge to main branch
3. [ ] Deploy to staging
4. [ ] Deploy to production
5. [ ] Monitor for errors
6. [ ] Gather user feedback

---

**Estimated Time:** 1-2 hours per feature (once familiar with pattern)

**Need Help?** See `category-implementation.md` for detailed example
