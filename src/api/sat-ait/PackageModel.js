// 卫星管理请求
import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const urlPath = globalVariable.baseUrl.satManager

export default {
  /**
   * 包列表
   * @param { {
   *  pkgCodeList: Array<String>,
   *  flag: Number,
   *  startTime: String,
   *  endTime: String,
   * } } params 参数
   */
  getListPage(params) {
    return axios.postJson(`${urlPath}/sat-ait/package/listPage`, params)
  },
  /**
   * 根据包查询参数
   * @param { String } satelliteGuid
   * @param { String } pkgTime
   * @param { String } pkgCode
   * @returns
   */
  getParamByPkg(satelliteGuid, pkgTime, pkgCode) {
    return axios.postJson(`${urlPath}/sat-ait/paramData/getParamByPkg`, {
      satelliteGuid,
      pkgTime,
      pkgCode,
    })
  },
  /**
   * 二进制文件下载
   * @param { String } name 文件名
   * @param { String } data 二进制文件内容
   * @returns
   */
  downloadBin(name, data) {
    return axios.post(
      `${urlPath}/sat-ait/basic/downloadBin`,
      {
        name,
        data,
      },
      {
        responseType: 'arraybuffer',
      }
    )
  },
  /**
   * 包列表
   * @param { {
   *  satelliteGuidList: Array<String>,
   *  startTime: String,
   *  endTime: String,
   * } } params 参数
   */
  getInslistPage(params) {
    return axios.postJson(`${urlPath}/sat-ait/instruction/listPage`, params)
  },
  /**
   * 遥测帧详情
   * @param { String } satelliteId
   * @param { String } frameId
   * @returns
   */
  getFrameDetail(satelliteId, frameId) {
    return axios.postJson(`${urlPath}/sat-ait/frame/detail`, {
      satelliteId,
      frameId,
    })
  },
}
