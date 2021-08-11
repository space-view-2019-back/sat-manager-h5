import { Enum } from 'utils/enum'

export default {
  blockCategory: new Enum()
    .add('INSTRUCTION_BLOCK', '指令块', 1)
    .add('DATA_BLOCK', '数据块', 2),
  offsetTimeType: new Enum()
    .add('TASK_START_TIME', '任务开始时间', 1)
    .add('TASK_END_TIME', '任务结束时间', 2),
  userOptionType: new Enum()
    .add('FIXED_VALUE', '固定值', 1)
    .add('SELECTABLE_VALUE', '可选值', 2)
    .add('INPUT_VALUE', '用户输入值', 3)
}
