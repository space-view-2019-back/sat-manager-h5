import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const BaseUrl = globalVariable.baseUrl.satManager
export default {
  /**
   * Json转公式（string）
   */
  transToExp(form) {
    return axios.postJson(`${BaseUrl}/sat-basic/watchRule/transToExp`, form)
  },
  /**
   * 公式转描述
   * @param {String} exp
   */
  translateExp(exp) {
    return axios.post(`${BaseUrl}/sat-basic/watchRule/translateExp`, {
      exp,
    })
  },
  /**
   * 公式（string）转Json
   * @param {{exp: String, satelliteId:String}} data
   */
  analysisExp(data) {
    return axios.post(`${BaseUrl}/sat-basic/watchRule/analysisExp`, data)
  },
  /**
   * 删除判读
   * @param {Array} removeIds
   */
  removeRuleByIds(removeIds) {
    return axios.post(`${BaseUrl}/sat-basic/watchRule/remove`, {
      removeIds,
    })
  },
  /**
   * 保存判读配置
   */
  saveOrUpdateList(config) {
    return axios.postJson(`${BaseUrl}/sat-basic/watchRule/saveOrUpdateList`, config)
  },
  /**
   * 获取已配置列表
   */
  queryRuleList(params) {
    return axios.postJson(`${BaseUrl}/sat-basic/watchRule/queryList`, {
      ...params,
      size: 5000,
      current: 1,
    })
  },
  /**
   * 获取故障配置
   */
  getErrorConfig(errorId) {
    return axios.post(`${BaseUrl}/sat-basic/watchRule/showErrorInfo/?errorId=${errorId}`)
  },
  /**
   * 获取规则列表
   */
  getRuleTypeList() {
    return axios.post(`${BaseUrl}/sat-basic/watchRule/ruleTypeList`)
  },
}
