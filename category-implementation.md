# Category Management Implementation Guide

A comprehensive guide to implementing Category management from backend to frontend in this Laravel 12 + Vue 3 + Sanctum starter kit.

## Table of Contents

1. [Backend Setup](#backend-setup)
2. [API Routes](#api-routes)
3. [Frontend Setup](#frontend-setup)
4. [Admin Dashboard Integration](#admin-dashboard-integration)
5. [Testing](#testing)

---

## Backend Setup

### Step 1: Create the Category Model with Migration and Controller

Run the artisan command to generate the model with all necessary files:

```bash
cd backend
php artisan make:model Category -mcrsfR
```

This creates:
- `app/Models/Category.php` - Model
- `database/migrations/*_create_categories_table.php` - Migration
- `app/Http/Controllers/Admin/CategoryController.php` - Controller
- `database/factories/CategoryFactory.php` - Factory
- `database/seeders/CategorySeeder.php` - Seeder (if available)

### Step 2: Define the Category Model

Edit `app/Models/Category.php`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'slug',
        'description',
        'icon',
        'is_active',
    ];

    /**
     * The attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    /**
     * Generate slug from name before saving.
     */
    protected static function booted(): void
    {
        static::creating(function ($category) {
            $category->slug = \Str::slug($category->name);
        });

        static::updating(function ($category) {
            $category->slug = \Str::slug($category->name);
        });
    }
}
```

### Step 3: Define the Migration

Edit `database/migrations/*_create_categories_table.php`:

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->string('slug')->unique()->index();
            $table->text('description')->nullable();
            $table->string('icon')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('categories');
    }
};
```

### Step 4: Run the Migration

```bash
php artisan migrate
```

---

## Create the CategoryController

Edit `app/Http/Controllers/Admin/CategoryController.php`:

```php
<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    /**
     * Display a listing of categories.
     */
    public function index(Request $request): JsonResponse
    {
        $categories = Category::query()
            ->when($request->search, function ($query, $search) {
                $query->where('name', 'like', "%{$search}%")
                      ->orWhere('description', 'like', "%{$search}%");
            })
            ->when($request->filled('is_active'), function ($query) use ($request) {
                $query->where('is_active', $request->is_active);
            })
            ->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 10);

        return response()->json($categories);
    }

    /**
     * Display the specified category.
     */
    public function show(Category $category): JsonResponse
    {
        return response()->json([
            'category' => $category,
        ]);
    }

    /**
     * Store a newly created category.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name' => 'required|string|max:255|unique:categories',
            'description' => 'nullable|string',
            'icon' => 'nullable|string|max:255',
            'is_active' => 'sometimes|boolean',
        ]);

        $category = Category::create([
            'name' => $request->name,
            'description' => $request->description,
            'icon' => $request->icon,
            'is_active' => $request->is_active ?? true,
        ]);

        return response()->json([
            'message' => 'Category created successfully',
            'category' => $category,
        ], 201);
    }

    /**
     * Update the specified category.
     */
    public function update(Request $request, Category $category): JsonResponse
    {
        $request->validate([
            'name' => 'sometimes|string|max:255|unique:categories,name,' . $category->id,
            'description' => 'sometimes|nullable|string',
            'icon' => 'sometimes|nullable|string|max:255',
            'is_active' => 'sometimes|boolean',
        ]);

        $category->update($request->only('name', 'description', 'icon', 'is_active'));

        return response()->json([
            'message' => 'Category updated successfully',
            'category' => $category->fresh(),
        ]);
    }

    /**
     * Remove the specified category.
     */
    public function destroy(Category $category): JsonResponse
    {
        $category->delete();

        return response()->json([
            'message' => 'Category deleted successfully',
        ]);
    }
}
```

---

## API Routes

### Step 5: Register the Category Routes

Edit `routes/api.php` and add the category resource to the admin routes:

```php
<?php

use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

// ... existing public routes ...

Route::middleware('auth:sanctum')->group(function () {
    // ... existing authenticated routes ...

    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::apiResource('users', UserController::class);
        Route::apiResource('categories', CategoryController::class);  // Add this line
    });
});
```

### Step 6: Verify Routes

Test the API endpoints:

```bash
# List categories
GET /api/admin/categories

