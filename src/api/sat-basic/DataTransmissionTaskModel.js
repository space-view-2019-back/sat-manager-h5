import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 添加数传任务
   * @param tasks 数传任务
   */
  saveBatch (tasks) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-basic/dataTransmissionTask/saveBatch`, tasks)
  },
  /**
   * 编辑数传任务
   * @param task 数传任务
   */
  update (task) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-basic/dataTransmissionTask/update`, task)
  },
  /**
   * 展示数传任务圈次（分页）
   */
  listPaging (condition) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-basic/dataTransmissionTask/listPaging`, condition)
  },
  /**
   * 删除数传任务
   */
  delete (id) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-basic/dataTransmissionTask/delete`, {
      taskId: id
    })
  },
  /**
   * 获取虚拟信道连续性质量
   */
  getVirtualChannelQuality (id) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-basic/dataTransmissionTask/getVirtualChannelQuality`, {
      taskId: id
    })
  }
}
