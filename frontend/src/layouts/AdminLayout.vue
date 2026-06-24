<template>
  <div class="admin-layout">
    <!-- Mobile Hamburger & Header -->
    <header class="admin-header">
      <div class="header-content">
        <button class="sidebar-toggle" @click="toggleSidebar" type="button" aria-label="Toggle sidebar">
          <i class="bi bi-list"></i>
        </button>
        <div class="header-title">Admin Dashboard</div>
        <div class="header-actions">
          <div class="user-menu">
            <button class="btn-user" @click="toggleDropdown" type="button" aria-label="User menu">
              <i class="bi bi-person-circle"></i>
              <span class="d-none d-sm-inline ms-2">{{ authStore.userName }}</span>
              <i class="bi bi-chevron-down ms-1"></i>
            </button>
            <div v-if="dropdownOpen" class="user-dropdown">
              <a href="#" @click.prevent="handleProfileClick">
                <i class="bi bi-person me-2"></i>Profile
              </a>
              <a href="#" @click.prevent="handleSettingsClick">
                <i class="bi bi-gear me-2"></i>Settings
              </a>
              <a href="#" @click.prevent="handleFrontendClick">
                <i class="bi bi-house me-2"></i>View Frontend
              </a>
              <hr>
              <a href="#" @click.prevent="handleLogoutClick" class="logout">
                <i class="bi bi-box-arrow-right me-2"></i>Logout
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Sidebar Overlay (Mobile) -->
    <div class="sidebar-overlay" v-if="sidebarOpen" @click="closeSidebar"></div>

    <!-- Sidebar -->
    <aside class="admin-sidebar" :class="{ 'open': sidebarOpen }">
      <div class="sidebar-header">
        <div class="logo">
          <i class="bi bi-speedometer2"></i>
          <span>Admin Panel</span>
        </div>
        <button class="sidebar-close" @click="closeSidebar">
          <i class="bi bi-x"></i>
        </button>
      </div>

      <nav class="sidebar-nav">
        <router-link 
          to="/admin" 
          class="nav-item"
          :class="{ active: $route.name === 'admin-dashboard' }"
          @click="closeSidebar"
        >
          <i class="bi bi-speedometer"></i>
          <span>Dashboard</span>
        </router-link>
        <router-link 
          to="/admin/users" 
          class="nav-item"
          :class="{ active: $route.name === 'admin-users' }"
          @click="closeSidebar"
        >
          <i class="bi bi-people"></i>
          <span>User Management</span>
        </router-link>

        <!-- ── GraphQL section ─────────────────────────── -->
        <div class="nav-section-label">GraphQL</div>

        <router-link
          to="/admin/graphql/users"
          class="nav-item"
          :class="{ active: $route.name === 'graphql-users' }"
          @click="closeSidebar"
        >
          <i class="bi bi-people-fill text-primary"></i>
          <span>Users</span>
        </router-link>
        <router-link
          to="/admin/graphql/posts"
          class="nav-item"
          :class="{ active: $route.name === 'graphql-posts' }"
          @click="closeSidebar"
        >
          <i class="bi bi-file-richtext-fill text-success"></i>
          <span>Posts</span>
        </router-link>
        <router-link
          to="/admin/graphql/comments"
          class="nav-item"
          :class="{ active: $route.name === 'graphql-comments' }"
          @click="closeSidebar"
        >
          <i class="bi bi-chat-dots-fill text-warning"></i>
          <span>Comments</span>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <a href="#" @click.prevent="handleFrontendClick" class="nav-item">
          <i class="bi bi-house"></i>
          <span>View Frontend</span>
        </a>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="admin-main">
      <div class="container-fluid">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import { toast } from 'vue3-toastify'

const authStore = useAuthStore()
const router = useRouter()

const sidebarOpen = ref(false)
const dropdownOpen = ref(false)

// Toggle sidebar
function toggleSidebar() {
  sidebarOpen.value = !sidebarOpen.value
}

// Close sidebar
function closeSidebar() {
  sidebarOpen.value = false
}

// Toggle dropdown
function toggleDropdown() {
  console.log('toggleDropdown called, current:', dropdownOpen.value)
  dropdownOpen.value = !dropdownOpen.value
  console.log('after toggle:', dropdownOpen.value)
}

// Close dropdown
function closeDropdown() {
  dropdownOpen.value = false
}

// Handle profile click
function handleProfileClick() {
  closeDropdown()
}

// Handle settings click
function handleSettingsClick() {
  closeDropdown()
}

// Handle frontend click
function handleFrontendClick() {
  closeSidebar()
  closeDropdown()
  router.push({ name: 'home' })
}

// Handle logout click
async function handleLogoutClick() {
  closeDropdown()
  try {
    await authStore.logout()
    toast.success('Logged out successfully')
    router.push({ name: 'login' })
  } catch (error) {
    console.error('Logout error:', error)
    toast.error('Logout failed')
  }
}

// Close dropdown when clicking outside
function handleDocumentClick(event) {
  const userMenu = document.querySelector('.user-menu')
  if (userMenu && !userMenu.contains(event.target)) {
    closeDropdown()
  }
}

// Handle escape key
function handleEscapeKey(event) {
  if (event.key === 'Escape') {
    closeDropdown()
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
  document.addEventListener('keydown', handleEscapeKey)
})

