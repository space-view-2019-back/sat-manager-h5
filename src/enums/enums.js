import { Enum } from 'utils/enum'

export default {
  /**
   * 指令发送方式
   */
  instructionSendType: new Enum()
    .add('AUTO_SEND', '自动发送', 1)
    .add('MANUAL_SEND', '手动发送', 4),
  /**
   * 指令类型
   */
  instructionType: new Enum()
    .add('DIRECT_INSTRUCTION', '直接指令', 1)
    .add('INDIRECT_INSTRUCTION', '间接指令', 2)
    .add('PROGRAM_CONTROL_INSTRUCTION_BLOCK', '程控指令块', 3)
    .add('PROGRAM_CONTROL_DATA_BLOCK', '程控数据块', 4)
}
