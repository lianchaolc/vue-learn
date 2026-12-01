// 导入axios
import axios from 'axios'

// 👉 创建一个axios实例
const service = axios.create({
  // ⚠️ 测试用：临时换成 JSONPlaceholder 的完整地址
  // 测试完记得改回 '/api'
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 10000
})

// ===================== 请求拦截器 =====================
service.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ===================== 响应拦截器 =====================
service.interceptors.response.use(
  response => {
    return response.data
  },
  error => {
    console.log('请求出错啦：', error)
    return Promise.reject(error)
  }
)

// ===================== 测试函数（临时加，测试完可删） =====================
export async function test() {
  // 先塞一个假 token，验证请求拦截器是否生效
  localStorage.setItem('token', 'my-test-token')

  try {
    // GET 测试：获取 id=1 的文章
    const data = await service.get('/posts/1')
    console.log('✅ GET 成功，返回数据：', data)
  } catch (e) {
    console.error('❌ GET 失败：', e)
  }

  try {
    // POST 测试：提交一条新文章
    const data = await service.post('/posts', {
      title: '测试标题',
      body: '测试内容',
      userId: 1
    })
    console.log('✅ POST 成功，返回数据：', data)
  } catch (e) {
    console.error('❌ POST 失败：', e)
  }
}

export default service