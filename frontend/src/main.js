import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'

// Bootstrap 5.3 CSS & JS
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'

// Bootstrap Icons (used by AdminLTE v4 and our icons)
import 'bootstrap-icons/font/bootstrap-icons.css'

// FontAwesome (kept for the public site icons)
import '@fortawesome/fontawesome-free/css/all.min.css'

// AdminLTE v4 (built on Bootstrap 5.3 — loads its CSS + the Layout/PushMenu/Treeview JS)
import 'admin-lte/dist/css/adminlte.min.css'
import 'overlayscrollbars/styles/overlayscrollbars.css'
import 'admin-lte/dist/js/adminlte.min.js'

// Vue3 Toastify
import 'vue3-toastify/dist/index.css'

// Global styles
import './style.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