# Create category
POST /api/admin/categories
Body: { "name": "Electronics", "description": "...", "icon": "bi bi-laptop" }

# Update category
PUT /api/admin/categories/:id
Body: { "name": "Updated Name" }

# Delete category
DELETE /api/admin/categories/:id

# Show specific category
GET /api/admin/categories/:id
```

---

## Frontend Setup

### Step 7: Create the Axios API Service

Create `frontend/src/api/categories.js`:

```javascript
import api from './axios'

const categoryApi = {
  // Get all categories with pagination and filters
  getAll(page = 1, perPage = 10, search = '', isActive = null) {
    const params = new URLSearchParams({
      page,
      per_page: perPage,
    })
    if (search) params.append('search', search)
    if (isActive !== null) params.append('is_active', isActive)
    
    return api.get(`/api/admin/categories?${params.toString()}`)
  },

  // Get single category
  get(id) {
    return api.get(`/api/admin/categories/${id}`)
  },

  // Create new category
  create(data) {
    return api.post('/api/admin/categories', data)
  },

  // Update category
  update(id, data) {
    return api.put(`/api/admin/categories/${id}`, data)
  },

  // Delete category
  delete(id) {
    return api.delete(`/api/admin/categories/${id}`)
  },
}

export default categoryApi
```

### Step 8: Create Category Management Component

Create `frontend/src/pages/admin/CategoryManagement.vue`:

```vue
<template>
  <div>
    <!-- Action Bar -->
    <div class="card">
      <div class="card-header border-0">
        <div class="d-flex justify-content-between align-items-center">
          <h3 class="card-title mb-0">
            <i class="bi bi-list me-1"></i> Category Management
          </h3>
          <button class="btn btn-primary btn-sm" @click="openCreateModal">
            <i class="bi bi-plus-circle me-1"></i> Add Category
          </button>
        </div>
      </div>
      <div class="card-body">
        <!-- Search & Filter -->
        <div class="row mb-3">
          <div class="col-md-6">
            <div class="input-group">
              <span class="input-group-text"><i class="bi bi-search"></i></span>
              <input type="text" class="form-control" v-model="search"
                     placeholder="Search categories..." @input="debouncedFetch" />
            </div>
          </div>
          <div class="col-md-3">
            <select class="form-select" v-model="activeFilter" @change="fetchCategories">
              <option value="">All</option>
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </div>
        </div>

        <!-- Categories Table -->
        <div class="table-responsive">
          <table class="table table-bordered table-striped table-hover">
            <thead class="table-dark">
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Icon</th>
                <th>Description</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="7" class="text-center py-4">
                  <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                  </div>
                </td>
              </tr>
              <tr v-else-if="categories.length === 0">
                <td colspan="7" class="text-center py-4 text-muted">No categories found.</td>
              </tr>
              <tr v-for="(category, index) in categories" :key="category.id">
                <td>{{ (pagination.current_page - 1) * pagination.per_page + index + 1 }}</td>
                <td>{{ category.name }}</td>
                <td>
                  <i v-if="category.icon" :class="category.icon"></i>
                  <span v-else class="text-muted">-</span>
                </td>
                <td>{{ category.description || '-' }}</td>
                <td>
                  <span class="badge" :class="category.is_active ? 'bg-success' : 'bg-danger'">
                    {{ category.is_active ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td>{{ formatDate(category.created_at) }}</td>
                <td>
                  <button class="btn btn-sm btn-warning me-1" @click="openEditModal(category)">
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button class="btn btn-sm btn-danger" @click="confirmDelete(category)">
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <nav v-if="pagination.last_page > 1">
          <ul class="pagination justify-content-center">
            <li class="page-item" :class="{ disabled: pagination.current_page <= 1 }">
              <a class="page-link" href="#" @click.prevent="fetchCategories(pagination.current_page - 1)">
                &laquo;
              </a>
            </li>
            <li v-for="page in paginationPages" :key="page"
                class="page-item" :class="{ active: page === pagination.current_page, disabled: page === '...' }">
              <a class="page-link" href="#" @click.prevent="page !== '...' && fetchCategories(page)">
                {{ page }}
              </a>
            </li>
            <li class="page-item" :class="{ disabled: pagination.current_page >= pagination.last_page }">
              <a class="page-link" href="#" @click.prevent="fetchCategories(pagination.current_page + 1)">
                &raquo;
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <div class="modal fade" id="categoryModal" tabindex="-1" ref="categoryModalRef">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="bi bi-bookmark me-1"></i>
              {{ isEditing ? 'Edit Category' : 'Create Category' }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="handleSubmit">
              <!-- Name -->
              <div class="mb-3">
                <label class="form-label">Name *</label>
                <input type="text" class="form-control" v-model="form.name" required
                       :class="{ 'is-invalid': formErrors.name }" />
                <div v-if="formErrors.name" class="invalid-feedback">{{ formErrors.name[0] }}</div>
              </div>

              <!-- Description -->
              <div class="mb-3">
                <label class="form-label">Description</label>
                <textarea class="form-control" v-model="form.description" rows="3"></textarea>
              </div>

              <!-- Icon -->
              <div class="mb-3">
                <label class="form-label">Icon (e.g., bi bi-laptop)</label>
                <input type="text" class="form-control" v-model="form.icon"
                       placeholder="Bootstrap icon class" />
              </div>

              <!-- Active Status -->
              <div class="mb-3">
                <div class="form-check">
                  <input type="checkbox" class="form-check-input" v-model="form.is_active" id="isActive">
                  <label class="form-check-label" for="isActive">
                    Active
                  </label>
                </div>
              </div>

              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-primary" :disabled="submitting">
                  <span v-if="submitting" class="spinner-border spinner-border-sm me-1"></span>
                  {{ isEditing ? 'Update' : 'Create' }}
                </button>
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div class="modal fade" id="deleteModal" tabindex="-1" ref="deleteModalRef">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-danger text-white">
            <h5 class="modal-title"><i class="bi bi-exclamation-triangle me-2"></i>Confirm Delete</h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <p>Are you sure you want to delete <strong>{{ deleteTarget?.name }}</strong>?</p>
            <p class="text-muted mb-0">This action cannot be undone.</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
            <button type="button" class="btn btn-danger" @click="deleteCategory" :disabled="submitting">
              <span v-if="submitting" class="spinner-border spinner-border-sm me-1"></span>Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { toast } from 'vue3-toastify'
import { Modal } from 'bootstrap'
import categoryApi from '@/api/categories'

// State
const categories = ref([])
const loading = ref(false)
const submitting = ref(false)
const search = ref('')
const activeFilter = ref('')
const pagination = ref({
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
})

// Modal refs
const categoryModalRef = ref(null)
const deleteModalRef = ref(null)
let categoryModal = null
let deleteModal = null

const isEditing = ref(false)
const editingCategoryId = ref(null)
const deleteTarget = ref(null)

const form = reactive({
  name: '',
  description: '',
  icon: '',
  is_active: true,
})

const formErrors = reactive({
  name: null,
  description: null,
  icon: null,
})

// Computed
const paginationPages = computed(() => {
  const pages = []
  const current = pagination.value.current_page
  const last = pagination.value.last_page

  if (last <= 7) {
    for (let i = 1; i <= last; i++) pages.push(i)
  } else {
    pages.push(1)
    if (current > 3) pages.push('...')
    for (let i = Math.max(2, current - 1); i <= Math.min(last - 1, current + 1); i++) {
      pages.push(i)
    }
    if (current < last - 2) pages.push('...')
    pages.push(last)
  }
  return pages
})

// Debounced search
let searchTimeout = null
function debouncedFetch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => fetchCategories(1), 300)
}

// Fetch categories
async function fetchCategories(page = 1) {
  loading.value = true
  try {
    const response = await categoryApi.getAll(page, pagination.value.per_page, search.value, activeFilter.value || null)
    categories.value = response.data.data || response.data
    pagination.value = {
      current_page: response.data.current_page || 1,
      last_page: response.data.last_page || 1,
      per_page: response.data.per_page || 10,
      total: response.data.total || 0,
    }
  } catch (error) {
    toast.error('Failed to load categories')
  } finally {
    loading.value = false
  }
}

// Clear form errors
function clearFormErrors() {
  formErrors.name = null
  formErrors.description = null
  formErrors.icon = null
}

// Reset form
function resetForm() {
  form.name = ''
  form.description = ''
  form.icon = ''
  form.is_active = true
  clearFormErrors()
}

// Open create modal
function openCreateModal() {
  isEditing.value = false
  editingCategoryId.value = null
  resetForm()
  categoryModal.show()
}

// Open edit modal
function openEditModal(category) {
  isEditing.value = true
  editingCategoryId.value = category.id
  form.name = category.name
  form.description = category.description
  form.icon = category.icon
  form.is_active = category.is_active
  clearFormErrors()
  categoryModal.show()
}

// Submit form
async function handleSubmit() {
  submitting.value = true
  clearFormErrors()

  try {
    const payload = {
      name: form.name,
      description: form.description,
      icon: form.icon,
      is_active: form.is_active,
    }

    if (isEditing.value) {
      await categoryApi.update(editingCategoryId.value, payload)
      toast.success('Category updated successfully')
    } else {
      await categoryApi.create(payload)
      toast.success('Category created successfully')
    }

    categoryModal.hide()
    fetchCategories(pagination.value.current_page)
  } catch (error) {
    if (error.response?.status === 422) {
      const data = error.response.data.errors
      Object.assign(formErrors, data)
    } else {
      toast.error('Something went wrong')
    }
  } finally {
    submitting.value = false
  }
}

// Confirm delete
function confirmDelete(category) {
  deleteTarget.value = category
  deleteModal.show()
}

// Delete category
async function deleteCategory() {
  submitting.value = true
  try {
    await categoryApi.delete(deleteTarget.value.id)
    toast.success(`Category "${deleteTarget.value.name}" deleted`)
    deleteModal.hide()
    fetchCategories(pagination.value.current_page)
  } catch (error) {
    toast.error('Failed to delete category')
  } finally {
    submitting.value = false
  }
}

// Format date
function formatDate(dateStr) {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

// Initialize
onMounted(() => {
  categoryModal = new Modal(categoryModalRef.value)
  deleteModal = new Modal(deleteModalRef.value)
  fetchCategories()
})
</script>
```

---

## Admin Dashboard Integration

### Step 9: Add Category Route to Router

Edit `frontend/src/router/index.js`:

```javascript
{
  path: '/admin',
  component: () => import('@/layouts/AdminLayout.vue'),
  meta: { requiresAuth: true, requiresRole: 'admin' },
  children: [
    { path: '', name: 'admin-dashboard', component: () => import('@/pages/admin/Dashboard.vue') },
    { path: 'users', name: 'admin-users', component: () => import('@/pages/admin/UserManagement.vue') },
    { path: 'categories', name: 'admin-categories', component: () => import('@/pages/admin/CategoryManagement.vue') }, // Add this
  ],
},
```

### Step 10: Add Category Menu Item to AdminLayout

Edit `frontend/src/layouts/AdminLayout.vue` and add to the sidebar nav:

```vue
<router-link 
  to="/admin/categories" 
  class="nav-item"
  :class="{ active: $route.name === 'admin-categories' }"
  @click="closeSidebar"
>
  <i class="nav-icon bi bi-bookmark"></i>
  <span>Categories</span>
</router-link>
```

Add it after the User Management item.

### Step 11: Update Dashboard Stats (Optional)

Edit `frontend/src/pages/admin/Dashboard.vue` and add a category stat card:

```javascript
const stats = ref([
  { title: 'Total Users', value: '-', icon: 'bi bi-people-fill', color: 'blue' },
  { title: 'Admins', value: '-', icon: 'bi bi-shield-fill-check', color: 'red' },
  { title: 'Categories', value: '-', icon: 'bi bi-bookmark-fill', color: 'purple' },
  // ... existing stats
])

async function fetchStats() {
  try {
    const [usersRes, categoriesRes] = await Promise.all([
      api.get('/api/admin/users?per_page=1000'),
      api.get('/api/admin/categories?per_page=1000')
    ])
    
    const users = usersRes.data.data || usersRes.data
    const categories = categoriesRes.data.data || categoriesRes.data
    
    stats.value[0].value = users.length
    stats.value[1].value = users.filter(u => u.role === 'admin').length
    stats.value[2].value = categories.length
  } catch {
    // Stats will show '-' if fetch fails
  }
}
```

---

## Testing

### Step 12: Test the Implementation

1. **Backend API Testing:**
   ```bash
   # Login first or use Postman with auth token
   GET http://localhost:8000/api/admin/categories
   POST http://localhost:8000/api/admin/categories
   ```

2. **Frontend Testing:**
   - Go to `http://localhost:5173/admin`
   - Click "Categories" in the sidebar
   - Test CRUD operations:
     - ✅ Create: Click "Add Category"
     - ✅ Read: View the list
     - ✅ Update: Click edit button
     - ✅ Delete: Click delete button

3. **Features to verify:**
   - Search functionality works
   - Pagination works
   - Active filter works
   - Modal forms validate input
   - Error messages display
   - Success toasts show
   - Sidebar closes on navigation (mobile)

---

## Key Patterns Used

### Backend Pattern

1. **Model** - With fillable attributes, casts, and business logic
2. **Migration** - Defines database schema
3. **Controller** - RESTful resource methods (index, show, store, update, destroy)
4. **Routes** - API resource routes protected by auth and role middleware

### Frontend Pattern

1. **API Service** - Axios wrapper for API calls
2. **Vue Component** - With search, filter, pagination, modals
3. **Router** - Nested routes under admin layout
4. **State Management** - Reactive refs for data, UI state, forms
5. **Error Handling** - Form validation errors, toast notifications

---

## Expanding Further

To add more resources (Products, Orders, etc.), follow this same pattern:

1. Generate model: `php artisan make:model Product -mcrsfR`
2. Define model attributes in `fillable` array
3. Create migration with columns
4. Create controller with CRUD logic
5. Register routes in `api.php`
6. Create API service in frontend
7. Create Vue component for management
8. Add route to router
9. Add menu item to AdminLayout sidebar

### Example: Adding Products

```bash
# Backend
php artisan make:model Product -mcrsfR

# Then follow the same patterns as Category
```

---

## Common Issues & Solutions

### Issue: 403 Forbidden on Category API

**Solution:** Ensure you're authenticated and have admin role

```javascript
// Test in browser console
fetch('/api/admin/categories').then(r => r.json())
```

### Issue: CORS Errors

**Solution:** Check `config/cors.php` has correct `allowed_origins`

### Issue: Modal not opening

**Solution:** Ensure Bootstrap Modal is imported in component

```javascript
import { Modal } from 'bootstrap'
```

### Issue: Validat errors not showing

**Solution:** Check error property matches form field names

```php
// In controller
$request->validate([
    'name' => 'required', // Form has v-model="form.name"
])
```

---

## Conclusion

This pattern provides a scalable, reusable way to add new admin features. Follow it consistently to maintain code organization and predictability across your application.

Happy building! 🚀
