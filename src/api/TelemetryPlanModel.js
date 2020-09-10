import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取全部的遥测计划
   * @param includeExpired 是否包含已失效圈次
   */
  getTelemetryPlans (includeExpired = true) {
    return axios.post(`${globalVariable.baseUrl.satManager}/telemetryPlan/getTelemetryPlans`, {
      includeExpired: includeExpired
    })
  },
  /**
   * 获取全部的遥测计划(含圈次指令)
   * @param includeExpired 是否包含已失效圈次
   */
  getTelemetryPlansWithInstructions (includeExpired = true) {
    return axios.post(`${globalVariable.baseUrl.satManager}/telemetryPlan/getTelemetryPlansWithInstructions`, {
      includeExpired: includeExpired
    })
  },
  /**
   * 创建或更新测控圈次
   * @param id 遥测圈次id
   * @param station 站点
   * @param startTime 开始时间
   * @param endTime 结束时间
   * @param duration 时长(min)
   * @param angle 最高仰角(°)
   * @param status 启用/禁用状态
   * @param satelliteId 卫星id
   */
  createOrUpdate (id, station, startTime, endTime, duration, angle, status, satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/telemetryPlan/createOrUpdate`, {
      id: id,
      station: station,
      startTime: startTime,
      endTime: endTime,
      duration: duration,
      angle: angle,
      status: status,
      satelliteId: satelliteId
    })
  },
  /**
   * 创建或更新测控圈次
   * @param id 遥测圈次id
   * @param station 站点
   * @param startTime 开始时间
   * @param endTime 结束时间
   * @param duration 时长(min)
   * @param angle 最高仰角(°)
   * @param status 启用/禁用状态
   * @param satelliteId 卫星id
   */
  createBatch (telemetryPlans) {
    return axios.post(`${globalVariable.baseUrl.satManager}/telemetryPlan/createBatch`, {
      telemetryPlans: telemetryPlans
    })
  },
  /**
   * toggleStatus
   * @param id 遥测圈次id
   */
  toggleStatus (id) {
    return axios.post(`${globalVariable.baseUrl.satManager}/telemetryPlan/toggleStatus`, {
      id: id
    })
  },
  /**
   * 删除测控圈次
   * @param id 遥测圈次id
   */
  remove (id) {
    return axios.post(`${globalVariable.baseUrl.satManager}/telemetryPlan/remove`, {
      id: id
    })
  }
}
