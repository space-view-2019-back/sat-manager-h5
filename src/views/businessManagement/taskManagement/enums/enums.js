import { Enum } from 'utils/enum'

export default {
  /**
   * 指令模板类型，与后端接口对应
   */
  templateType: new Enum()
    .add('DATA_TRANSMISSION_TEMPLATE', '数传指令模板', 1)
    .add('IMAGING_TEMPLATE', '成像指令模板', 2),
  /**
   * 任务类型，与后端接口对应
   */
  taskType: new Enum()
    .add('TELEMETRY_PLAN', '测控任务', 1)
    .add('DATA_TRANSMISSION_TASK', '数传任务', 2)
    .add('IMAGING_TASK', '成像任务', 3),
  /**
   * 任务类型，与后端接口对应
   */
  instructionSendFlag: new Enum()
    .add('NOT_SEND', '未上注', 0)
    .add('SEND_SUCCESS', '上注成功', 1)
    .add('SEND_ERROR', '上注失败', 2),
  /**
   * 任务类型，与后端接口对应
   */
  datFileParseFlag: new Enum()
    .add('NOT_HANDLE', '未处理', 0)
    .add('HANDLING', '分包中', 1)
    .add('HANDLING_SUCCESS', '分包成功', 2)
    .add('HANDLING_ERROR', '分包失败', 3),
  /**
   * 指令发送状态，与后端InstructionStatusEnum对应
   */
  sendStatus: new Enum()
    .add('HANDLE_WAITING', '等待处理中', 0)
    .add('PREJUDGE_GOING', '前判进行中', 12).add('PREJUDGE_SUCCESS', '前判成功', 13).add('PREJUDGE_WRONG', '前判失败', 14)
    .add('SEND_WAITING', '发送等待中', 21).add('SEND_SUCCESS', '发送成功', 23).add('SEND_ERROR', '发送失败', 24)
    .add('AFTERJUDGE_WAITING', '后判等待中', 31).add('AFTERJUDGE_GOING', '后判进行中', 32).add('AFTERJUDGE_ERROR', '后判失败', 34)
    .add('HANDLE_SUCCESS', '判读成功', 41)
    .add('STOP_SEND', '停止发送', 51).add('REMOVE', '逻辑移除', 52).add('SKIP_SEND', '跳过发送', 53),
  /**
   * 指令类型，与后端对应
   */
  instructionType: new Enum()
    .add('DIRECT_INSTRUCTION', '直接指令', 1)
    .add('INDIRECT_INSTRUCTION', '间接指令', 2)
    .add('INSTRUCTION_BLOCK', '程控指令块', 3)
    .add('DATA_BLOCK', '程控数据块', 4)
}
