import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const BaseUrl = globalVariable.baseUrl.satManager
export default {
  /**
   * 获取部件统计查询列表
   */
  getTotalQueryInfo(groupByUnit ) {
    return axios.post(`${BaseUrl}/sat-basic/satelliteUnit/getTotalQueryInfo`, {
      groupByUnit ,
    })
  },
  getTotalInfo(groupByUnit ) {
    return axios.post(`${BaseUrl}/sat-basic/satelliteUnitTotal/totalInfo`, {
      groupByUnit ,
    })
  },
 
}
