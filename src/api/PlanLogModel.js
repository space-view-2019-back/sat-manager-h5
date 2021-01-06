import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 根据遥测圈次Id获取值班日志
   * @param planId 测控圈次id
   */
  getPlanLogsByPlanId (planId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/planLog/getPlanLogsByPlanId`, {
      planId: planId
    })
  },
  /**
   * 添加或修改值班日志
   */
  saveOrUpdatePlanLogs (planLogs) {
    return axios.post(`${globalVariable.baseUrl.satManager}/planLog/saveOrUpdatePlanLogs`, {
      planLogs: JSON.stringify(planLogs)
    })
  }
}
