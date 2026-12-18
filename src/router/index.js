import { createRouter, createWebHistory } from 'vue-router' //从 vue-router 这个路由库里，导入 createRouter 和 createWebHistory 两个函数。
import Login from '@/views/Login.vue'
import Layout from '@/views/Layout.vue'

// 把你要用的页面都引进来（如果文件还没建，先建个空文件，不然会报错）
import Home from '@/views/Home.vue'
import Customer from '@/views/Customer.vue'
import Box from '@/views/Box.vue' // 对应款箱管理
import Transport from '@/views/Transport.vue' // 对应押运管理
import SystemUser from '@/views/SystemUser.vue' // 对应系统管理-用户管理
import netRequest from '@/views/NR.vue' // 对应网络球
import Cart from '@/views/Cart.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
  },
  {
    path: '/',
    component: Layout,
    redirect: '/home',
    children: [
      {
        path: '', // 👈 重要：空路径，对应 Layout 里的 to="/" (首页看板)
        name: 'Home',
        component: Home,
      },
      {
        path: 'customer',
        name: 'Customer',
        component: Customer,
      },
      {
        path: 'box',
        name: 'Box',
        component: Box,
      },
      {
        path: 'transport',
        name: 'Transport',
        component: Transport,
      },
      {
        path: 'system/user', // 你的 Layout 里写的是 /system/user，路径可以带斜杠
        name: 'SystemUser',
        component: SystemUser,
      },
      {
        path: 'NR',
        name: 'NR',
        component: netRequest,
      },
      {
        path: '/system/user/add',
        name: 'SystemUserAdd',
        component: () => import('@/views/SystemUserAdd.vue'),
      },
      {
        path: '/cart',
        name: 'Cart',
        component: Cart,
      },
      {
        path: '/boxline',
        name: 'Boxline',
        component: () => import('@/views/boxline.vue'),
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
