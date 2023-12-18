import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const BaseUrl = globalVariable.baseUrl.satManager
export default {
  /**
   * 获取卫星部件列表
   * @param {String} satelliteId 卫星id
   */
  getUnitQueryList(satelliteId) {
    return axios.post(`${BaseUrl}/sat-basic/satelliteUnit/getUnitQueryList`, {
      satelliteId,
    })
  },
}
