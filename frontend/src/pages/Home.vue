<template>
  <div>
    <!-- Hero Section -->
    <section class="bg-primary text-white py-5">
      <div class="container">
        <div class="row align-items-center">
          <div class="col-lg-6">
            <h1 class="display-4 fw-bold mb-3">
              Laravel 12 + Vue 3
              <br />Starter Kit
            </h1>
            <p class="lead mb-4">
              A production-ready starter kit with Sanctum SPA authentication,
              role-based access control, Bootstrap 5.3 UI, and AdminLTE dashboard.
            </p>
            <div class="d-flex gap-3" v-if="!authStore.isAuthenticated">
              <router-link to="/register" class="btn btn-light btn-lg">
                <i class="fas fa-rocket me-2"></i>Get Started
              </router-link>
              <router-link to="/login" class="btn btn-outline-light btn-lg">
                <i class="fas fa-sign-in-alt me-2"></i>Login
              </router-link>
            </div>
            <div v-else>
              <router-link to="/about" class="btn btn-light btn-lg">
                <i class="fas fa-arrow-right me-2"></i>Explore
              </router-link>
            </div>
          </div>
          <div class="col-lg-6 text-center mt-4 mt-lg-0">
            <i class="fas fa-code fa-5x opacity-25"></i>
          </div>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section class="py-5 bg-light">
      <div class="container">
        <h2 class="text-center fw-bold mb-2">Features</h2>
        <p class="text-center text-muted mb-5">Everything you need to jumpstart your project</p>
        <div class="row g-4">
          <div class="col-md-4" v-for="feature in features" :key="feature.title">
            <div class="card h-100 border-0 shadow-sm text-center">
              <div class="card-body p-4">
                <div class="mb-3">
                  <i :class="feature.icon" class="fa-3x" :style="{ color: feature.color }"></i>
                </div>
                <h5 class="card-title fw-bold">{{ feature.title }}</h5>
                <p class="card-text text-muted">{{ feature.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Tech Stack Section -->
    <section class="py-5">
      <div class="container">
        <h2 class="text-center fw-bold mb-2">Tech Stack</h2>
        <p class="text-center text-muted mb-5">Built with modern, battle-tested technologies</p>
        <div class="row g-4 justify-content-center">
          <div class="col-md-2 col-4 text-center" v-for="tech in techStack" :key="tech.name">
            <div class="card border-0 shadow-sm p-3">
              <i :class="tech.icon" class="fa-2x mb-2" :style="{ color: tech.color }"></i>
              <p class="fw-bold mb-0 small">{{ tech.name }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const features = [
  {
    title: 'Sanctum Auth',
    description: 'Secure SPA cookie-based authentication with Laravel Sanctum. No tokens in localStorage.',
    icon: 'fas fa-shield-alt',
    color: '#e74c3c',
  },
  {
    title: 'Role-Based Access',
    description: 'Built-in role system with admin, manager, and user roles. Protect routes with middleware.',
    icon: 'fas fa-users-cog',
    color: '#3498db',
  },
  {
    title: 'Admin Dashboard',
    description: 'AdminLTE-powered dashboard with user management, stats cards, and full CRUD operations.',
    icon: 'fas fa-tachometer-alt',
    color: '#2ecc71',
  },
  {
    title: 'Pinia State',
    description: 'Modern state management with Pinia stores for reactive, type-safe application state.',
    icon: 'fas fa-database',
    color: '#f39c12',
  },
  {
    title: 'Bootstrap 5.3',
    description: 'Clean, responsive UI with Bootstrap 5.3 components and utility classes.',
    icon: 'fab fa-bootstrap',
    color: '#7952b3',
  },
  {
    title: 'Vue Router',
    description: 'Full client-side routing with navigation guards for auth and role protection.',
    icon: 'fas fa-route',
    color: '#42b883',
  },
]

const techStack = [
  { name: 'Laravel 12', icon: 'fab fa-laravel', color: '#ff2d20' },
  { name: 'Vue 3', icon: 'fab fa-vuejs', color: '#42b883' },
  { name: 'PHP 8.2', icon: 'fab fa-php', color: '#777bb3' },
  { name: 'Bootstrap', icon: 'fab fa-bootstrap', color: '#7952b3' },
  { name: 'Vite', icon: 'fas fa-bolt', color: '#646cff' },
  { name: 'MySQL', icon: 'fas fa-database', color: '#00758f' },
]
</script>
