// 卫星管理请求
import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const urlPath = globalVariable.baseUrl.satManager

export default {
  /**
   * 型号，批次，卫星列表
   */
  getStyleBatchSateliteList() {
    return axios.get(`${urlPath}/sat-ait/basic/getStyleBatchSateliteList`)
  },
  getCmdList(satelliteId) {
    return axios.postJson(`${urlPath}/sat-ait/basic/getCmdList`, {
      satelliteIdList: [satelliteId]
    })
  },
  // /sat-ait/basic/getCmdList
  /**
   * 
   * @param { String } satelliteId 
   * @returns 
   */
  getCmdList(satelliteId) {
    return axios.postJson(`${urlPath}/sat-ait/basic/getCmdList`, {
      satelliteIdList: [satelliteId]
    })
  },
  /**
   * 获取当前卫星下遥测包列表
   * @param { Array<String> } satelliteIdList 卫星id
   */
  getPackageList(satelliteIdList) {
    return axios.postJson(`${urlPath}/sat-ait/basic/getPackageList`, {
      satelliteIdList,
    })
  },
  /**
   * 获取所有遥测包列表
   */
  getPackageTree() {
    return axios.get(`${urlPath}/sat-ait/basic/getPackageTree`)
  },
}
