<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-lg-8">
        <h1 class="fw-bold mb-4">
          <i class="fas fa-info-circle text-primary me-2"></i>About
        </h1>
        <div class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <h4 class="fw-bold mb-3">Laravel Vue Starter Kit</h4>
            <p class="text-muted">
              This starter kit provides a solid foundation for building web applications with
              <strong>Laravel 12</strong> on the backend and <strong>Vue 3</strong> on the frontend.
              It comes pre-configured with everything you need to jumpstart your next project.
            </p>

            <h5 class="fw-bold mt-4 mb-3">What's Included</h5>
            <ul class="list-group list-group-flush">
              <li class="list-group-item">
                <i class="fas fa-check text-success me-2"></i>
                <strong>Authentication</strong> — Sanctum SPA cookie-based auth with login, register, logout
              </li>
              <li class="list-group-item">
                <i class="fas fa-check text-success me-2"></i>
                <strong>Role-Based Access</strong> — Admin, Manager, and User roles with middleware protection
              </li>
              <li class="list-group-item">
                <i class="fas fa-check text-success me-2"></i>
                <strong>Admin Dashboard</strong> — AdminLTE-powered dashboard with user management CRUD
              </li>
              <li class="list-group-item">
                <i class="fas fa-check text-success me-2"></i>
                <strong>State Management</strong> — Pinia store for reactive auth state
              </li>
              <li class="list-group-item">
                <i class="fas fa-check text-success me-2"></i>
                <strong>UI Framework</strong> — Bootstrap 5.3 for responsive layouts
              </li>
              <li class="list-group-item">
                <i class="fas fa-check text-success me-2"></i>
                <strong>Notifications</strong> — Toastify for user-friendly toast messages
              </li>
              <li class="list-group-item">
                <i class="fas fa-check text-success me-2"></i>
                <strong>API Structure</strong> — Clean RESTful API routes with proper controllers
              </li>
            </ul>

            <h5 class="fw-bold mt-4 mb-3">How to Use</h5>
            <ol>
              <li class="mb-2">Clone the repository</li>
              <li class="mb-2">Run <code>composer install</code> in the <code>backend/</code> directory</li>
              <li class="mb-2">Run <code>npm install</code> in the <code>frontend/</code> directory</li>
              <li class="mb-2">Configure your <code>.env</code> file and run <code>php artisan migrate --seed</code></li>
              <li class="mb-2">Start the backend: <code>php artisan serve</code></li>
              <li class="mb-2">Start the frontend: <code>npm run dev</code></li>
              <li>Login with seeded users (admin@example.com, manager@example.com, user@example.com)</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
</script>
