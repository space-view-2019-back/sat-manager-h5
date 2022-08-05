import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const BaseUrl = globalVariable.baseUrl.satManager

export default {
  /**
   * 查询用户指令序列
   */
  list (satelliteId) {
    return axios.post(`${BaseUrl}/sat-basic/userSequence/list`, { satelliteId })
  },
  /**
   * 添加或修改用户指令序列
   */
  saveOrUpdate (userSequence) {
    return axios.postJson(`${BaseUrl}/sat-basic/userSequence/saveOrUpdate`, userSequence)
  },
  /**
   * 删除用户指令序列
   */
  remove (id) {
    return axios.post(`${BaseUrl}/sat-basic/userSequence/remove`, { id })
  }
}
