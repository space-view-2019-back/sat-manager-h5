/**
 * 用到的接口域名集合
 */
const baseUrl = {
  // satManager: 'http://127.0.0.1:8090',
  // satManager: 'http://139.9.206.20:8090',
  // satManager: 'http://satmanager.qxsjcloud.com:8090',
  satManager: 'http://192.168.10.108:7000',
  shortUrl: 'http://139.9.206.20:8900',
  localUrl: 'http://192.168.10.108:7000', // 李靖华本地服务
  mockUrl: 'http://139.159.156.190:3000/mock/17/satmanager' // mock地址
}

/**
 * 用到的Token集合
 */
const key = {}

export default {
  baseUrl,
  key
}
