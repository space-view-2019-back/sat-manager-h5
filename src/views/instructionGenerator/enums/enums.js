import { Enum } from 'utils/enum'

export default {
  blockCategory: new Enum()
    .add('INSTRUCTION_BLOCK', '指令块', 1)
    .add('DATA_BLOCK', '数据块', 2)
}
