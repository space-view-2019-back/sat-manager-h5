import http from 'axios'

class TargetModel {
  // 请求高德地图进行地点搜素
  getAddressSearch (params) {
    return http.get('https://restapi.amap.com/v5/place/text', { params })
  }
}

export default new TargetModel()
