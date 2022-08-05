import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 添加发布日志
   * @param title 标题
   * @param content 内容
   */
  saveOrUpdate(params) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/releaseLog/saveOrUpdate`,
      params
    )
  },
  /**
   * 发布版本日志
   * @param id 需要发布的id
   */
  releaseLogPush(data) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/releaseLog/push`,
      data
    )
  },
  /**
   * 日志列表查询
   * @param size 每页大小
   * @param current 当前页
   * @param title 可查询条件
   * @param content 可查询条件
   */
  listPage(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-basic/releaseLog/listPage`,
      data
    )
  },
  /**
   *  用户已读版本日志
   * @param messageId 用户已读的id
   */
  readMessage(data) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/subscribe/readMessage`,
      data
    )
  },
  /**
   *  删除
   * @param messageId 用户已读的id
   */
  removeEdition(data) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-basic/releaseLog/remove`,
      data
    )
  }
}
