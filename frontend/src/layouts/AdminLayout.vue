<template>
  <!--begin::App Wrapper-->
  <div class="app-wrapper">
    <!-- Click-to-close overlay shown on mobile when sidebar is open -->
    <div class="sidebar-overlay" @click="closeSidebar"></div>
    <!--begin::Header-->
    <nav class="app-header navbar navbar-expand bg-body">
      <!--begin::Container-->
      <div class="container-fluid">
        <!--begin::Start Navbar Links-->
        <ul class="navbar-nav">
          <li class="nav-item">
            <a class="nav-link" data-lte-toggle="sidebar" href="#" role="button" aria-label="Toggle sidebar">
              <i class="bi bi-list"></i>
            </a>
          </li>
          <li class="nav-item d-none d-md-block">
            <router-link to="/admin" class="nav-link">
              <i class="bi bi-grid-1x2 me-1"></i>Dashboard
            </router-link>
          </li>
        </ul>
        <!--end::Start Navbar Links-->

        <!--begin::End Navbar Links-->
        <ul class="navbar-nav ms-auto">
          <!--begin::User Menu Dropdown-->
          <li class="nav-item dropdown">
            <a class="nav-link" data-bs-toggle="dropdown" href="#">
              <i class="bi bi-person-circle me-1"></i>
              <span class="d-none d-md-inline">{{ authStore.userName || 'Admin' }}</span>
            </a>
            <div class="dropdown-menu dropdown-menu-lg dropdown-menu-end">
              <span class="dropdown-item-text">
                <strong>{{ authStore.userName }}</strong>
                <br />
                <small class="text-secondary text-capitalize">
                  <i class="bi bi-shield-lock me-1"></i>{{ authStore.userRole }}
                </small>
              </span>
              <div class="dropdown-divider"></div>
              <a href="#" class="dropdown-item" @click.prevent="goToHome">
                <i class="bi bi-house me-2"></i>View Frontend
              </a>
              <div class="dropdown-divider"></div>
              <a href="#" class="dropdown-item text-danger" @click.prevent="handleLogout">
                <i class="bi bi-box-arrow-right me-2"></i>Logout
              </a>
            </div>
          </li>
          <!--end::User Menu Dropdown-->
        </ul>
        <!--end::End Navbar Links-->
      </div>
      <!--end::Container-->
    </nav>
    <!--end::Header-->

    <!--begin::Sidebar-->
    <aside class="app-sidebar bg-body-secondary shadow" data-bs-theme="dark">
      <!--begin::Sidebar Brand-->
      <div class="sidebar-brand">
        <a href="/admin" class="brand-link">
          <i class="bi bi-speedometer2 brand-image opacity-75 fs-3 me-2"></i>
          <span class="brand-text fw-light">Admin Panel</span>
        </a>
      </div>
      <!--end::Sidebar Brand-->

      <!--begin::Sidebar Wrapper-->
      <div class="sidebar-wrapper">
        <nav class="mt-2" aria-label="Main navigation">
          <!--begin::Sidebar Menu-->
          <ul class="nav sidebar-menu flex-column" data-lte-toggle="treeview" data-accordion="false">
            <li class="nav-item">
              <router-link to="/admin" class="nav-link" active-class="active">
                <i class="nav-icon bi bi-speedometer"></i>
                <p>Dashboard</p>
              </router-link>
            </li>
            <li class="nav-item">
              <router-link to="/admin/users" class="nav-link" active-class="active">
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
          <!--end::Sidebar Menu-->
        </nav>
      </div>
      <!--end::Sidebar Wrapper-->
    </aside>
    <!--end::Sidebar-->

    <!--begin::Content Wrapper-->
    <div class="app-wrapper">
      <main class="app-content">
        <!--begin::Content Header-->
        <section class="app-content-header">
          <div class="container-fluid">
            <div class="row mb-2">
              <div class="col-sm-6">
                <h1 class="m-0">
                  <slot name="header">Dashboard</slot>
                </h1>
              </div>
            </div>
          </div>
        </section>
        <!--end::Content Header-->

        <!--begin::Main Content-->
        <section class="app-content">
          <div class="container-fluid">
            <router-view />
          </div>
        </section>
        <!--end::Main Content-->
      </main>
    </div>
    <!--end::Content Wrapper-->

    <!--begin::Footer-->
    <footer class="app-footer">
      <strong>Laravel Vue Starter Kit</strong>
      <div class="float-end d-none d-sm-inline">
        Laravel 12 + Vue 3 + AdminLTE 4
      </div>
    </footer>
    <!--end::Footer-->
  </div>
  <!--end::App Wrapper-->
</template>

<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import { toast } from 'vue3-toastify'

const authStore = useAuthStore()
const router = useRouter()

/**
 * AdminLTE v4 initializes its sidebar/treeview widgets inside a
 * `DOMContentLoaded` callback (direct element binding, not delegation).
 * In a Vue SPA the admin layout is mounted AFTER DOMContentLoaded — so
 * AdminLTE's auto-init never finds the toggle button, leaving the sidebar
 * unresponsive and (because init() never runs) collapsed/mobile on desktop.
 *
 * Fix: we replicate AdminLTE's tiny body-class logic here on mount:
 *   - desktop (>992px): remove `sidebar-collapse` (sidebar stays visible)
 *   - mobile (<=992px): add `sidebar-collapse` (hidden, toggled by hamburger)
 * The hamburger calls toggleSidebar(); we bind the resize listener too.
 */
const ADMIN_BODY_CLASSES = ['layout-fixed', 'sidebar-expand-lg', 'bg-body-tertiary']
const SIDEBAR_BREAKPOINT = 992

function isMobile() {
  return window.innerWidth <= SIDEBAR_BREAKPOINT
}

function applySidebarState() {
  if (isMobile()) {
    document.body.classList.add('sidebar-collapse')
    document.body.classList.remove('sidebar-open')
  } else {
    document.body.classList.remove('sidebar-collapse', 'sidebar-open')
  }
}

function toggleSidebar() {
  if (isMobile()) {
    // On mobile we open/close via the `sidebar-open` class
    document.body.classList.toggle('sidebar-open')
  } else {
    document.body.classList.toggle('sidebar-collapse')
  }
}

function closeSidebar() {
  document.body.classList.remove('sidebar-open')
}

function onSidebarToggleClick(event) {
  event.preventDefault()
  toggleSidebar()
}

function onResize() {
  applySidebarState()
}

onMounted(() => {
  document.body.classList.add(...ADMIN_BODY_CLASSES)
  applySidebarState()

  // Bind the hamburger button(s). Use a small nextTick-free approach: the
  // button is in this component's template which is mounted now.
  document.querySelectorAll('[data-lte-toggle="sidebar"]').forEach((btn) => {
    btn.addEventListener('click', onSidebarToggleClick)
  })
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  document.querySelectorAll('[data-lte-toggle="sidebar"]').forEach((btn) => {
    btn.removeEventListener('click', onSidebarToggleClick)
  })
  window.removeEventListener('resize', onResize)
  document.body.classList.remove(...ADMIN_BODY_CLASSES, 'sidebar-collapse', 'sidebar-open')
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


