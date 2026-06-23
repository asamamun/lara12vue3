# Developer Guide - Expanding the Starter Kit

Welcome! This guide helps you understand how to add new features to this Laravel 12 + Vue 3 + Sanctum starter kit.

## 📚 Documentation Overview

### 1. **IMPLEMENTATION_QUICK_START.md** (5 min read)
**Start here if you're new!**
- Quick overview of the architecture
- High-level steps for backend and frontend
- Key concepts and patterns
- Common file locations

👉 **Best for:** First-time feature implementation

### 2. **IMPLEMENTATION_CHECKLIST.md** (15 min read)
**Step-by-step checklist while building**
- Detailed checklist for each step
- Quick verification items
- Troubleshooting guide
- Performance and security checklist

👉 **Best for:** Following along while coding

### 3. **category-implementation.md** (30 min read)
**Complete working example**
- Full implementation of Category management
- From `php artisan make:model` to finished feature
- Complete code examples you can copy-paste
- Testing instructions
- Common patterns explained

👉 **Best for:** Learning by example, reference guide

---

## 🚀 Quick Start (Choose Your Path)

### Path A: I want to learn by doing
1. Read **IMPLEMENTATION_QUICK_START.md** (5 min)
2. Open **IMPLEMENTATION_CHECKLIST.md** as reference
3. Implement your feature
4. Refer to **category-implementation.md** if stuck

### Path B: I want to see it working first
1. Read **category-implementation.md** (30 min)
2. Understand the pattern
3. Use **IMPLEMENTATION_CHECKLIST.md** as checklist
4. Implement your feature

### Path C: I just need to know what to do
1. Skim **IMPLEMENTATION_QUICK_START.md** (2 min)
2. Follow **IMPLEMENTATION_CHECKLIST.md** step-by-step
3. Refer to **category-implementation.md** for code examples

---

## 📋 Feature Implementation Summary

### Backend (Laravel)
```
1. Model (app/Models/Feature.php)
   - Define attributes ($fillable, casts)
   
2. Migration (database/migrations/*)
   - Define database schema
   
3. Controller (app/Http/Controllers/Admin/FeatureController.php)
   - Implement CRUD methods
   
4. Routes (routes/api.php)
   - Register API resource routes
```

### Frontend (Vue 3)
```
1. API Service (src/api/features.js)
   - HTTP calls wrapper
   
2. Component (src/pages/admin/FeatureManagement.vue)
   - List, Search, Create, Edit, Delete UI
   
3. Router (src/router/index.js)
   - Add route to /admin
   
4. Menu (src/layouts/AdminLayout.vue)
   - Add sidebar menu item
```

---

## 🔍 Understanding the Pattern

### Database Example (Categories)
```php
// Model
class Category extends Model {
    protected $fillable = ['name', 'slug', 'description', 'icon', 'is_active'];
    protected $casts = ['is_active' => 'boolean'];
}

// Migration
Schema::create('categories', function (Blueprint $table) {
    $table->id();
    $table->string('name')->unique();
    $table->string('slug')->unique()->index();
    $table->text('description')->nullable();
    $table->string('icon')->nullable();
    $table->boolean('is_active')->default(true);
    $table->timestamps();
});
```

### API Endpoint
```
GET    /api/admin/categories           # List with pagination, search, filter
POST   /api/admin/categories           # Create
GET    /api/admin/categories/{id}      # Show
PUT    /api/admin/categories/{id}      # Update
DELETE /api/admin/categories/{id}      # Delete
```

### Frontend Component Pattern
```vue
<template>
  <!-- Search bar -->
  <!-- Filters -->
  <!-- Table with data -->
  <!-- Pagination -->
  <!-- Create/Edit Modal -->
  <!-- Delete Confirmation Modal -->
</template>

<script setup>
  // State (data)
  // Computed properties
  // Methods for CRUD
  // Modal handling
  // Error handling
</script>
```

---

## 🎯 Common Implementations

### Adding a Product Feature

**Backend:**
```bash
php artisan make:model Product -mcrsfR
# Add $fillable, migration columns, controller logic
php artisan migrate
```

**Frontend:**
```
src/api/products.js (copy from categories.js)
src/pages/admin/ProductManagement.vue (copy from CategoryManagement.vue)
Add route to router
Add menu item to AdminLayout
```

### Adding an Order Feature

Same pattern, different model name:
```bash
php artisan make:model Order -mcrsfR
# Similar steps...
```

### Adding Relationships (e.g., Products belong to Category)

