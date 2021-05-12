import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 卫星指令删除
   */
  deleteInstruction (data) {
    return axios.post(`${globalVariable.baseUrl.localUrl}/sat-satellite/instruction/deleteInstruction`, {
      id: data
    })
  },
  /**
   * 卫星指令新增或修改
   * 修改携带id  否则为新增
   */
  saveOrUpdateInstruction (data) {
    return axios.post(`${globalVariable.baseUrl.localUrl}/sat-satellite/instruction/saveOrUpdateInstruction`, {
      id: data
    })
  },
  /**
   * 卫星指令查询
   * @param satelliteId:所选卫星id
   */
  queryInstruction (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.localUrl}/sat-instruction/instruction/queryInstruction`, {
      satelliteId: satelliteId
    })
  },
  /*
 * 获取指令发送队列
 * @param satelliteId:所选卫星id
 * */
  getInsList (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.localUrl}/sat-instruction/instruction/getInsList`, {
      satelliteId: satelliteId
    })
  },
  /*
  * 移除指令队列中的指令
  * @param satelliteId:所选卫星id
  * @param insId:指令id
  * */
  removeIns (satelliteId, insId) {
    return axios.post(`${globalVariable.baseUrl.localUrl}/sat-instruction/instruction/removeIns`, {
      satelliteId: satelliteId,
      insId: insId
    })
  },
  /*
  * 指令发送中止
  * @param satelliteId:所选卫星id
  * */
  stopInsSending (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.localUrl}/sat-instruction/instruction/stopInsSending`, {
      satelliteId: satelliteId
    })
  },
  /*
  * 指令发送暂停
  * @param satelliteId:所选卫星id
  * */
  suspendInsSending (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.localUrl}/sat-instruction/instruction/suspendInsSending`, {
      satelliteId: satelliteId
    })
  },
  /*
  * 指令发送继续
  * @param satelliteId:所选卫星id
  * */
  resumeInsSending (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.localUrl}/sat-instruction/instruction/resumeInsSending`, {
      satelliteId: satelliteId
    })
  },
  /*
  * 根据卫星ID获取指令组
  * @param satelliteId:所选卫星id
  * @name 李
  * */
  queryInstructionGroupBySatelliteId (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.localUrl}/sat-instruction/instruction/queryInstructionGroupBySatelliteId`, {
      satelliteId: satelliteId
    })
  },
  /*
  * 插入指令到指令队列
  * @param satelliteId:所选卫星id
  * @param insertType：节点插入位置
  * @param insList：指令id列表
  * @name 王
  * */
  insertIns (satelliteId, insertType, insList) {
    return axios.post(`${globalVariable.baseUrl.localUrl}/sat-instruction/instruction/insertIns`, {
      satelliteId: satelliteId,
      insertType: insertType,
      insList: insList
    })
  },
  /*
  * 查询快速序列列表
  * @param satelliteId:所选卫星id
  * */
  querySequenceList (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.localUrl}/sat-instruction/instruction/querySequenceList`, {
      satelliteId: satelliteId
    })
  }

}
