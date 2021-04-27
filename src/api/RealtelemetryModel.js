import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 
   * @returns 获取卫星名字
   */
  getQueryInfo () {
    return axios.post(`${globalVariable.baseUrl.localUrl}/sat-satellite/satellite/queryInfo`, {})
  },
  queryPackgeAndParam (data) {
    return axios.post(`${globalVariable.baseUrl.localUrl}/sat-satellite/satellite/queryParamBysatelliteId`, {
      satelliteId: data
    })
  }
}