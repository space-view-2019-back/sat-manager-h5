import axios from '../utils/http'
import globalVariable from '../utils/globalVariable'

export default {
  /**
   * 获取b_param表数据
   * @param satelliteId 卫星id
   * @param paraCode 参数代号
   * @param paraCodeType 遥测包类型
   */
  getParamByCondition (satelliteId, paraCode, paraCodeType) {
    return axios.post(`${globalVariable.baseUrl.satManager}/param/getParamByCondition`, {
      satelliteId: satelliteId,
      paraCode: paraCode,
      paraCodeType: paraCodeType
    })
  },
  /**
   * 获取b_param表数据（分页）
   * @param satelliteId 卫星id
   * @param packageCode 参数包代号
   * @param currentPage 当前页
   * @param size 每页数据量
   */
  getParamByConditionPaging (satelliteId, packageCode, currentPage, size) {
    return axios.post(`${globalVariable.baseUrl.satManager}/param/getParamByConditionPaging`, {
      satelliteId: satelliteId,
      paraCode: packageCode,
      current: currentPage,
      size: size
    })
  },
  /**
   * 获取某星历史数据
   * @param satelliteId 卫星id
   */
  getHistoryByCondition (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/param/getParamByConditionPaging`, {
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
   * @param satelliteId 卫星id
   * @param paraCode 参数代号
   * @param paraCodeType 参数包代号
   */
  getParamSearchTreeOptions () {
    return axios.post(`${globalVariable.baseUrl.satManager}/param/getParamSearchTreeOptions`, {})
  }
}
