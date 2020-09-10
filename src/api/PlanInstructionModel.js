import axios from 'utils/http'
import globalVariable from 'utils/globalVariable'

export default {
  /**
   * 批量插入圈次指令
   * @param includeExpired 是否包含已失效圈次
   */
  createInstructionBatch (planId, instructions) {
    return axios.post(`${globalVariable.baseUrl.satManager}/planInstruction/createBatch`, {
      planId: planId,
      instructionsJson: JSON.stringify(instructions)
    })
  }
}
