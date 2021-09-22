import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'
import http from 'axios'

const baseUrl = globalVariable.baseUrl.satManager

class TargetModel {
  // 请求高德地图进行地点搜素
  getAddressSearch (params) {
    return http.get('https://restapi.amap.com/v5/place/text', { params })
  }

  // 新建目标数据
  analyseAreaVisibility (params) {
    console.log(params)
    return axios.postJson(`${baseUrl}/sat-task/orekit/analyseAreaVisibility`, JSON.stringify(params))
  }
}

export default new TargetModel()
