import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 添加数传任务
   * @param tasks 数传任务
   */
  saveBatch (tasks) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-task/dataTransmissionTask/saveBatch`, tasks)
  }
}
