/**
 * 用到的接口域名集合
 */
const baseUrl = {
  /**
   * 后端微服务URL
   */
  // webSocket: '192.168.10.106:30001',
  // satManager: 'http://192.168.10.106:7000gateway',
  // satManager: 'http://backend.satmanager.qxsjcloud.com',
  webSocket: 'websocket.satmanager.qxsjcloud.com',
  satManager: 'https://backend.satmanager.qxsjcloud.com',
  /**
   * 短连接服务URL
   */
  shortUrl: 'http://139.9.206.20:8900',
  /**
   * 数据平台URL
   */
  dataPlatform: 'http://183.238.25.134:7000',
  /**
   * MockURL
   */
  mockUrl: 'http://yapi.qxsjcloud.com/mock/11/sat-manager', // mock地址
  mockUrl1: 'http://192.168.10.108:7000', // mock地址,
  mockUrl3: 'http://192.168.10.106:8041', // mock地址,
  mockUrl2: ' http://119.23.71.28:7300/mock/6126e2703766fc4f54a79fae/projectTest'
}

/**
 * 用到的Token集合
 */
const key = {
  /* 高德地图开发者key */
  amapWebApiKey: 'cafb6f8ddc1be4639341d42f6d85adbe'
}

/**
 * 系统全局Config
 */
const config = {
  enableSecureWSS: true
}

export default {
  baseUrl,
  key,
  config
}
