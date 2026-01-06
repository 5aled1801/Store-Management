import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'


//i18n  Internationalization setup (imported but not used in this snippet) 

import { createI18n } from 'vue-i18n'

// const i18n = createI18n({
//     // something vue-i18n options here ...
//     locale: 'en',
//     fallbackLocale: 'en',
//     messages: {
//         en: {
//             login: 'تسجيل الدخول',
//             logout: 'تسجيل الخروج',
//             register: 'إنشاء حساب',
//             welcome: 'مرحبًا بك في متجرنا الإلكتروني',
//         }
//     }

// })

const app = createApp(App)
const vuetify = createVuetify({
    components,
    directives,
})
app.use(createPinia())
app.use(router)
app.use(vuetify)
// app.use(i18n)
app.mount('#app')
