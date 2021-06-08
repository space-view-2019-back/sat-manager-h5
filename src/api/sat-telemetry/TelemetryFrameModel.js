import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 遥测帧查询接口
   * @param satelliteId:所选卫星id
   * @param timeType:查询时间类型 1-星上时间 2-插入时间
   * @param searchTimeRange:查询时间范围
   */
  query (satelliteId, timeType, searchTimeRange) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-telemetry/telemetryFrame/query`, {
      satelliteId: satelliteId,
      timeType: timeType,
      searchTimeRange: searchTimeRange
    })
  },
  /**
   * 查询遥测帧质量信息
   * @param telemetryPlanId:所选卫星id
   */
  queryFrameQualityData (satelliteId, telemetryPlanId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-telemetry/telemetryFrame/queryFrameQualityData`, {
      satelliteId: satelliteId,
      telemetryPlanId: telemetryPlanId
    })
  }
}
