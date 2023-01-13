/**
 * 用到的接口域名集合
 */
 const baseUrl = {
  /**
   * 后端微服务URL
   */
  // webSocket: '10.67.194.2:31688',
  // webSocket: '10.67.206.161:7000',
  webSocket: 'backend.satmanager.qxsjcloud.com',
  satManager: 'https://backend.satmanager.qxsjcloud.com',
  // satManager: 'http://10.67.194.2:31688',
  // satManager: 'http://10.67.206.161:7000',

  /**
   * 短连接服务URL
   */
  shortUrl: 'http://139.9.206.20:8900',
  /**
   * 数据平台URL
   */
  dataPlatform: 'https://backend.qxsjcloud.com',
  // dataPlatform: 'https://10.67.206.161:7000',

  // dataPlatform: 'http://192.168.10.108:7000',
  /**
   * 天地图
   */
  tianditu: {
    vec: 'https://t4.tianditu.gov.cn/DataServer?T=vec_w&x={x}&y={y}&l={z}&tk=d5bfee021b7bd548a4c24cd3fe22031c', // 矢量图层
    cva: 'https://t4.tianditu.gov.cn/DataServer?T=cva_w&x={x}&y={y}&l={z}&tk=d5bfee021b7bd548a4c24cd3fe22031c' // 矢量标注图层
  }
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
