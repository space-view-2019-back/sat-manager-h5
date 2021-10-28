import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const BaseUrl = globalVariable.baseUrl.satManager

export default {
  /**
   * 成像任务批量查询
   */
  imagingTasklistPaging (data) {
    return axios.postJson(`${BaseUrl}/sat-task/imagingTask/listPaging`, data)
  },
  /**
   * 成像任务删除
   */
  delImagingTask (taskId) {
    return axios.post(`${BaseUrl}/sat-task/imagingTask/delete`, { taskId })
  },
  /**
   * 成像任务批量添加
   */
  addImagingTask (data) {
    return axios.postJson(`${BaseUrl}/sat-task/imagingTask/saveBatch`, data)
  },
  /**
   * 成像任务修改
   */
  updateImagingTask (data) {
    return axios.postJson(`${BaseUrl}/sat-task/imagingTask/update`, data)
  }
}
