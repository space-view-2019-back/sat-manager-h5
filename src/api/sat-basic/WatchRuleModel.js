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
    return axios.postJson(`${BaseUrl}/sat-basic/watchRule/translateExp`, {
      exp,
    })
  },
  /**
   * 公式（string）转Json
   * @param {{exp: String, satelliteId:String}} data
   */
  analysisExp(data) {
    return axios.postJson(`${BaseUrl}/sat-basic/watchRule/analysisExp`, data)
  },
  /**
   * 删除判读
   * @param {Array} removeIds
   */
  removeRuleByIds(versionId) {
    return axios.post(`${BaseUrl}/sat-basic/watchRule/remove`, {
      versionId,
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
    return axios.postJson(`${BaseUrl}/sat-basic/watchRule/queryList`, params)
  },
  /**
   * 获取故障配置
   */
  getErrorConfig(errorId) {
    return axios.get(`${BaseUrl}/sat-basic/watchRule/showErrorInfo/?errorId=${errorId}`)
  },
  /**
   * 获取规则列表
   */
  getRuleTypeList() {
    return axios.get(`${BaseUrl}/sat-basic/watchRule/ruleTypeList`)
  },
  /**
   * 获取规则列表
   * @param {String} queryType * 1 待处理 * 2 已处理 * 3 已发起
   */
  getApplyCenter(queryType, size, current) {
    return axios.postJson(`${BaseUrl}/sat-basic/watchRule/applyCenter`, {
      queryType,
      size,
      current,
    })
  },
  /**
   * 节点审批
   * @param {Array<String>} versionIdList
   * @param {Boolean} success
   * @param {String} description
   */
  operateRule(versionIdList, success, description) {
    return axios.postJson(`${BaseUrl}/sat-basic/watchRule/operateRule`, {
      versionIdList,
      success,
      description,
    })
  },
  /**
   * 审批移交
   * @param {String} versionId 版本id
   * @param {String} transmitUserId 移交的用户ID
   * @param {String} description 描述
   */
  applyTransfer(versionId, transmitUserId, description) {
    return axios.postJson(`${BaseUrl}/sat-basic/watchRule/applyTransfer`, {
      versionId,
      transmitUserId,
      description,
    })
  },
  /**
   * 审批取消(撤销)
   * @param {String} versionId 版本id
   */
  cancelApply(versionId) {
    return axios.post(`${BaseUrl}/sat-basic/watchRule/cancelApply`, {
      versionId,
    })
  },
  /**
   * 状态切换（禁用启用）
   * @param {String} versionId 版本id
   * @param {Boolean} enable 是否启用
   */
  changeStatus(versionId, enable) {
    return axios.postJson(`${BaseUrl}/sat-basic/watchRule/changeStatus`, {
      versionId,
      enable,
    })
  },
  /**
   * 审批日志
   * @param {String} versionId 版本id
   */
  queryApplyLog(versionId) {
    return axios.postJson(`${BaseUrl}/sat-basic/watchRule/queryApplyLog`, {
      versionId,
    })
  },
}
