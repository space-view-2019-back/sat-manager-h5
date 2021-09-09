import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 添加数传任务
   * @param tasks 数传任务
   */
  saveBatch (tasks) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-task/dataTransmissionTask/saveBatch`, tasks)
  },
  /**
   * 展示数传任务圈次（分页）
   */
  listPaging (condition) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-task/dataTransmissionTask/listPaging`, condition)
  },
  /**
   * 删除数传任务
   */
  delete (id) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-task/dataTransmissionTask/delete`, {
      taskId: id
    })
  }
}
