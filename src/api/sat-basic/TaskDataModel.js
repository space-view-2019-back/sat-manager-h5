import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const BaseUrl = globalVariable.baseUrl.satManager

export default {
  /**
   * 任务类型查询
   */
  getTaskDataType () {
    return axios.postJson(`${BaseUrl}/sat-basic/taskData/getTaskDataType`, {})
  },
  /**
   * 任务数据查询
   * @param condition 查询条件
   */
  listPaging (condition) {
    return axios.postJson(`${BaseUrl}/sat-basic/taskData/listPaging`, condition)
  },
  /**
   * 获取任务数据处理配置
   */
  getHandleConfig (satelliteId) {
    return axios.post(`${BaseUrl}/sat-basic/taskData/getHandleConfig`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 获取任务数据处理历史日志
   */
  getHistoryLog (id) {
    return axios.post(`${BaseUrl}/sat-basic/taskData/getHistoryLog`, {
      id: id
    })
  },
  /**
   * 处理任务数据文件
   * @oaran config 文件处理配置
   */
  handleTaskData (config) {
    return axios.postJson(`${BaseUrl}/sat-basic/taskData/handleTaskData`, config)
  }
}
