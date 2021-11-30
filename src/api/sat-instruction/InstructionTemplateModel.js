import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'
const urlPath = globalVariable.baseUrl.satManager

export default {
  /**
   * 根据卫星ID获取指令模板及模板详情
   * @param satelliteId 卫星id
   * @param templateType 任务指令模板类型
   */
  getInstructionTemplateDetails (satelliteId, templateType) {
    return axios.post(`${urlPath}/sat-instruction/instructionTemplate/getInstructionTemplateDetails`, {
      satelliteId: satelliteId,
      templateType: templateType
    })
  },
  /**
   * 获取卫星数据块模板
   * @param satelliteId 卫星id
   */
  getDataBlockTemplateDetails (satelliteId) {
    return axios.post(`${urlPath}/sat-instruction/instructionTemplate/getDataBlockTemplateDetails`, {
      satelliteId
    })
  },
  /**
   * 获取卫星指令块模板
   * */
  getInstructionBlockTemplateDetails (satelliteId) {
    return axios.post(`${urlPath}/sat-instruction/instructionTemplate/getInstructionBlockTemplateDetails`, {
      satelliteId
    })
  },
  /**
   * 根据指令模板生成模板指令
   *
   * @param satelliteId         卫星id
   * @param templateId          指令模板id
   * @param startTime           任务开始时间
   * @param endTime             任务结束时间
   * @param idSelectedOptionMap key-b_instruction_block_category_detail或b_data_block_type_detail表id value-用户的选项或输入值
   */
  generateTemplateInstruction (satelliteId, templateId, startTime, endTime, idSelectedOptionMap) {
    return axios.post(`${globalVariable.baseUrl.satManager}/sat-instruction/instructionTemplate/generateTemplateInstruction`, {
      satelliteId: satelliteId,
      templateId: templateId,
      startTime: startTime,
      endTime: endTime,
      idSelectedOptionMap: JSON.stringify(idSelectedOptionMap)
    })
  }
}
