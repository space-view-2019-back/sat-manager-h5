import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'
import http from 'axios'

const baseUrl = globalVariable.baseUrl.mockUrl2

class TargetModel {
  // 新建目标数据
  getNewTargetList () {
    return axios.post(`${baseUrl}/addTarget`, {})
  }

  // 请求高德地图进行地点搜素
  getAddressSearch (params) {
    return http.get('https://restapi.amap.com/v5/place/text', { params })
  }
}

export default new TargetModel()
