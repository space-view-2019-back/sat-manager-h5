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
   * @param satelliteId:所选卫星id
   */
  queryInstruction (data) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/sat-satellite/instruction/queryInstruction`, {
      satelliteId: data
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
  },
  /*
 * 获取指令发送队列
 * @param satelliteId:所选卫星id
 * */
  getInsList (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/sat-instruction/instruction/getInsList`, {
      satelliteId: satelliteId
    })
  },
  /*
  * 移除指令队列中的指令
  * @param satelliteId:所选卫星id
  * @param insId:指令id
  * */
  removeIns (satelliteId, insId) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/sat-instruction/instruction/removeIns`, {
      satelliteId: satelliteId,
      insId: insId
    })
  },
  /*
  * 指令发送中止
  * @param satelliteId:所选卫星id
  * */
  stopInsSending (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/sat-instruction/instruction/stopInsSending`, {
      satelliteId: satelliteId
    })
  },
  /*
  * 指令发送暂停
  * @param satelliteId:所选卫星id
  * */
  suspendInsSending (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/sat-instruction/instruction/suspendInsSending`, {
      satelliteId: satelliteId
    })
  },
  /*
  * 指令发送继续
  * @param satelliteId:所选卫星id
  * */
  resumeInsSending (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/sat-instruction/instruction/resumeInsSending`, {
      satelliteId: satelliteId
    })
  },
  /*
  * 查询指令分组列表
  * @param satelliteId:所选卫星id
  * */
  queryInsGroupBySatId (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/sat-instruction/instruction/queryInsGroupBySatId`, {
      satelliteId: satelliteId
    })
  },
  /*
  * 查询指令分组列表
  * @param satelliteId:所选卫星id
  * @name 李
  * */
  queryInstructionGroupBySatelliteId (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/instruction/queryInstructionGroupBySatelliteId`, {
      satelliteId: satelliteId
    })
  },
  /*
  * 插入指令到指令队列
  * @param satelliteId:所选卫星id
  * @param insId：当前节点的指令ID
  * @param insList：指令id列表
  * @name 王
  * */
  insertIns (satelliteId, insId, insList) {
    return axios.post(`${globalVariable.baseUrl.mockUrl}/sat-instruction/instruction/insertIns`, {
      satelliteId: satelliteId,
      insId: insId,
      insList: insList
    })
  }

}
