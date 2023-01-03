import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const BaseUrl = globalVariable.baseUrl.satManager

export default {
  /**
   * 成像任务批量查询
   */
  listPaging (data) {
    return axios.postJson(`${BaseUrl}/sat-basic/imagingTask/listPaging`, data)
  },
  /**
   * 成像任务删除
   */
  delete (taskId) {
    return axios.post(`${BaseUrl}/sat-basic/imagingTask/delete`, { taskId })
  },
  /**
   * 成像任务批量添加
   */
  saveBatch (data) {
    return axios.postJson(`${BaseUrl}/sat-basic/imagingTask/saveBatch`, data)
  },
  /**
   * 成像任务修改
   */
  update (data) {
    return axios.postJson(`${BaseUrl}/sat-basic/imagingTask/update`, data)
  },
  /**
   * 成像任务修改
   */
  showDetail (data) {
    return axios.post(`${BaseUrl}/sat-basic/imagingTask/showDetail`, data)
  }
}
