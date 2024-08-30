import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

const urlPath = globalVariable.baseUrl.satManager

export default {
  /**
   * 根据卫星ID获取指令模板及模板详情
   * @param satelliteId 卫星id
   * @param templateType 任务指令模板类型
   */
  getInstructionTemplateDetails(satelliteId, templateType) {
    return axios.post(
      `${urlPath}/sat-instruction/instructionTemplate/getInstructionTemplateDetails`,
      {
        satelliteId: satelliteId,
        templateType: templateType,
      }
    )
  },
  /**
   * 获取卫星数据块模板
   * @param satelliteId 卫星id
   */
  getDataBlockTemplateDetails(satelliteId) {
    return axios.post(
      `${urlPath}/sat-instruction/instructionTemplate/getDataBlockTemplateDetails`,
      {
        satelliteId,
      }
    )
  },
  /**
   * 指令模板状态设置
   * @param id 模板id
   * @param openApi 是否打开 Boolean
   */
  changeOpenApiStatus(data) {
    return axios.postJson(
      `${urlPath}/sat-instruction/instructionTemplate/changeOpenApiStatus`,
      data
    )
  },
  /**
   * 获取卫星指令块模板
   * @param satelliteId 卫星id
   * */
  getInstructionBlockTemplateDetails(satelliteId) {
    return axios.post(
      `${urlPath}/sat-instruction/instructionTemplate/getInstructionBlockTemplateDetails`,
      {
        satelliteId,
      }
    )
  },
  /**
   * 获取卫星数据块数据域模板
   * @param satelliteId 卫星id
   */
  getDataBlockContentTemplateDetails(satelliteId) {
    return axios.post(
      `${urlPath}/sat-instruction/instructionTemplate/getDataBlockContentTemplateDetails`,
      {
        satelliteId,
      }
    )
  },
  /**
   * 添加或更新数据块数据域模板
   * @param params 信息
   */
  saveOrUpdateDataBlockContentTemplate(params) {
    return axios.postJson(
      `${urlPath}/sat-instruction/instructionTemplate/saveOrUpdateDataBlockContentTemplate`,
      params
    )
  },
  /**
   * 添加或更新指令模板
   * @param params 信息
   */
  saveOrUpdateInstructionTemplate(params) {
    return axios.postJson(
      `${urlPath}/sat-instruction/instructionTemplate/saveOrUpdateInstructionTemplate`,
      params
    )
  },
  /**
   * 添加或更指令块模板
   * @param params 信息
   */
  saveOrUpdateInstructionBlockTemplate(params) {
    return axios.postJson(
      `${urlPath}/sat-instruction/instructionTemplate/saveOrUpdateInstructionBlockTemplate`,
      params
    )
  },
  /**
   * 删除指令模板/指令块模板/数据块模板/数据块数据域模板接口
   * @param type 模板类型 1-指令模板 2-指令块模板 3-数据块模板 4-数据块数据域模板
   * @param id 被删除模板的id
   * */
  removeTemplate({ type, id }) {
    return axios.post(`${urlPath}/sat-instruction/instructionTemplate/remove`, {
      type,
      id,
    })
  },
  // 添加或更新数据块模板
  /**
   * 删除指令模板/指令块模板/数据块模板/数据块数据域模板接口
   * @params 参数
   * */
  saveOrUpdateDataBlockTemplate(params) {
    return axios.postJson(
      `${urlPath}/sat-instruction/instructionTemplate/saveOrUpdateDataBlockTemplate`,
      params
    )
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
  generateTemplateInstruction(
    satelliteId,
    templateId,
    startTime,
    endTime,
    idSelectedOptionMap
  ) {
    return axios.post(
      `${globalVariable.baseUrl.satManager}/sat-instruction/instructionTemplate/generateTemplateInstruction`,
      {
        satelliteId: satelliteId,
        templateId: templateId,
        startTime: startTime,
        endTime: endTime,
        idSelectedOptionMap: JSON.stringify(idSelectedOptionMap),
      }
    )
  },
  /**
   * 根据指令模板生成模板指令
   *
   * @param satelliteId         卫星id
   * @param instructionTemplate 指令模板内容
   * @param startTime           任务开始时间
   * @param endTime             任务结束时间
   * @param idSelectedOptionMap key-b_instruction_block_category_detail或b_data_block_type_detail表id value-用户的选项或输入值
   */
  generateCustomTemplateInstruction(
    satelliteId,
    instructionTemplate,
    startTime,
    endTime,
    idSelectedOptionMap,
    applicationId
  ) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-instruction/instructionTemplate/generateCustomTemplateInstruction`,
      {
        satelliteId: satelliteId,
        instructionTemplate: instructionTemplate,
        startTime: startTime,
        endTime: endTime,
        idSelectedOptionMap: idSelectedOptionMap,
        applicationId: applicationId,
      }
    )
  },
  /**
    * 卫星ID
    @param satelliteId;
    * 模板ID
    @param templateId;
    * 查询时间段-开始
    @param startTime;
    * 查询时间段-结束
    @param endTime;
  */
  instructionApplicationListPage(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-instruction/instructionApplication/listPage`,
      data
    )
  },
  /**
    * 数据ID
    @param dataId;
    * 描述
    @param description;
  */
  instructionApplicationReject(data) {
    return axios.postJson(
      `${globalVariable.baseUrl.satManager}/sat-instruction/instructionApplication/reject`,
      data
    )
  },
  /**
   * 上注申请未处理统计
   */
  instructionApplicationUnHandleCount() {
    return axios.get(
      `${globalVariable.baseUrl.satManager}/sat-instruction/instructionApplication/unHandleCount`
    )
  },
}
