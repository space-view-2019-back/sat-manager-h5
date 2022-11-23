import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 地面站可见性分析接口
   * @param stations 地面站List
   * @param startTime 可见性分析开始时间
   * @param endTime 可见性分析结束时间
   * @param tleLine1 两行数行1
   * @param tleLine2 两行数行2
   */
  analyseStationVisibility (stations, startTime, endTime, tleLine1, tleLine2, satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-orekit/orekit/analyseStationVisibility`, {
      satelliteId,
      stations: JSON.stringify(stations),
      startTime: startTime,
      endTime: endTime,
      tle: JSON.stringify({
        tleLine1: tleLine1,
        tleLine2: tleLine2
      })
    })
  },
  /**
   * 精确分析区域目标可见性分析接口
   */
  analyseAreaVisibility (condition) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-orekit/orekit/analyseAreaVisibility`, JSON.stringify(condition))
  },
  /**
   * 范围分析区域目标可见性分析接口（批量）
   */
  analyseAreaVisibilityWidelyBatch (conditions) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-orekit/orekit/analyseAreaVisibilityWidelyBatch`, JSON.stringify(conditions))
  },
  /**
   * 获取某时间段内卫星视场轨迹
   */
  analyseFovTrack (condition) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-orekit/orekit/analyseFovTrack`, JSON.stringify(condition))
  },
  /**
   * 分析卫星对某区域的可见侧摆角范围
   */
  analysisLateralSwingAngleRange (condition) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-orekit/orekit/analysisLateralSwingAngleRange`, JSON.stringify(condition))
  }
}
