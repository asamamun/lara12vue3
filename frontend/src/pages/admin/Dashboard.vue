<template>
  <div>
    <!-- Stats Cards -->
    <div class="row">
      <div class="col-lg-3 col-6" v-for="stat in stats" :key="stat.title">
        <div class="small-box" :class="`text-bg-${stat.color}`">
          <div class="inner">
            <h3>{{ stat.value }}</h3>
            <p>{{ stat.title }}</p>
          </div>
          <i class="small-box-icon" :class="stat.icon"></i>
          <a href="#" class="small-box-footer">
            More info <i class="bi bi-arrow-right ms-1"></i>
          </a>
        </div>
      </div>
    </div>

    <!-- Quick Actions & Info -->
    <div class="row mt-4">
      <div class="col-lg-8">
        <div class="card">
          <div class="card-header border-0">
            <h3 class="card-title">
              <i class="bi bi-lightning-charge me-1"></i> Quick Actions
            </h3>
          </div>
          <div class="card-body">
            <div class="row">
              <div class="col-md-4 col-sm-6 mb-3">
                <router-link to="/admin/users" class="btn btn-primary w-100 py-3">
                  <i class="bi bi-people me-2"></i>Manage Users
                </router-link>
              </div>
              <div class="col-md-4 col-sm-6 mb-3">
                <a href="#" class="btn btn-success w-100 py-3">
                  <i class="bi bi-bar-chart me-2"></i>View Reports
                </a>
              </div>
              <div class="col-md-4 col-sm-6 mb-3">
                <a href="#" class="btn btn-warning w-100 py-3">
                  <i class="bi bi-gear me-2"></i>Settings
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-lg-4">
        <div class="card">
          <div class="card-header border-0">
            <h3 class="card-title">
              <i class="bi bi-info-circle me-1"></i> System Info
            </h3>
          </div>
          <div class="card-body">
            <ul class="list-unstyled mb-0">
              <li class="py-2 border-bottom">
                <strong>Backend:</strong> Laravel 12
              </li>
              <li class="py-2 border-bottom">
                <strong>Frontend:</strong> Vue 3 + Vite
              </li>
              <li class="py-2 border-bottom">
                <strong>PHP:</strong> 8.2
              </li>
              <li class="py-2 border-bottom">
                <strong>Auth:</strong> Laravel Sanctum
              </li>
              <li class="py-2">
                <strong>UI:</strong> AdminLTE 4 + Bootstrap 5.3
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- Welcome -->
    <div class="row mt-4">
      <div class="col-12">
        <div class="card">
          <div class="card-header border-0">
            <h3 class="card-title">
              <i class="bi bi-clock-history me-1"></i> Welcome, {{ authStore.userName }}
            </h3>
          </div>
          <div class="card-body">
            <p class="text-muted mb-0">
              This is your admin dashboard. Use the sidebar to navigate between the dashboard
              and user management. You can create new users, assign roles, and manage existing accounts.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import api from '@/api/axios'

const authStore = useAuthStore()

const stats = ref([
  { title: 'Total Users', value: '-', icon: 'bi bi-people-fill', color: 'info' },
  { title: 'Admins', value: '-', icon: 'bi bi-shield-fill-check', color: 'danger' },
  { title: 'Managers', value: '-', icon: 'bi bi-person-badge-fill', color: 'warning' },
  { title: 'Regular Users', value: '-', icon: 'bi bi-person-fill', color: 'success' },
])

async function fetchStats() {
  try {
    const response = await api.get('/api/admin/users?per_page=1000')
    const users = response.data.data || response.data
    stats.value[0].value = users.length
    stats.value[1].value = users.filter(u => u.role === 'admin').length
    stats.value[2].value = users.filter(u => u.role === 'manager').length
    stats.value[3].value = users.filter(u => u.role === 'user').length
  } catch {
    // Stats will show '-' if fetch fails
  }
}

onMounted(() => {
  fetchStats()
})
</script>
