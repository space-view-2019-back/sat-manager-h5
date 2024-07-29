import { Enum } from 'utils/enum'

export default {
  /**
   * 块类型，与后端接口对应
   */
  blockCategory: new Enum()
    .add('INSTRUCTION_BLOCK', '指令块', 1)
    .add('DATA_BLOCK', '数据块', 2),
  /**
   * 星时偏移基准时间，与后端接口对应
   */
  offsetTimeType: new Enum()
    .add('TASK_START_TIME', '任务开始时间', 1)
    .add('TASK_END_TIME', '任务结束时间', 2),
  /**
   * 用户选项类型，与后端接口对应
   */
  userOptionType: new Enum()
    .add('FIXED_VALUE', '固定值', 1)
    .add('SELECTABLE_VALUE', '可选值', 2)
    .add('INPUT_VALUE', '用户输入值', 3)
    .add('DATA_BLOCK', '数据块"', 4)
    .add('ANGLE_CONVERT', '角度转换', 5)
    .add('INSTRUCTION', '指令码', 6)
}
