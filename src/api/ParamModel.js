import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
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
   * 获取1级为卫星名称，2级为遥测包名，3级为遥测参数的Tree
   */
  getSatPkgParamTree () {
    return axios.post(`${globalVariable.baseUrl.satManager}/param/getSatPkgParamTree`, {})
  },
  /**
   * 获取1级为卫星名称，2级为遥测包名，3级为遥测参数的Tree
   */
  getRoleSatPkgParamTree () {
    return axios.post(`${globalVariable.baseUrl.satManager}/param/getRoleSatPkgParamTree`, {})
  },
  /**
   * 获取符合条件的用户拥有权限的参数
   */
  getRoleParamsByCondition (condition) {
    return axios.post(`${globalVariable.baseUrl.satManager}/param/getRoleParamsByCondition`, {
      condition: JSON.stringify(condition),
    })
  }
}
