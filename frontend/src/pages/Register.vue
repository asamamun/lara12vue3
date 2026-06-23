<template>
  <div class="card shadow-sm border-0">
    <div class="card-body p-4">
      <h3 class="card-title text-center mb-4">
        <i class="fas fa-user-plus me-2 text-success"></i>Register
      </h3>
      <form @submit.prevent="handleRegister">
        <!-- Name -->
        <div class="mb-3">
          <label for="name" class="form-label">Full Name</label>
          <div class="input-group">
            <span class="input-group-text"><i class="fas fa-user"></i></span>
            <input type="text" class="form-control" id="name" v-model="form.name"
                   placeholder="Enter your name" required autofocus
                   :class="{ 'is-invalid': errors.name }" />
            <div v-if="errors.name" class="invalid-feedback">{{ errors.name[0] }}</div>
          </div>
        </div>

        <!-- Email -->
        <div class="mb-3">
          <label for="email" class="form-label">Email Address</label>
          <div class="input-group">
            <span class="input-group-text"><i class="fas fa-envelope"></i></span>
            <input type="email" class="form-control" id="email" v-model="form.email"
                   placeholder="Enter your email" required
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
                   placeholder="Create a password" required
                   :class="{ 'is-invalid': errors.password }" />
            <div v-if="errors.password" class="invalid-feedback">{{ errors.password[0] }}</div>
          </div>
        </div>

        <!-- Confirm Password -->
        <div class="mb-3">
          <label for="password_confirmation" class="form-label">Confirm Password</label>
          <div class="input-group">
            <span class="input-group-text"><i class="fas fa-lock"></i></span>
            <input type="password" class="form-control" id="password_confirmation"
                   v-model="form.password_confirmation"
                   placeholder="Confirm your password" required
                   :class="{ 'is-invalid': errors.password_confirmation }" />
            <div v-if="errors.password_confirmation" class="invalid-feedback">
              {{ errors.password_confirmation[0] }}
            </div>
          </div>
        </div>

        <!-- Register Button -->
        <button type="submit" class="btn btn-success w-100 mb-3" :disabled="authStore.loading">
          <span v-if="authStore.loading" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="fas fa-user-plus me-2"></i>Register
        </button>

        <!-- General Error -->
        <div v-if="errors.message" class="alert alert-danger py-2">
          {{ errors.message }}
        </div>
      </form>

      <p class="text-center text-muted mb-0">
        Already have an account?
        <router-link to="/login">Login here</router-link>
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
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
})

const errors = reactive({
  name: null,
  email: null,
  password: null,
  password_confirmation: null,
  message: null,
})

function clearErrors() {
  errors.name = null
  errors.email = null
  errors.password = null
  errors.password_confirmation = null
  errors.message = null
}

async function handleRegister() {
  clearErrors()

  try {
    await authStore.register({
      name: form.name,
      email: form.email,
      password: form.password,
      password_confirmation: form.password_confirmation,
    })

    toast.success(`Welcome, ${authStore.userName}! Your account has been created.`)
    router.push({ name: 'home' })
  } catch (error) {
    if (error.response?.status === 422) {
      const data = error.response.data.errors
      if (data.name) errors.name = data.name
      if (data.email) errors.email = data.email
      if (data.password) errors.password = data.password
      if (data.password_confirmation) errors.password_confirmation = data.password_confirmation
    } else {
      toast.error('Something went wrong. Please try again.')
    }
  }
}
</script>