onUnmounted(() => {
  document.removeEventListener('click', handleDocumentClick)
  document.removeEventListener('keydown', handleEscapeKey)
})
</script>

<style scoped>
:root {
  --primary: #0d6efd;
  --sidebar-bg: #f8f9fa;
  --sidebar-text: #333;
  --header-bg: #fff;
  --header-border: #dee2e6;
  --transition: all 0.3s ease;
}

.admin-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f5f5f5;
}

/* Header */
.admin-header {
  background-color: var(--header-bg);
  border-bottom: 1px solid var(--header-border);
  padding: 0 1rem;
  height: 60px;
  display: flex;
  align-items: center;
  z-index: 1000;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: visible;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 1rem;
  overflow: visible;
}

.sidebar-toggle {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: var(--sidebar-text);
  cursor: pointer;
  padding: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: var(--transition);
  min-width: 44px;
  min-height: 44px;
  flex-shrink: 0;
}

.sidebar-toggle:hover {
  color: var(--primary);
  background-color: #f0f0f0;
}

.sidebar-toggle:active {
  background-color: #e0e0e0;
}

.header-title {
  font-weight: 600;
  font-size: 1.1rem;
  color: var(--sidebar-text);
  flex: 1;
}

.header-actions {
  position: relative;
  overflow: visible;
}

.btn-user {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--sidebar-text);
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  padding: 0.5rem 0.75rem;
  border-radius: 4px;
  transition: var(--transition);
  white-space: nowrap;
}

.btn-user:hover {
  background-color: #f0f0f0;
  color: var(--primary);
}

.btn-user:active,
.btn-user:focus {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

/* User Menu */
.user-menu {
  position: relative;
}

.user-dropdown {
  position: fixed;
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  min-width: 200px;
  z-index: 2000;
  top: auto;
  right: 20px;
  margin-top: 8px;
}

.user-dropdown a {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  color: #333;
  text-decoration: none;
  border: none;
  background: none;
  text-align: left;
  cursor: pointer;
  width: 100%;
  font-size: 14px;
}

.user-dropdown a:hover {
  background-color: #f5f5f5;
}

.user-dropdown a.logout {
  color: #dc3545;
}

.user-dropdown a.logout:hover {
  background-color: #fff5f5;
}

.user-dropdown hr {
  margin: 4px 0;
  border: none;
  border-top: 1px solid #eee;
}

/* Sidebar */
.admin-sidebar {
  position: fixed;
  left: 0;
  top: 60px;
  width: 250px;
  height: calc(100vh - 60px);
  background-color: var(--sidebar-bg);
  border-right: 1px solid var(--header-border);
  display: flex;
  flex-direction: column;
  transition: var(--transition);
  z-index: 999;
  overflow-y: auto;
}

@media (max-width: 768px) {
  .admin-sidebar {
    position: fixed;
    left: -250px;
    top: 60px;
    height: calc(100vh - 60px);
    box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  }

  .admin-sidebar.open {
    left: 0;
  }
}

.sidebar-header {
  padding: 1.5rem 1rem;
  border-bottom: 1px solid var(--header-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  font-size: 1.1rem;
  color: var(--primary);
}

.logo i {
  font-size: 1.5rem;
}

.sidebar-close {
  display: none;
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: var(--sidebar-text);
}

@media (max-width: 768px) {
  .sidebar-close {
    display: block;
  }
}

.sidebar-nav {
  flex: 1;
  padding: 1rem 0;
  display: flex;
  flex-direction: column;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: var(--sidebar-text);
  text-decoration: none;
  transition: var(--transition);
  border-left: 3px solid transparent;
  font-size: 0.95rem;
}

.nav-item:hover {
  background-color: #e9ecef;
  color: var(--primary);
  border-left-color: var(--primary);
}

.nav-item.active {
  background-color: #e9ecef;
  color: var(--primary);
  border-left-color: var(--primary);
  font-weight: 600;
}

.nav-item i {
  font-size: 1.2rem;
  min-width: 1.5rem;
}

.nav-section-label {
  padding: 1.1rem 1rem 0.3rem;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #999;
}

.sidebar-footer {
  padding: 1rem 0;
  border-top: 1px solid var(--header-border);
}

.sidebar-footer .nav-item {
  margin: 0;
  border-left: 3px solid transparent;
}

/* Sidebar Overlay */
.sidebar-overlay {
  position: fixed;
  top: 60px;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 998;
  display: none;
}

@media (max-width: 768px) {
  .sidebar-overlay {
    display: block;
  }
}

/* Main Content */
.admin-main {
  margin-left: 250px;
  margin-top: 60px;
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

@media (max-width: 768px) {
  .admin-main {
    margin-left: 0;
    padding: 1.5rem 1rem;
  }
}

/* Scrollbar styling */
.admin-sidebar::-webkit-scrollbar,
.admin-main::-webkit-scrollbar {
  width: 6px;
}

.admin-sidebar::-webkit-scrollbar-track,
.admin-main::-webkit-scrollbar-track {
  background: transparent;
}

.admin-sidebar::-webkit-scrollbar-thumb,
.admin-main::-webkit-scrollbar-thumb {
  background: #bbb;
  border-radius: 3px;
}

.admin-sidebar::-webkit-scrollbar-thumb:hover,
.admin-main::-webkit-scrollbar-thumb:hover {
  background: #999;
}
</style>
