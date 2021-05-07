import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取全部的遥测计划
   * @param condition 查询条件
   * @param page 分页参数
   */
  getTelemetryPlansPaging (condition, page) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-task/telemetryPlan/getTelemetryPlansPaging`, {
      condition: JSON.stringify(condition),
      page: JSON.stringify(page)
    })
  },
  /**
   * 获取全部的遥测计划
   * @param planId 遥测计划id
   */
  getTelemetryPlanById (planId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-task/telemetryPlan/getTelemetryPlanById`, {
      planId: planId
    })
  },
  /**
   * 获取全部的遥测计划
   * @param num 获取最新未过境遥测条数
   */
  getLatestScheduleJob (num) {
    return axios.post(`${globalVariable.baseUrl.satManager}/public/getLatestScheduleJob`, {
      num: num
    })
  },
  /**
   * 创建或更新测控圈次
   * @param telemetryPlan 圈次对象数组
   */
  saveOrUpdatePlan (telemetryPlan) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-task/telemetryPlan/saveOrUpdatePlan`, {
      telemetryPlan: JSON.stringify(telemetryPlan)
    })
  },
  /**
   * 批量创建测控圈次
   * @param telemetryPlans 圈次对象数组
   */
  saveBatch (telemetryPlans) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-task/telemetryPlan/saveBatch`, {
      telemetryPlans: JSON.stringify(telemetryPlans)
    })
  },
  /**
   * 删除测控圈次
   * @param id 遥测圈次id
   */
  remove (id) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-task/telemetryPlan/remove`, {
      id: id
    })
  },
  /**
   * 添加或修改圈次描述
   */
  async saveOrUpdatePlanDescription (id, description) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-task/telemetryPlan/saveOrUpdatePlanDescription`, {
      id: id,
      description: description
    })
  }
}
