import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 根据条件搜索钉钉机器人报警日志
   */
  getCzmlDataBySatelliteIds (satelliteIds) {
    return axios.post(`${globalVariable.baseUrl.satManager}/public/getCzmlDataBySatelliteIds`, {
      satelliteIdsJson: JSON.stringify(satelliteIds)
    })
  }
}
