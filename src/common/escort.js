// 假数据 + 假接口，模拟后端延迟，让页面代码和接真接口时完全一样
const tasks = [
  {
    id: 1,
    orderNo: 'YT20240520001',
    customer: '工商银行',
    escortName: '张三',
    carNo: '京A·3号车',
    status: 'doing',
    site: ['工商银行', '北京分行', '朝阳支行'],
    boxIds: ['BX001', 'BX002'],
  },
  {
    id: 2,
    orderNo: 'YT20240520002',
    customer: '建设银行',
    escortName: '李四',
    carNo: '京A·5号车',
    status: 'created',
    site: ['建设银行', '上海分行', '浦东支行'],
    boxIds: ['BX003'],
  },
]

export function getTaskList(query = {}) {
  return new Promise((resolve) => {
    setTimeout(() => {
      // 模拟网络延迟 300ms
      let data = tasks
      if (query.status) data = data.filter((t) => t.status === query.status)
      if (query.orderNo) data = data.filter((t) => t.orderNo.includes(query.orderNo))
      resolve({ data: { list: data, total: data.length } }) // 结构和 axios 响应一致
    }, 300)
  })
}

export function createTask(form) {
  return new Promise((resolve) => {
    setTimeout(() => {
      tasks.unshift({
        id: tasks.length + 1,
        orderNo: 'YT20240520' + String(tasks.length + 1).padStart(3, '0'),
        status: 'created',
        ...form,
      })
      resolve({ data: { msg: 'ok' } })
    }, 300)
  })
}
