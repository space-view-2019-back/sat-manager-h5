import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取数传任务信息（分页查询）
   */
  getDataTransmissionTasksPaging (condition, page) {
    return axios.post(`${globalVariable.baseUrl.satManager}/dataTransmissionTask/getDataTransmissionTasksPaging`, {
      condition: JSON.stringify(condition),
      page: JSON.stringify(page)
    })
  },
  saveBatch (tasks) {
    return axios.post(`${globalVariable.baseUrl.satManager}/dataTransmissionTask/saveBatch`, {
      tasks: JSON.stringify(tasks)
    })
  },
  remove (id) {
    return axios.post(`${globalVariable.baseUrl.satManager}/dataTransmissionTask/remove`, {
      id: id
    })
  },
  update (task) {
    return axios.post(`${globalVariable.baseUrl.satManager}/dataTransmissionTask/update`, {
      task: JSON.stringify(task)
    })
  }
}
