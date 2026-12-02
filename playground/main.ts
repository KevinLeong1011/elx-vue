import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import 'element-plus/dist/index.css'
import './styles/docs.scss'
import ElxVue from 'elx-vue'
import App from './App.vue'
import { router } from './router'

const app = createApp(App)

app.use(ElementPlus, { locale: zhCn })
app.use(ElxVue)
app.use(router)
app.mount('#app')
