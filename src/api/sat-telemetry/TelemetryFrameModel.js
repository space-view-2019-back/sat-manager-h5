import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 查询遥测帧质量信息
   * @param satelliteId 所选卫星id
   * @param planId 测控圈次id
   */
  queryFrameQualityData (satelliteId, planId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-telemetry-processing/telemetryFrame/queryFrameQualityData`, {
      satelliteId: satelliteId,
      planId: planId
    })
  },
  /**
   * 获取对应测控圈次的遥测帧质量
   *
   * @param telemetryPlanId 测控圈次id
   */
  getFrameQuality (telemetryPlanId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-telemetry-statistics/telemetryFrame/getFrameQuality`, {
      planId: telemetryPlanId
    })
  }
}
