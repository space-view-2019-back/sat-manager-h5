import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取某时刻的平根轨道列表
   * @param satelliteIds 卫星id集合
   * @param startTime 开始时间
   * @param endTime 结束时间
   */
  meanOrbitList(satelliteIds, startTime, endTime) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/orbit/meanOrbitList`,
      {
        satelliteIds,
        startTime,
        endTime,
      }
    )
  },
  /**
   * 获取某时刻的平根轨道图表
   * @param satelliteId 卫星id
   * @param startTime 开始时间
   * @param endTime 结束时间
   */
  meanOrbitChart(satelliteId, startTime, endTime) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/orbit/meanOrbitChart`,
      {
        satelliteId,
        startTime,
        endTime,
      }
    )
  },
  /**
   * 获取平更最新数据
   * @param dateTime 时间
   * @param satelliteIds 卫星id集合
   */
  meanOrbitElementChart(dateTime, satelliteIds) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/orbit/meanOrbitElementChart`,
      {
        satelliteIds,
        dateTime,
      }
    )
  },
  /**
   * 获取平更最新数据
   * @param satelliteIds 卫星id集合
   */
  lastMeanOrbit(satelliteIds) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-space-dynamics/orbit/lastMeanOrbit`,
      {
        satelliteIds,
      }
    )
  },
}
