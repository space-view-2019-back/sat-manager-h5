import { Enum } from 'utils/enum'

export default {
  /**
   * 指令发送前后判状态
   */
  judgeStatus: new Enum()
    .add('JUDGING', '判断中', 0)
    .add('SUCCESS', '判断成功', 1)
    .add('FAIL', '判断失败', 2),
  /**
   * 当前圈次状态
   */
  queueStatus: new Enum()
    .add('INTERRUPTED', '圈次中止', 0)
    .add('STOPPED', '圈次中止', 1)
    .add('STARTED', '已开始', 2)
    .add('NOT_START', '未开始', 3),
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
