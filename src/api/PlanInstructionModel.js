import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 批量插入圈次指令
   * @param planId 遥测圈次ID
   * @param instructions 需要插入的指令Arr
   */
  saveInstructionBatch (planId, instructions) {
    return axios.post(`${globalVariable.baseUrl.satManager}/planInstruction/saveInstructionsBatch`, {
      planId: planId,
      instructionsJson: JSON.stringify(instructions)
    })
  },
  /**
   * 批量插入圈次指令
   * @param planId 遥测圈次ID
   */
  getInstructionsByPlanId (planId) {
    return axios.post(`${globalVariable.baseUrl.satManager}/planInstruction/getInstructionsByPlanId`, {
      planId: planId
    })
  }
}
