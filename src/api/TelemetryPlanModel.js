import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取全部的遥测计划
   * @param condition 查询条件
   * @param page 分页参数
   */
  getTelemetryPlansPaging (condition, page) {
    return axios.post(`${globalVariable.baseUrl.satManager}/telemetryPlan/getTelemetryPlansPaging`, {
      condition: JSON.stringify(condition),
      page: JSON.stringify(page)
    })
  },
  /**
   * 获取全部的遥测计划
   * @param planId 遥测计划id
   */
  getTelemetryPlanById (planId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/telemetryPlan/getTelemetryPlanById`, {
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
   * @param id 遥测圈次id
   * @param station 站点
   * @param startTime 开始时间
   * @param endTime 结束时间
   * @param duration 时长(min)
   * @param angle 最高仰角(°)
   * @param status 启用/禁用状态
   * @param satelliteId 卫星id
   */
  saveOrUpdatePlan (telemetryPlan) {
    return axios.post(`${globalVariable.baseUrl.satManager}/telemetryPlan/saveOrUpdatePlan`, {
      telemetryPlan: JSON.stringify(telemetryPlan)
    })
  },
  /**
   * 批量创建测控圈次
   * @param telemetryPlans 圈次对象数组
   */
  saveBatch (telemetryPlans) {
    return axios.post(`${globalVariable.baseUrl.satManager}/telemetryPlan/saveBatch`, {
      telemetryPlans: JSON.stringify(telemetryPlans)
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
  },
  /**
   * 根据遥测圈次Id获取值班日志
   * @param planId 测控圈次id
   */
  getCaretakerLogsByPlanId (planId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/telemetryPlan/getCaretakerLogsByPlanId`, {
      planId: planId
    })
  },
  /**
   * 添加或修改值班日志
   */
  saveOrUpdateCaretakerLogs (caretakerLogs) {
    return axios.post(`${globalVariable.baseUrl.satManager}/telemetryPlan/saveOrUpdateCaretakerLogs`, {
      caretakerLogs: JSON.stringify(caretakerLogs)
    })
  },
  /**
   * 添加或修改圈次描述
   */
  async saveOrUpdatePlanDescription (id, description) {
    return axios.post(`${globalVariable.baseUrl.satManager}/telemetryPlan/saveOrUpdatePlanDescription`, {
      id: id,
      description: description
    })
  }
}
