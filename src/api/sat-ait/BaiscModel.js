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

  // 获取卫星子节点参数
  getCmdList(satelliteId) {
    return axios.postJson(`${urlPath}/sat-ait/basic/getCmdList`, {
      satelliteIdList: [satelliteId],
    })
  },

  // 获取卫星遥感参数
  getParamsList(satelliteId) {
    return axios.postJson(`${urlPath}/sat-ait/basic/getParamsList`, {
      satelliteIdList: [satelliteId],
    })
  },

  /**
   * 获取用户拥有权限的遥测包信息和参数信息
   * @param satelliteId 卫星id,可为空
   * @param {Boolean} isQueryGroup 是否追加查询分组信息
   */
  queryAuthedParamGroup(satelliteId = '', isQueryGroup = false) {
    return axios.post(`${urlPath}/sat-basic/user/queryAuthedParamGroup`, {
      satelliteId: '',
      isQueryGroup,
    })
  },

  // 多星是展示：公共参数
  // satelliteIds: [string]
  getComParamTree(satelliteIds) {
    return axios.postJson(`${urlPath}/sat-ait/basic/getComParamTree`, {
      satelliteIdList: satelliteIds,
    })
  },

  /**
   * 获取指令关联列表
   * @param { mainGuidList List<String>, subGuidList:  List<String> , endTime: string, startTime: string, joinTime: Integer    } params 参数
   */
  getJoinParam(data) {
    return axios.postJson(`${urlPath}/sat-ait/instruction/joinParam`, data)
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
  /**
   * 参数查询
   * @param { paramCodeList: Array<String>, startTime: string, endTime: string, flag: number, showInstructionInfo: boolean  } params 参数
   */
  getListForTable(data) {
    return axios.postJson(`${urlPath}/sat-ait/paramData/listForTable`, data)
  },
  /**
   * 参数曲线查询
   * @param {
   *  paramCodeList: Array<String> 卫星ID必传
   *  flag: Integer   0x30实时 0x31延时
   *  showInstructionInfo: boolean 是否关联指令查询（queryForTable接口用）
   *  startTime:  "yyyy-MM-dd HH:mm:ss" 开始时间
   *  endTime:  "yyyy-MM-dd HH:mm:ss" 结束时间
   *  }
   */
  getQueryForEcharts(data) {
    return axios.postJson(`${urlPath}/sat-ait/paramData/listForEcharts`, data)
  },
}
