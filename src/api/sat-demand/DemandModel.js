import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 需求提交或更新，用于用户需求的提交和更新
   * @param insertCondition 提交内容
   */
  saveOrUpdate (insertCondition) {
    return axios.post(`${globalVariable.baseUrl.dataPlatform}/platform-demand/demand/saveDemand`, {
      insertCondition: JSON.stringify(insertCondition)
    })
  },
  /**
   * 查询用户提交的任务需求
   * @param queryCondition 查询条件
   */
  queryDemandList (queryCondition) {
    return axios.post(`${globalVariable.baseUrl.dataPlatform}/platform-demand/demand/queryDemand`, {
      queryCondition: JSON.stringify(queryCondition)
    })
  },
  /**
   * 删除用户需求
   * @param demandIds [] 需要删除的需求ID数组
   */
  deleteDemandList (demandIds) {
    return axios.post(`${globalVariable.baseUrl.dataPlatform}/platform-demand/demand/deleteDemand`, {
      demandIds: demandIds
    })
  }
}
