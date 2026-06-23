<template>
  <div class="admin-dashboard">
    <!-- Welcome Banner -->
    <div class="welcome-banner mb-4">
      <h1>Welcome, <strong>{{ authStore.userName }}</strong></h1>
      <p class="text-muted mb-0">Here's an overview of your system</p>
    </div>

    <!-- Stats Cards -->
    <div class="row g-3 mb-4">
      <div class="col-md-6 col-lg-3" v-for="stat in stats" :key="stat.title">
        <div class="stat-card" :class="`stat-${stat.color}`">
          <div class="stat-icon">
            <i :class="stat.icon"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-title">{{ stat.title }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions & Info -->
    <div class="row g-3 mb-4">
      <div class="col-lg-8">
        <div class="card">
          <div class="card-header bg-light">
            <h5 class="card-title mb-0">
              <i class="bi bi-lightning-charge me-2"></i>Quick Actions
            </h5>
          </div>
          <div class="card-body">
            <div class="row g-2">
              <div class="col-md-4 col-sm-6">
                <router-link to="/admin/users" class="btn btn-primary w-100 py-3">
                  <i class="bi bi-people me-2"></i>Manage Users
                </router-link>
              </div>
              <div class="col-md-4 col-sm-6">
                <a href="#" class="btn btn-success w-100 py-3">
                  <i class="bi bi-bar-chart me-2"></i>Reports
                </a>
              </div>
              <div class="col-md-4 col-sm-6">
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
          <div class="card-header bg-light">
            <h5 class="card-title mb-0">
              <i class="bi bi-info-circle me-2"></i>System Info
            </h5>
          </div>
          <div class="card-body">
            <ul class="list-unstyled mb-0">
              <li class="py-2 border-bottom">
                <strong>Backend:</strong> Laravel 12
              </li>
              <li class="py-2 border-bottom">
                <strong>Frontend:</strong> Vue 3
                </li>
              <li class="py-2 border-bottom">
                <strong>PHP:</strong> 8.2
              </li>
              <li class="py-2 border-bottom">
                <strong>Auth:</strong> Sanctum
              </li>
              <li class="py-2">
                <strong>UI:</strong> Bootstrap 5.3
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- Latest Activity -->
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header bg-light">
            <h5 class="card-title mb-0">
              <i class="bi bi-clock-history me-2"></i>System Status
            </h5>
          </div>
          <div class="card-body">
            <p class="text-muted mb-0">
              Your admin dashboard is ready. Use the sidebar to navigate between sections.
              Manage users, view reports, and configure settings from here.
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
  { title: 'Total Users', value: '-', icon: 'bi bi-people-fill', color: 'blue' },
  { title: 'Admins', value: '-', icon: 'bi bi-shield-fill-check', color: 'red' },
  { title: 'Managers', value: '-', icon: 'bi bi-person-badge-fill', color: 'orange' },
  { title: 'Regular Users', value: '-', icon: 'bi bi-person-fill', color: 'green' },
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

<style scoped>
.admin-dashboard {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.welcome-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem;
  border-radius: 8px;
}

.welcome-banner h1 {
  margin-bottom: 0.5rem;
  font-size: 1.75rem;
}

.welcome-banner p {
  color: rgba(255, 255, 255, 0.8) !important;
}

/* Stat Cards */
.stat-card {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  border-left: 4px solid transparent;
}

.stat-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.stat-card.stat-blue {
  border-left-color: #0d6efd;
}

.stat-card.stat-blue .stat-icon {
  color: #0d6efd;
}

.stat-card.stat-red {
  border-left-color: #dc3545;
}

.stat-card.stat-red .stat-icon {
  color: #dc3545;
}

.stat-card.stat-orange {
  border-left-color: #fd7e14;
}

.stat-card.stat-orange .stat-icon {
  color: #fd7e14;
}

.stat-card.stat-green {
  border-left-color: #198754;
}

.stat-card.stat-green .stat-icon {
  color: #198754;
}

.stat-icon {
  font-size: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 8px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: #333;
}

.stat-title {
  font-size: 0.875rem;
  color: #666;
  margin-top: 0.25rem;
}

/* Cards */
.card {
  border: 1px solid #dee2e6;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.card-header {
  border-bottom: 1px solid #dee2e6;
  padding: 1rem;
}

.card-body {
  padding: 1.5rem;
}

.card-title {
  color: #333;
  font-weight: 600;
}

/* Buttons */
.btn {
  border-radius: 6px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

/* Responsive */
@media (max-width: 768px) {
  .welcome-banner {
    padding: 1.5rem;
  }

  .welcome-banner h1 {
    font-size: 1.5rem;
  }

  .stat-card {
    padding: 1rem;
  }

  .stat-icon {
    width: 2.5rem;
    height: 2.5rem;
    font-size: 1.5rem;
  }

  .stat-value {
    font-size: 1.5rem;
  }

  .card-body {
    padding: 1rem;
  }
}
</style>
