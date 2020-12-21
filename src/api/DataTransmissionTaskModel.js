import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取数传任务信息（分页查询）
   */
  getDataTransmissionTasksPaging (condition, page) {
    return axios.post(`${globalVariable.baseUrl.satManager}/dataTransmissionTask/getDataTransmissionTasksPaging`, {
      page: JSON.stringify(page)
    })
  },
  saveBatch (tasks) {
    return axios.post(`${globalVariable.baseUrl.satManager}/dataTransmissionTask/saveBatch`, {
      tasks: JSON.stringify(tasks)
    })
  }
}
