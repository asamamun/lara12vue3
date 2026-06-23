<template>
  <div class="wrapper">
    <!-- Navbar -->
    <nav class="main-header navbar navbar-expand navbar-white navbar-light">
      <div class="container-fluid">
        <button class="navbar-toggler order-1" type="button" data-bs-toggle="collapse" data-bs-target="#navbarCollapse" aria-controls="navbarCollapse" aria-expanded="false" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse order-3" id="navbarCollapse">
          <ul class="navbar-nav">
            <li class="nav-item">
              <a class="nav-link" href="#" role="button" @click.prevent="toggleSidebar">
                <i class="bi bi-list"></i>
              </a>
            </li>
            <li class="nav-item d-none d-md-block">
              <router-link to="/admin" class="nav-link">Dashboard</router-link>
            </li>
          </ul>
        </div>
        <div class="order-md-last ms-auto">
          <ul class="navbar-nav">
            <li class="nav-item">
              <div class="dropdown">
                <button class="btn btn-link nav-link dropdown-toggle" type="button" @click="dropdownOpen = !dropdownOpen" style="text-decoration: none;">
                  <i class="bi bi-person-circle"></i>
                  <span class="d-none d-md-inline ms-2">{{ authStore.userName || 'Admin' }}</span>
                </button>
                <ul class="dropdown-menu" :class="{ 'show': dropdownOpen }" @click.outside="dropdownOpen = false">
                  <li><span class="dropdown-item-text"><strong>{{ authStore.userName }}</strong></span></li>
                  <li><small class="dropdown-item-text text-muted d-block">{{ authStore.userRole }}</small></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><a class="dropdown-item" href="#" @click.prevent="handleGoHome"><i class="bi bi-house me-2"></i>View Frontend</a></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><a class="dropdown-item text-danger" href="#" @click.prevent="handleLogout"><i class="bi bi-box-arrow-right me-2"></i>Logout</a></li>
                </ul>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <!-- Sidebar -->
    <aside class="main-sidebar sidebar-dark-primary elevation-4">
      <a href="/admin" class="brand-link">
        <span class="brand-text font-weight-light">Admin Panel</span>
      </a>
      <div class="sidebar">
        <nav class="mt-2">
          <ul class="nav nav-pills nav-sidebar flex-column" data-widget="treeview" role="menu">
            <li class="nav-item">
              <router-link to="/admin" class="nav-link" :class="{ active: $route.name === 'admin-dashboard' }">
                <i class="nav-icon bi bi-speedometer"></i>
                <p>Dashboard</p>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/admin/users" class="nav-link" :class="{ active: $route.name === 'admin-users' }">
                <i class="nav-icon bi bi-people"></i>
                <p>User Management</p>
              </router-link>
            </li>
            <li class="nav-item">
              <a href="#" class="nav-link" @click.prevent="handleGoHome">
                <i class="nav-icon bi bi-house"></i>
                <p>Frontend Home</p>
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </aside>

    <!-- Content Wrapper -->
    <div class="content-wrapper">
      <!-- Content Header -->
      <div class="content-header">
        <div class="container-fluid">
          <div class="row mb-2">
            <div class="col-sm-6">
              <h1 class="m-0">Admin Dashboard</h1>
            </div>
          </div>
        </div>
      </div>

      <!-- Main content -->
      <section class="content">
        <div class="container-fluid">
          <router-view />
        </div>
      </section>
    </div>

    <!-- Footer -->
    <footer class="main-footer">
      <strong>Laravel Vue Starter Kit</strong>
      <div class="float-end d-none d-sm-inline-block">
        <b>Laravel 12</b> + <b>Vue 3</b> + <b>AdminLTE 4</b>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'vue3-toastify'

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()
const dropdownOpen = ref(false)

// Initialize AdminLTE and handle sidebar toggle
onMounted(() => {
  // Add the main wrapper classes for AdminLTE layout
  document.body.classList.add('layout-fixed', 'sidebar-mini')
})

onBeforeUnmount(() => {
  document.body.classList.remove('layout-fixed', 'sidebar-mini', 'sidebar-collapse')
})

function toggleSidebar() {
  document.body.classList.toggle('sidebar-collapse')
}

async function handleLogout() {
  await authStore.logout()
  toast.success('Logged out successfully')
  router.push({ name: 'login' })
}

function handleGoHome() {
  dropdownOpen.value = false
  router.push({ name: 'home' })
}
</script>

<style scoped>
/* Scoped overrides are unnecessary — AdminLTE CSS is loaded globally. */
</style>



<style scoped>
.dropdown {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  z-index: 1000;
  display: none;
  min-width: 160px;
  padding: 0.5rem 0;
  margin-top: 0.125rem;
  background-color: #fff;
  border: 1px solid rgba(0, 0, 0, 0.15);
  border-radius: 0.25rem;
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.175);
}

.dropdown-menu.show {
  display: block;
}

.dropdown-item {
  display: block;
  width: 100%;
  padding: 0.5rem 1rem;
  clear: both;
  color: #212529;
  text-align: inherit;
  white-space: nowrap;
  background-color: transparent;
  border: 0;
  cursor: pointer;
  text-decoration: none;
}

.dropdown-item:hover,
.dropdown-item:focus {
  color: #16213e;
  background-color: #e9ecef;
}

.dropdown-item.text-danger {
  color: #dc3545 !important;
}

.dropdown-item.text-danger:hover {
  background-color: #f8d7da;
}

.dropdown-divider {
  height: 0;
  margin: 0.5rem 0;
  overflow: hidden;
  border-top: 1px solid #e9ecef;
}

.dropdown-item-text {
  display: block;
  padding: 0.5rem 1rem;
  color: #212529;
}

.btn-link {
  color: inherit;
  background: none;
  border: none;
  padding: 0;
  font-size: inherit;
  line-height: inherit;
  cursor: pointer;
}

.nav-link {
  cursor: pointer;
}
</style>
