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
    .add('HANDLING_ERROR', '分包失败', 3)
}
