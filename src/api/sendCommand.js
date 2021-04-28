import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 卫星指令删除
   */
  deleteInstruction (data) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/sat-satellite/instruction/deleteInstruction`, {
      id: data
    })
  },
  /**
   * 卫星指令新增或修改
   * 修改携带id  否则为新增
   */
  saveOrUpdateInstruction (data) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/sat-satellite/instruction/saveOrUpdateInstruction`, {
      id: data
    })
  },
  /**
   * 卫星指令查询
   *
   */
  queryInstruction (data) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/sat-satellite/instruction/queryInstruction`, {
      satelliteId: data
    })
  },
  /**
   * 获取指令
   */
  queryInsGroupBySatId (data) {
    return axios.post('http://192.168.10.108:8081/instruction/queryInsGroupBySatId', {
      satelliteId: 1
    })
  },
  /*
  * 遥测参数查询
  * @param paramIds:参数id数组
  * @param paramType:参数类型 1-全部类型 2-实时遥测参数 3-延时遥测参数
  * @param timeType:查询时间类型 1-星上时间 2-插入时间
  * @param searchTimeRange:查询时间范围
  * @param isShowInstructionInfo:是否显示遥测指令 true-显示 false不显示
  * */
  paramData (paramIds, paramType, timeType, searchTimeRange, isShowInstructionInfo) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/paramData/query`, {
      paramIds: paramIds,
      paramType: paramType,
      timeType: timeType,
      searchTimeRange: searchTimeRange,
      isShowInstructionInfo: isShowInstructionInfo
    })
  }
}
