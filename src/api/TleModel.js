import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取卫星最新TLE
   */
  getLatestTleBySatelliteId (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/tle/getLatestTleBySatelliteId`, {
      satelliteId: satelliteId
    })
  }
}
