import Vue from 'vue'
import Buefy from 'buefy'
import 'buefy/dist/buefy.css'
import '@mdi/font/css/materialdesignicons.min.css'
import '@fortawesome/fontawesome-free/css/all.min.css'
import App from './App.vue'

Vue.use(Buefy)

new Vue({
    render: (h) => h(App)
}).$mount('#app')
