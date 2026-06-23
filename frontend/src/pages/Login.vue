<template>
  <div class="card shadow-sm border-0">
    <div class="card-body p-4">
      <h3 class="card-title text-center mb-4">
        <i class="fas fa-sign-in-alt me-2 text-primary"></i>Login
      </h3>
      <form @submit.prevent="handleLogin">
        <!-- Email -->
        <div class="mb-3">
          <label for="email" class="form-label">Email Address</label>
          <div class="input-group">
            <span class="input-group-text"><i class="fas fa-envelope"></i></span>
            <input type="email" class="form-control" id="email" v-model="form.email"
                   placeholder="Enter your email" required autofocus
                   :class="{ 'is-invalid': errors.email }" />
            <div v-if="errors.email" class="invalid-feedback">{{ errors.email[0] }}</div>
          </div>
        </div>

        <!-- Password -->
        <div class="mb-3">
          <label for="password" class="form-label">Password</label>
          <div class="input-group">
            <span class="input-group-text"><i class="fas fa-lock"></i></span>
            <input type="password" class="form-control" id="password" v-model="form.password"
                   placeholder="Enter your password" required
                   :class="{ 'is-invalid': errors.password }" />
            <div v-if="errors.password" class="invalid-feedback">{{ errors.password[0] }}</div>
          </div>
        </div>

        <!-- Login Button -->
        <button type="submit" class="btn btn-primary w-100 mb-3" :disabled="authStore.loading">
          <span v-if="authStore.loading" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="fas fa-sign-in-alt me-2"></i>Login
        </button>

        <!-- General Error -->
        <div v-if="errors.message" class="alert alert-danger py-2">
          {{ errors.message }}
        </div>
      </form>

      <p class="text-center text-muted mb-0">
        Don't have an account?
        <router-link to="/register">Register here</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { toast } from 'vue3-toastify'

const authStore = useAuthStore()
const router = useRouter()

const form = reactive({
  email: '',
  password: '',
})

const errors = reactive({
  email: null,
  password: null,
  message: null,
})

function clearErrors() {
  errors.email = null
  errors.password = null
  errors.message = null
}

async function handleLogin() {
  clearErrors()

  try {
    await authStore.login({
      email: form.email,
      password: form.password,
    })

    toast.success(`Welcome back, ${authStore.userName}!`)

    if (authStore.isAdmin) {
      router.push({ name: 'admin-dashboard' })
    } else {
      router.push({ name: 'home' })
    }
  } catch (error) {
    if (error.response?.status === 422) {
      const data = error.response.data.errors
      if (data.email) errors.email = data.email
      if (data.password) errors.password = data.password
    } else if (error.response?.status === 401) {
      errors.message = 'Invalid credentials. Please check your email and password.'
    } else {
      toast.error('Something went wrong. Please try again.')
    }
  }
}
</script>
