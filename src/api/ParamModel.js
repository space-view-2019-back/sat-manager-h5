import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取b_param表数据（分页）
   * @param condition 查询条件
   * @param page 分页参数
   */
  getParamByConditionPaging (condition, page) {
    return axios.post(`${globalVariable.baseUrl.satManager}/param/getParamByConditionPaging`, {
      condition: JSON.stringify(condition),
      page: JSON.stringify(page)
    })
  },
  /**
   * 获取某星历史数据
   * @param satelliteId 卫星id
   */
  getHistoryByCondition (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/param/getHistoryByCondition`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 获取param select的options
   * @param satelliteId 卫星id
   * @param paraCode 参数代号
   * @param paraCodeType 参数包代号
   */
  getParamSelectOptions (satelliteId, paraCode, paraCodeType) {
    return axios.post(`${globalVariable.baseUrl.satManager}/param/getParamSelectOptions`, {
      satelliteId: satelliteId,
      paraCode: paraCode,
      paraCodeType: paraCodeType
    })
  },
  /**
   * 获取param select的options
   */
  getParamSearchTreeOptions () {
    return axios.post(`${globalVariable.baseUrl.satManager}/param/getParamSearchTreeOptions`, {})
  }
}
