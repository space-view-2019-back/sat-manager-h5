import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const BaseUrl = globalVariable.baseUrl.satManager

export default {
  /**
   * 获取目标列表
   */
  getTargetList() {
    return axios.get(`${BaseUrl}/sat-basic/targetRegion/list`)
  },
  /**
   * 删除目标
   */
  removeTarget(id) {
    return axios.post(`${BaseUrl}/sat-basic/targetRegion/remove`, {
      dataId: id,
    })
  },
  /**
   * 保存目标
   */
  saveTarget(params) {
    return axios.postJson(`${BaseUrl}/sat-basic/targetRegion/save`, params)
  },
}
