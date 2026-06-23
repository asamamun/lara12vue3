<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-lg-8">
        <h1 class="fw-bold mb-4">
          <i class="fas fa-envelope text-primary me-2"></i>Contact Us
        </h1>
        <div class="row g-4">
          <div class="col-md-7">
            <div class="card border-0 shadow-sm">
              <div class="card-body p-4">
                <h4 class="fw-bold mb-3">Send us a message</h4>
                <form @submit.prevent="handleSubmit">
                  <div class="mb-3">
                    <label for="contactName" class="form-label">Your Name</label>
                    <input type="text" class="form-control" id="contactName"
                           v-model="form.name" placeholder="John Doe" required />
                  </div>
                  <div class="mb-3">
                    <label for="contactEmail" class="form-label">Email Address</label>
                    <input type="email" class="form-control" id="contactEmail"
                           v-model="form.email" placeholder="john@example.com" required />
                  </div>
                  <div class="mb-3">
                    <label for="contactSubject" class="form-label">Subject</label>
                    <input type="text" class="form-control" id="contactSubject"
                           v-model="form.subject" placeholder="How can we help?" required />
                  </div>
                  <div class="mb-3">
                    <label for="contactMessage" class="form-label">Message</label>
                    <textarea class="form-control" id="contactMessage" rows="5"
                              v-model="form.message" placeholder="Your message..."
                              required></textarea>
                  </div>
                  <button type="submit" class="btn btn-primary w-100">
                    <i class="fas fa-paper-plane me-2"></i>Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>
          <div class="col-md-5">
            <div class="card border-0 shadow-sm mb-4">
              <div class="card-body p-4">
                <h5 class="fw-bold">Contact Information</h5>
                <ul class="list-unstyled mt-3">
                  <li class="mb-3">
                    <i class="fas fa-map-marker-alt text-primary me-2"></i>
                    123 Main Street, City, Country
                  </li>
                  <li class="mb-3">
                    <i class="fas fa-envelope text-primary me-2"></i>
                    info@starterkit.com
                  </li>
                  <li class="mb-3">
                    <i class="fas fa-phone text-primary me-2"></i>
                    +1 (555) 123-4567
                  </li>
                </ul>
              </div>
            </div>
            <div class="card border-0 shadow-sm bg-primary text-white">
              <div class="card-body p-4 text-center">
                <i class="fas fa-headset fa-3x mb-3 opacity-75"></i>
                <h5 class="fw-bold">Need Help?</h5>
                <p class="mb-0 opacity-75">
                  Our team is available 24/7 to assist you with any questions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { toast } from 'vue3-toastify'

const form = reactive({
  name: '',
  email: '',
  subject: '',
  message: '',
})

function handleSubmit() {
  // Placeholder — connect to your backend endpoint when ready
  toast.info('Thank you for your message! (Contact form is a placeholder)')
  form.name = ''
  form.email = ''
  form.subject = ''
  form.message = ''
}
</script>
