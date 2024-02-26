import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 地面站可见性分析接口
   @param satelliteId 卫星id
   * @param stations 地面站List
   * @param startTime 可见性分析开始时间
   * @param endTime 可见性分析结束时间
   */
  analyseStationVisibility(satelliteId, stations, startTime, endTime) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/orekit/analyseStationVisibility`,
      {
        satelliteId,
        stations: stations,
        startTime: startTime,
        endTime: endTime,
      }
    )
  },
  /**
   * 精确分析区域目标可见性分析接口
   */
  analyseAreaVisibility(
    satelliteId,
    yawAngle,
    target,
    scheduledStartTime,
    scheduledEndTime
  ) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/orekit/analyseAreaVisibility`,
      {
        satelliteId,
        yawAngle,
        target,
        scheduledStartTime,
        scheduledEndTime,
      }
    )
  },
  /**
   * 范围分析区域目标可见性分析接口（批量）
   */
  analyseAllYawAngleVisibilityBatch(conditions) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/orekit/analyseAllYawAngleVisibilityBatch`,
      conditions
    )
  },
  /**
   * 获取某时间段内卫星视场轨迹
   */
  analyseFovTrack(satelliteId, yawAngle, scheduledStartTime, scheduledEndTime) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/orekit/analyseFovTrack`,
      {
        satelliteId,
        yawAngle,
        scheduledStartTime,
        scheduledEndTime,
      }
    )
  },
  /**
   * 分析卫星对某区域的可见侧摆角范围
   */
  analysisLateralSwingAngleRange(
    satelliteId,
    target,
    scheduledStartTime,
    scheduledEndTime
  ) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/orekit/analysisLateralSwingAngleRange`,
      {
        satelliteId,
        target,
        scheduledStartTime,
        scheduledEndTime,
      }
    )
  },
}
