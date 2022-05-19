import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 获取指令发送队列，用于指令发送暂停时页面刷新的指令上注状态恢复
   * @param telemetryPlanId 遥测圈次id
   */
  getInsList (telemetryPlanId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/getInsList`, {
      telemetryPlanId: telemetryPlanId
    })
  },
  /**
   * 移除指令队列中的指令
   * @param telemetryPlanId 遥测圈次id
   * @param insId 指令id
   */
  removeIns (telemetryPlanId, insId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/removeIns`, {
      telemetryPlanId: telemetryPlanId,
      insId: insId
    })
  },
  /**
   * 指令发送中止
   * @param telemetryPlanId 遥测圈次id
   */
  stopInsSending (telemetryPlanId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/stopInsSending`, {
      telemetryPlanId: telemetryPlanId
    })
  },
  /**
   * 指令发送暂停
   * @param telemetryPlanId 遥测圈次id
   */
  suspendInsSending (telemetryPlanId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/suspendInsSending`, {
      telemetryPlanId: telemetryPlanId
    })
  },
  /**
   * 指令发送继续
   * @param telemetryPlanId 遥测圈次id
   */
  resumeInsSending (telemetryPlanId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/resumeInsSending`, {
      telemetryPlanId: telemetryPlanId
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
   * @param telemetryPlanId 测控圈次id
   * @param insertType 节点插入位置
   * @param insList 指令id列表
   * @param stationId 地面站id
   */
  insertIns (telemetryPlanId, insertType, insList, stationId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/insertIns`, {
      telemetryPlanId: telemetryPlanId,
      insertType: insertType,
      insList: JSON.stringify(insList),
      stationId: stationId
    })
  },
  /**
   * 添加盲发指令
   * @param telemetryPlanId 测控圈次id
   * @param insId 指令id
   * @param stationId 地面站id
   * @param satelliteId 卫星id
   */
  insertBlindIns (telemetryPlanId, insId, stationId, satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/insertBlindIns`, {
      telemetryPlanId: telemetryPlanId,
      insId: insId,
      stationId: stationId,
      satelliteId: satelliteId
    })
  },
  /**
   * 添加盲发数据块/指令块
   * @param telemetryPlanId 测控圈次id
   * @param insInfo 数据块/指令块信息
   * @param stationId 地面站id
   * @param satelliteId 卫星id
   */
  insertBlindBlockIns (telemetryPlanId, insInfo, stationId, satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/insertBlindBlockIns`, {
      telemetryPlanId: telemetryPlanId,
      insInfo: JSON.stringify(insInfo),
      stationId: stationId,
      satelliteId: satelliteId
    })
  },
  /**
   * 查看指令包装后发送内容
   * @param insIds 指令id数组
   */
  showInsContent (insIds) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/showInsContent`, {
      insIds: insIds
    })
  },
  /**
   * 获取卫星间接指令
   * @param satelliteId 卫星ID
   */
  getIndirectInstruction (satelliteId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/getIndirectInstruction`, {
      satelliteId
    })
  },
  /**
   * 添加自定义指令
   * @param ins 自定义指令
   */
  addInstruction (ins) {
    return axios.postJson(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/addInstruction`, ins)
  },
  /**
   * 删除系统中指令
   * @param id 指令ID
   */
  removeInstruction (id) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/removeInstruction`, { id })
  },
  /**
   * 禁用系统中指令
   * @param id 指令ID
   */
  disableInstruction (id) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/disableInstruction`, { id })
  },
  /**
   * 接收数据上注指令excel
   */
  handleUploadInstructionExcel (form) {
    console.log(process.env)
    return axios.postFile(`${globalVariable.baseUrl.satManager}/sat-instruction/instruction/handleUploadInstructionExcel`, form)
  }
}
