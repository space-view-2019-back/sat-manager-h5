import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取所有卫星
   */
  getSatellites () {
    return axios.post(`${globalVariable.baseUrl.satManager}/satellite/getSatellites`, {})
  }
}
