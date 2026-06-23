<template>
  <div>
    <!-- Action Bar -->
    <div class="card">
      <div class="card-header border-0">
        <div class="d-flex justify-content-between align-items-center">
          <h3 class="card-title mb-0">
            <i class="bi bi-people me-1"></i> User Management
          </h3>
          <button class="btn btn-primary btn-sm" @click="openCreateModal">
            <i class="bi bi-person-plus me-1"></i> Add New User
          </button>
        </div>
      </div>
      <div class="card-body">
        <!-- Search & Filter -->
        <div class="row mb-3">
          <div class="col-md-6">
            <div class="input-group">
              <span class="input-group-text"><i class="fas fa-search"></i></span>
              <input type="text" class="form-control" v-model="search"
                     placeholder="Search by name or email..." @input="debouncedFetch" />
            </div>
          </div>
          <div class="col-md-3">
            <select class="form-select" v-model="roleFilter" @change="fetchUsers">
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="user">User</option>
            </select>
          </div>
        </div>

        <!-- Users Table -->
        <div class="table-responsive">
          <table class="table table-bordered table-striped table-hover">
            <thead class="table-dark">
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="6" class="text-center py-4">
                  <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                  </div>
                </td>
              </tr>
              <tr v-else-if="users.length === 0">
                <td colspan="6" class="text-center py-4 text-muted">No users found.</td>
              </tr>
              <tr v-for="(user, index) in users" :key="user.id">
                <td>{{ (pagination.current_page - 1) * pagination.per_page + index + 1 }}</td>
                <td>{{ user.name }}</td>
                <td>{{ user.email }}</td>
                <td>
                  <span class="badge" :class="roleBadgeClass(user.role)">
                    {{ user.role }}
                  </span>
                </td>
                <td>{{ formatDate(user.created_at) }}</td>
                <td>
                  <button class="btn btn-sm btn-warning me-1" @click="openEditModal(user)">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button class="btn btn-sm btn-danger" @click="confirmDelete(user)"
                          :disabled="user.id === authStore.user?.id">
                    <i class="fas fa-trash"></i>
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
              <a class="page-link" href="#" @click.prevent="fetchUsers(pagination.current_page - 1)">
                &laquo;
              </a>
            </li>
            <li v-for="page in paginationPages" :key="page"
                class="page-item" :class="{ active: page === pagination.current_page, disabled: page === '...' }">
              <a class="page-link" href="#" @click.prevent="page !== '...' && fetchUsers(page)">
                {{ page }}
              </a>
            </li>
            <li class="page-item" :class="{ disabled: pagination.current_page >= pagination.last_page }">
              <a class="page-link" href="#" @click.prevent="fetchUsers(pagination.current_page + 1)">
                &raquo;
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <!-- Create/Edit User Modal -->
    <div class="modal fade" id="userModal" tabindex="-1" ref="userModalRef">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="fas fa-user-edit me-1"></i>
              {{ isEditing ? 'Edit User' : 'Create New User' }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="handleSubmit">
              <!-- Name -->
              <div class="mb-3">
                <label class="form-label">Name</label>
                <input type="text" class="form-control" v-model="form.name" required
                       :class="{ 'is-invalid': formErrors.name }" />
                <div v-if="formErrors.name" class="invalid-feedback">{{ formErrors.name[0] }}</div>
              </div>

              <!-- Email -->
              <div class="mb-3">
                <label class="form-label">Email</label>
                <input type="email" class="form-control" v-model="form.email" required
                       :class="{ 'is-invalid': formErrors.email }" />
                <div v-if="formErrors.email" class="invalid-feedback">{{ formErrors.email[0] }}</div>
              </div>

              <!-- Password -->
              <div class="mb-3">
                <label class="form-label">
                  Password {{ isEditing ? '(leave blank to keep current)' : '' }}
                </label>
                <input type="password" class="form-control" v-model="form.password"
                       :required="!isEditing" :class="{ 'is-invalid': formErrors.password }" />
                <div v-if="formErrors.password" class="invalid-feedback">{{ formErrors.password[0] }}</div>
              </div>

              <!-- Role -->
              <div class="mb-3">
                <label class="form-label">Role</label>
                <select class="form-select" v-model="form.role" required
                        :class="{ 'is-invalid': formErrors.role }">
                  <option value="user">User</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
                <div v-if="formErrors.role" class="invalid-feedback">{{ formErrors.role[0] }}</div>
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
            <h5 class="modal-title"><i class="fas fa-exclamation-triangle me-2"></i>Confirm Delete</h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <p>Are you sure you want to delete user <strong>{{ deleteTarget?.name }}</strong>?</p>
            <p class="text-muted mb-0">This action cannot be undone.</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
            <button type="button" class="btn btn-danger" @click="deleteUser" :disabled="submitting">
              <span v-if="submitting" class="spinner-border spinner-border-sm me-1"></span>Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { toast } from 'vue3-toastify'
import api from '@/api/axios'
import { Modal } from 'bootstrap'

const authStore = useAuthStore()

// Data
const users = ref([])
const loading = ref(false)
const submitting = ref(false)
const search = ref('')
const roleFilter = ref('')
const pagination = ref({
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
})

// Modal state
const userModalRef = ref(null)
const deleteModalRef = ref(null)
let userModal = null
let deleteModal = null

const isEditing = ref(false)
const editingUserId = ref(null)
const deleteTarget = ref(null)

const form = reactive({
  name: '',
  email: '',
  password: '',
  role: 'user',
})

const formErrors = reactive({
  name: null,
  email: null,
  password: null,
  role: null,
})

// Computed pagination pages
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
  searchTimeout = setTimeout(() => fetchUsers(1), 300)
}

