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
              <a class="nav-link" data-bs-toggle="sidebar" href="#" role="button">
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
            <li class="nav-item dropdown">
              <a class="nav-link dropdown-toggle" href="#" id="navbarDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                <i class="bi bi-person-circle"></i>
                <span class="d-none d-md-inline ms-2">{{ authStore.userName || 'Admin' }}</span>
              </a>
              <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="navbarDropdown">
                <li><span class="dropdown-item-text"><strong>{{ authStore.userName }}</strong></span></li>
                <li><small class="dropdown-item-text text-muted">{{ authStore.userRole }}</small></li>
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item" href="#" @click.prevent="goToHome"><i class="bi bi-house me-2"></i>View Frontend</a></li>
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item text-danger" href="#" @click.prevent="handleLogout"><i class="bi bi-box-arrow-right me-2"></i>Logout</a></li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <!-- Sidebar -->
    <aside class="main-sidebar sidebar-dark-primary elevation-4">
      <a href="/admin" class="brand-link">
        <img src="https://via.placeholder.com/30" alt="Logo" class="brand-image img-circle elevation-3">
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
              <a href="#" class="nav-link" @click.prevent="goToHome">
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
import { onMounted, onBeforeUnmount } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'vue3-toastify'

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()

// Initialize AdminLTE and handle sidebar toggle
onMounted(() => {
  // Add the main wrapper classes for AdminLTE layout
  document.body.classList.add('layout-fixed', 'sidebar-mini')

  // Handle sidebar toggle button
  const sidebarToggle = document.querySelector('[data-bs-toggle="sidebar"]')
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', (e) => {
      e.preventDefault()
      document.body.classList.toggle('sidebar-collapse')
    })
  }
})

onBeforeUnmount(() => {
  document.body.classList.remove('layout-fixed', 'sidebar-mini', 'sidebar-collapse')
})

async function handleLogout() {
  await authStore.logout()
  toast.success('Logged out successfully')
  router.push({ name: 'login' })
}

function goToHome() {
  router.push({ name: 'home' })
}
</script>

<style scoped>
/* Scoped overrides are unnecessary — AdminLTE CSS is loaded globally. */
</style>


