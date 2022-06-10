/**
 * 用到的接口域名集合
 */
const baseUrl = {
  /**
   * 后端微服务URL
   */
  // webSocket: '127.0.0.1:30000',
  // satManager: 'http://127.0.0.1:7000',
  webSocket: 'websocket.satmanager.qxsjcloud.com',
  satManager: 'https://backend.satmanager.qxsjcloud.com',
  satManagerTest: 'http://10.67.206.195:7000',
  /**
   * 短连接服务URL
   */
  shortUrl: 'http://139.9.206.20:8900',
  /**
   * 数据平台URL
   */
  dataPlatform: 'http://183.238.25.134:7000',
  // dataPlatform: 'http://192.168.10.108:7000',
  /**
   * 天地图
   */
  tianditu: {
    vec: 'https://t4.tianditu.gov.cn/DataServer?T=vec_w&x={x}&y={y}&l={z}&tk=d5bfee021b7bd548a4c24cd3fe22031c', // 矢量图层
    cva: 'https://t4.tianditu.gov.cn/DataServer?T=cva_w&x={x}&y={y}&l={z}&tk=d5bfee021b7bd548a4c24cd3fe22031c' // 矢量标注图层
  },
  /**
   * MockURL
   */
  mockUrl: 'http://yapi.qxsjcloud.com/mock/11/sat-manager', // mock地址
  mockUrl1: 'http://192.168.10.108:7000', // mock地址,
  mockUrl3: 'http://192.168.10.106:8041', // mock地址,
  mockUrl2: 'http://192.168.10.118:7000'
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
  enableSecureWSS: baseUrl.webSocket.includes('qxsjcloud')
}

export default {
  baseUrl,
  key,
  config
}
