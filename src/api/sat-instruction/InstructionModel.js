import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取指令发送队列，用于指令发送暂停时页面刷新的指令上注状态恢复
   * @param satelliteId 所选卫星id
   */
  getInsList (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/getInsList`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 移除指令队列中的指令
   * @param satelliteId 所选卫星id
   * @param insId 指令id
   */
  removeIns (satelliteId, insId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/removeIns`, {
      satelliteId: satelliteId,
      insId: insId
    })
  },
  /**
   * 指令发送中止
   * @param satelliteId 所选卫星id
   */
  stopInsSending (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/stopInsSending`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 指令发送暂停
   * @param satelliteId 所选卫星id
   */
  suspendInsSending (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/suspendInsSending`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 指令发送继续
   * @param satelliteId 所选卫星id
   */
  resumeInsSending (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/resumeInsSending`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 根据卫星ID获取指令组
   * @param satelliteId 所选卫星id
   */
  queryInstructionGroupBySatelliteId (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/queryInstructionGroupBySatelliteId`, {
      satelliteId: satelliteId
    })
  },
  /**
   * 插入指令到指令队列
   * @param satelliteId:所选卫星id
   * @param insertType：节点插入位置
   * @param insList：指令id列表
   */
  insertIns (satelliteId, insertType, insList) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/insertIns`, {
      satelliteId: satelliteId,
      insertType: insertType,
      insList: insList
    })
  }
}
