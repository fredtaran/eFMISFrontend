import './assets/index.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createPersistedState } from 'pinia-plugin-persistedstate'
import App from './App.vue'
import router from './router'

// Vuetify
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import '@mdi/font/css/materialdesignicons.css'

const app = createApp(App)
const pinia = createPinia()

const vuetify = createVuetify({
    components,
    directives,
})

pinia.use(createPersistedState({
    storage: sessionStorage
}))

app.use(router)
app.use(pinia)
app.use(vuetify)

app.mount('#app')