```php
// Product Model
public function category() {
    return $this->belongsTo(Category::class);
}

// Modify migration:
$table->foreignId('category_id')->constrained('categories');

// In controller index():
->with('category')  // Eager load relationship

// In Vue component:
{{ product.category.name }}
```

---

## 🧪 Testing Your Implementation

### Backend Testing
```bash
# Test model
php artisan tinker
> Feature::create(['name' => 'Test'])

# Test with Postman
GET  http://localhost:8000/api/admin/features
POST http://localhost:8000/api/admin/features
```

### Frontend Testing
```
1. Navigate to http://localhost:5173/admin/features
2. Test each operation:
   - Click "Add" button
   - Fill form, click Create
   - Verify in table
   - Search for item
   - Filter items
   - Click Edit, modify, Update
   - Click Delete, confirm
3. Test responsive design (mobile view)
```

---

## 🐛 Debugging

### Backend Errors
- Check `backend/storage/logs/laravel.log`
- Use `php artisan tinker` to test
- Use Postman to test API endpoints
- Check database migrations: `php artisan migrate:status`

### Frontend Errors
- Open browser DevTools (F12)
- Check Console tab for JS errors
- Check Network tab for API responses
- Check network tab status codes (200, 422, 500)

### Common Issues

| Problem | Solution |
|---------|----------|
| 404 on API | Check route is registered, controller exists |
| Modal won't open | Import Modal from bootstrap, create instance |
| Search not working | Check backend search query, verify v-model binding |
| Validation errors not showing | Check error property names match form fields |
| Icon not displaying | Use valid Bootstrap Icons class (bi bi-*) |

---

## 📊 File Structure Reference

```
Backend:
backend/
├── app/
│   ├── Models/Feature.php
│   └── Http/Controllers/Admin/FeatureController.php
├── database/
│   ├── migrations/*_create_features_table.php
│   ├── factories/FeatureFactory.php
│   └── seeders/FeatureSeeder.php
└── routes/api.php

Frontend:
frontend/
├── src/
│   ├── api/features.js
│   ├── pages/admin/FeatureManagement.vue
│   ├── router/index.js
│   └── layouts/AdminLayout.vue
└── package.json
```

---

## ✅ Pre-Flight Checklist Before Coding

- [ ] Read IMPLEMENTATION_QUICK_START.md
- [ ] Understand the pattern (Model → Migration → Controller → Routes → Component)
- [ ] Decide what fields your feature needs
- [ ] Plan relationships with existing models
- [ ] Have IMPLEMENTATION_CHECKLIST.md open

---

## 🚀 Next Steps After Implementation

1. **Code Review** - Have someone review your code
2. **Testing** - Test all operations thoroughly
3. **Documentation** - Document your feature
4. **Commit** - Commit with clear messages
5. **Deploy** - Deploy to staging, then production

---

## 💡 Pro Tips

1. **Copy from existing implementation** - Don't reinvent, copy CategoryManagement.vue and adapt
2. **Use migrations for database** - Never modify schema manually
3. **Validate on both sides** - Backend (security) + Frontend (UX)
4. **Use descriptive names** - `created_at` not `date`, `is_active` not `active`
5. **Add indexes to searchable fields** - Performance matters
6. **Use seeders** - Make testing easier with fake data
7. **Write clear error messages** - Help users understand what went wrong

---

## 📞 Getting Help

1. Check the relevant documentation file
2. Review category-implementation.md for complete example
3. Look at existing implementations (UserManagement.vue, UserController.php)
4. Check Laravel docs: https://laravel.com/docs
5. Check Vue docs: https://vuejs.org

---

## 📚 Related Documentation

- **category-implementation.md** - Complete Category implementation example
- **IMPLEMENTATION_CHECKLIST.md** - Step-by-step checklist
- **IMPLEMENTATION_QUICK_START.md** - Quick overview

---

## 🎓 Learning Resources

### Laravel
- Official Docs: https://laravel.com/docs
- Laravel Sanctum: https://laravel.com/docs/sanctum
- Eloquent: https://laravel.com/docs/eloquent

### Vue 3
- Official Docs: https://vuejs.org
- Composition API: https://vuejs.org/guide/extras/composition-api-faq.html

### Bootstrap 5
- Official Docs: https://getbootstrap.com/docs
- Icons: https://icons.getbootstrap.com

---

## 🎉 You're Ready!

You now have everything you need to implement new features in this starter kit. Follow the patterns, use the checklist, and refer to the category example.

**Happy coding!** 🚀

---

**Last Updated:** June 2026  
**Framework Versions:** Laravel 12, Vue 3, Bootstrap 5.3, Sanctum