// Fetch users from API
async function fetchUsers(page = 1) {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page,
      per_page: pagination.value.per_page,
    })
    if (search.value) params.append('search', search.value)
    if (roleFilter.value) params.append('role', roleFilter.value)

    const response = await api.get(`/api/admin/users?${params.toString()}`)
    users.value = response.data.data || response.data
    pagination.value = {
      current_page: response.data.current_page || 1,
      last_page: response.data.last_page || 1,
      per_page: response.data.per_page || 10,
      total: response.data.total || 0,
    }
  } catch (error) {
    toast.error('Failed to load users.')
  } finally {
    loading.value = false
  }
}

// Clear form errors
function clearFormErrors() {
  formErrors.name = null
  formErrors.email = null
  formErrors.password = null
  formErrors.role = null
}

// Reset form
function resetForm() {
  form.name = ''
  form.email = ''
  form.password = ''
  form.role = 'user'
  clearFormErrors()
}

// Open create modal
function openCreateModal() {
  isEditing.value = false
  editingUserId.value = null
  resetForm()
  userModal.show()
}

// Open edit modal
function openEditModal(user) {
  isEditing.value = true
  editingUserId.value = user.id
  form.name = user.name
  form.email = user.email
  form.password = ''
  form.role = user.role
  clearFormErrors()
  userModal.show()
}

// Submit form (create or update)
async function handleSubmit() {
  submitting.value = true
  clearFormErrors()

  try {
    const payload = { name: form.name, email: form.email, role: form.role }
    if (form.password) payload.password = form.password

    if (isEditing.value) {
      await api.put(`/api/admin/users/${editingUserId.value}`, payload)
      toast.success('User updated successfully')
    } else {
      payload.password = form.password
      await api.post('/api/admin/users', payload)
      toast.success('User created successfully')
    }

    userModal.hide()
    fetchUsers(pagination.value.current_page)
  } catch (error) {
    if (error.response?.status === 422) {
      const data = error.response.data.errors
      if (data.name) formErrors.name = data.name
      if (data.email) formErrors.email = data.email
      if (data.password) formErrors.password = data.password
      if (data.role) formErrors.role = data.role
    } else {
      toast.error('Something went wrong. Please try again.')
    }
  } finally {
    submitting.value = false
  }
}

// Confirm delete
function confirmDelete(user) {
  deleteTarget.value = user
  deleteModal.show()
}

// Delete user
async function deleteUser() {
  submitting.value = true
  try {
    await api.delete(`/api/admin/users/${deleteTarget.value.id}`)
    toast.success(`User "${deleteTarget.value.name}" deleted successfully`)
    deleteModal.hide()
    fetchUsers(pagination.value.current_page)
  } catch (error) {
    toast.error('Failed to delete user.')
  } finally {
    submitting.value = false
  }
}

// Role badge class
function roleBadgeClass(role) {
  switch (role) {
    case 'admin': return 'bg-danger'
    case 'manager': return 'bg-warning text-dark'
    case 'user': return 'bg-info'
    default: return 'bg-secondary'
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
  userModal = new Modal(userModalRef.value)
  deleteModal = new Modal(deleteModalRef.value)
  fetchUsers()
})
</script>
