<template>
  <footer class="footer mt-auto py-3 bg-dark text-light">
    <div class="container text-center">
      <p class="mb-0">
        &copy; {{ currentYear }} Laravel Vue Starter Kit &mdash;
        Built with <i class="fab fa-laravel text-danger"></i> Laravel 12 &amp;
        <i class="fab fa-vuejs text-success"></i> Vue 3
      </p>
    </div>
  </footer>
</template>

<script setup>
const currentYear = new Date().getFullYear()
</script>
