import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'

// Bootstrap 5.3 CSS & JS
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'

// Bootstrap Icons
import 'bootstrap-icons/font/bootstrap-icons.css'

// FontAwesome
import '@fortawesome/fontawesome-free/css/all.min.css'

// Vue3 Toastify
import 'vue3-toastify/dist/index.css'

// Global styles
import './style.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
