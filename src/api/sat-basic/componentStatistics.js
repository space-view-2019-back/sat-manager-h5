import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const BaseUrl = globalVariable.baseUrl.satManager
export default {
  /**
   * 获取部件统计查询列表
   */
  getTotalQueryInfo(groupByUnit) {
    return axios.post(`${BaseUrl}/sat-basic/satelliteUnit/getTotalQueryInfo`, {
      groupByUnit,
    })
  },
  /**
   * 统计列表
   */
  getTotalInfo(data) {
    return axios.postJson(`${BaseUrl}/sat-basic/satelliteUnitTotal/totalInfo`, data)
  },

  /**
   * 统计详情
   */
  getTotalDetail(data) {
    return axios.postJson(`${BaseUrl}/sat-basic/satelliteUnitTotal/totalDetail`, data)
  },
}
