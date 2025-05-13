import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取TLE
   * @param satelliteId 卫星id
   * @param startTime 开始时间
   * @param endTime 结束时间
   */
  getTLE(satelliteId, startTime, endTime) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/tle/query`,
      {
        satelliteId,
        startTime,
        endTime,
      }
    )
  },
}
