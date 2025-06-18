import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取轨道控制计划列表
   * @param satelliteId 卫星ID
   * @param startTime 开始时间
   * @param endTime 结束时间
   */
  getOrbitCtlPlanList(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry-consumer/alnesOrbitCtl/listPage`,
      data
    )
  },

  /**
   * 获取轨道控制计划详情
   * @param id 轨道控制计划ID
   */
  getOrbitCtlPlanDetail(id) {
    return axios.get(
      `${globalVariable.baseUrl.satManager}/sat-telemetry-consumer/alnesOrbitCtl/detail/${id}`
    )
  },

  /**
   * 下载轨道控制计划文件
   * @param dataId 数据ID
   * @param key 数据KEY
   */
  downloadOrbitCtlPlanFile(data) {
    return axios.instance.post(
      `${globalVariable.baseUrl.satManager}/sat-telemetry-consumer/alnesOrbitCtl/generateFile`,
      data,
      {
        headers: { 'content-type': 'application/json;charset=UTF-8' },
        responseType: 'blob'
      }
    )
  },

  /**
   * 删除轨道控制计划
   * @param id 轨道控制计划ID
   */
  deleteOrbitCtlPlan(id) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-telemetry-consumer/alnesOrbitCtl/delete`,
      { id }
    )
  },

  /**
   * 手动轨道控制规划
   * @param satelliteIds 卫星ID列表
   * @param startTime 开始时间
   * @param endTime 结束时间
   * @param electricThrusterDuration 电推工作时长(s)
   * @param controlOrbitCount 轨控圈数(圈)
   * @param firstControlOrbitNumber 首控圈号
   */
  manualCalc(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-telemetry-consumer/alnesOrbitCtl/manualCalc`,
      data
    )
  }
}
