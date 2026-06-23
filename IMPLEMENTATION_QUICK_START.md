# Quick Start: Implementing Features in This Starter Kit

## For Developers: Follow This Checklist

### Backend Implementation (Laravel)

```
1. Generate Model with All Files
   php artisan make:model YourModel -mcrsfR

2. Define Model
   - Edit app/Models/YourModel.php
   - Add $fillable array
   - Add casts() method
   - Add any business logic

3. Create Migration
   - Edit database/migrations/*_create_*_table.php
   - Define columns and indices
   - Run: php artisan migrate

4. Create Controller
   - Edit app/Http/Controllers/Admin/YourModelController.php
   - Implement index(), show(), store(), update(), destroy()
   - Add validation and error handling

5. Register Routes
   - Edit routes/api.php
   - Add: Route::apiResource('yourmodels', YourModelController::class);
   - Inside: Route::middleware('role:admin')->prefix('admin')->group(...)

6. Test API
   - Use Postman or curl
   - GET /api/admin/yourmodels
   - POST /api/admin/yourmodels
   - etc.
```

### Frontend Implementation (Vue 3)

```
1. Create API Service
   - Create frontend/src/api/yourmodels.js
   - Use axios for HTTP calls
   - Export functions: getAll(), get(), create(), update(), delete()

2. Create Vue Component
   - Create frontend/src/pages/admin/YourModelManagement.vue
   - Copy pattern from UserManagement.vue or CategoryManagement.vue
   - Implement: List, Search, Filter, Create, Edit, Delete modals

3. Add Router
   - Edit frontend/src/router/index.js
   - Add route under /admin children:
     { path: 'yourmodels', name: 'admin-yourmodels', component: ... }

4. Add Sidebar Menu
   - Edit frontend/src/layouts/AdminLayout.vue
   - Add router-link in .sidebar-nav:
     <router-link to="/admin/yourmodels" class="nav-item">
       <i class="nav-icon bi bi-icon"></i>
       <span>Your Models</span>
     </router-link>

5. Test Frontend
   - Go to http://localhost:5173/admin
   - Click menu item
   - Test CRUD operations
```

## Architecture Overview

```
Backend Structure:
├── app/Models/YourModel.php
├── app/Http/Controllers/Admin/YourModelController.php
├── database/migrations/*_create_*_table.php
└── routes/api.php

Frontend Structure:
├── src/api/yourmodels.js
├── src/pages/admin/YourModelManagement.vue
├── src/router/index.js
└── src/layouts/AdminLayout.vue
```

## Key Concepts

### Authentication & Authorization
- All `/api/admin/*` routes require: `auth:sanctum` + `role:admin`
- Handled by middleware in routes/api.php

### API Response Format
```json
{
  "data": [...],
  "current_page": 1,
  "last_page": 1,
  "per_page": 10,
  "total": 100
}
```

### Form Validation
- Backend: Laravel validation in controller
- Frontend: Bootstrap validation classes + custom error messages
- Errors: `formErrors.fieldName[0]` shows first error

### Modals
- Uses Bootstrap 5 modal component
- Import: `import { Modal } from 'bootstrap'`
- Create instance: `new Modal(modalRef.value)`

### API Calls
- Use service: `import categoryApi from '@/api/categories'`
- Example: `await categoryApi.getAll(1, 10, search, filter)`
- Errors caught with `.catch()` or try/catch

## Common Patterns

### Model with Slug
```php
protected static function booted(): void {
    static::creating(function ($model) {
        $model->slug = \Str::slug($model->name);
    });
}
```

### Filtering in Controller
```php
->when($request->search, function ($query, $search) {
    $query->where('name', 'like', "%{$search}%");
})
```

### Pagination
```vue
<!-- In component -->
pagination.current_page, pagination.last_page, pagination.per_page

<!-- Fetch with pagination -->
await api.getAll(page, perPage, search, filter)
```

### Debounced Search
```javascript
let searchTimeout = null
function debouncedFetch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => fetchItems(1), 300)
}
// In template: @input="debouncedFetch"
```

## File Locations

```
Backend Root: d:\xampp\htdocs\round68\VUE3\R68-Vue3\class15\lara12vue3\backend
Frontend Root: d:\xampp\htdocs\round68\VUE3\R68-Vue3\class15\lara12vue3\frontend

Database: backend/database/
Models: backend/app/Models/
Controllers: backend/app/Http/Controllers/Admin/
Routes: backend/routes/api.php

Vue Components: frontend/src/pages/admin/
API Services: frontend/src/api/
Router Config: frontend/src/router/index.js
Layouts: frontend/src/layouts/
```

## Commands Reference

```bash
# Backend
cd backend
php artisan make:model YourModel -mcrsfR
php artisan migrate
php artisan serve

# Frontend
cd frontend
npm install
npm run dev
npm run build
```

## Debugging

### Backend Issues
1. Check `backend/storage/logs/laravel.log`
2. Test with Postman
3. Verify migration: `php artisan tinker` → `YourModel::all()`

### Frontend Issues
1. Check browser console (F12)
2. Check network tab for API responses
3. Use Vue DevTools extension

## Next Steps

1. Read `category-implementation.md` for detailed example
2. Implement your first feature (Product, Order, etc.)
3. Follow the same patterns
4. Test thoroughly (API + UI)
5. Extend as needed

## Important Notes

- Always protect admin routes with middleware
- Validate on both backend and frontend
- Use consistent naming conventions
- Follow the established patterns
- Test after each step
- Keep migrations organized
- Use meaningful icon classes (Bootstrap Icons)

For detailed implementation example, see: `category-implementation.md`
