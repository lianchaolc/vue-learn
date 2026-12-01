
import './assets/main.css'
// 1. 引入 Element Plus 的样式
import 'element-plus/dist/index.css' 
// 2. 引入 Element Plus 组件库
import ElementPlus from 'element-plus' // 👈 加上这一行！

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

const app = createApp(App)

// 3. 全局注册 Element Plus
app.use(ElementPlus) // 👈 加上这一行！

app.use(router)
app.mount('#app')