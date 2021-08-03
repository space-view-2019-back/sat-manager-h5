/**
 * 用到的接口域名集合
 */
const baseUrl = {
  /**
   * 后端微服务URL
   */
  // satManager: 'http://192.168.10.188:7000',
  // satManager: 'http://127.0.0.1:7000',
  // satManager: 'http://192.168.10.122:7000', // 王欢本地
  dataPlatform: 'http://183.238.25.134:7000',
  satManager: 'http://backend.satmanager.qxsjcloud.com',
  /**
   * 短连接服务URL
   */
  shortUrl: 'http://139.9.206.20:8900',
  /**
   * MockURL
   */
  mockUrl: 'http://yapi.qxsjcloud.com/mock/11/sat-manager', // mock地址
  mockUrl1: 'http://192.168.10.108:7000' // mock地址
}
/**
 * 用到的Token集合
 */
const key = {
  /* 高德地图开发者key */
  amapWebApiKey: 'cafb6f8ddc1be4639341d42f6d85adbe'
}

export default {
  baseUrl,
  key
}
