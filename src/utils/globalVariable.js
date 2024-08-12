/**
 * 用到的接口域名集合
 */
const baseUrl = {
  /**
   * 后端微服务URL
   */
  webSocket: '10.67.206.211:32101', // 王欢
  // webSocket: '10.67.206.211:32101', // 测试
  // webSocket: 'backend.satmanager.qxsjcloud.com',
  // satManager: 'https://backend.satmanager.qxsjcloud.com',
  satManager: 'http://10.67.206.211:32101', // 王欢
  // satManager: 'http://10.67.206.211:32101', // 测试
  /**
   * 短连接服务URL
   */
  shortUrl: 'http://139.9.206.20:8900',
  /**
   * 数据平台URL
   */
  dataPlatform: 'https://backend.qxsjcloud.com',
  // dataPlatform: 'http://192.168.10.108:7000',
  /**
   * 天地图
   */
  tianditu: {
    vec: 'https://t4.tianditu.gov.cn/DataServer?T=vec_w&x={x}&y={y}&l={z}&tk=d5bfee021b7bd548a4c24cd3fe22031c', // 矢量图层
    cva: 'https://t4.tianditu.gov.cn/DataServer?T=cva_w&x={x}&y={y}&l={z}&tk=d5bfee021b7bd548a4c24cd3fe22031c', // 矢量标注图层
  },
}

/**
 * 用到的Token集合
 */
const key = {
  /* 高德地图开发者key */
  amapWebApiKey: '6f9dffe1a45f82862fc24391071119da',
}

export default {
  baseUrl,
  key,
}
