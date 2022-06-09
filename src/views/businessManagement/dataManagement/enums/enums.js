import { Enum } from 'utils/enum'

export default {
  /**
   * 任务数据处理类型，与后端TaskDataStatusEnum对应
   */
  handleStatusEnum: new Enum()
    .add('WAITING', '未处理', 0)
    .add('HANDLING', '处理中', 1)
    .add('HANDLE_SUCCESS', '处理成功', 2)
    .add('HANDLE_FAIL', '处理失败', 3),
  /**
   * 任务数据处理类型，与后端TaskDataStatusEnum对应
   */
  taskTypeEnum: new Enum()
    .add('TELEMETRY_PLAN', '测控任务', 1)
    .add('DATA_TRANSMISSION_TASK', '数传任务', 2)
    .add('IMAGING_TASK', '成像任务', 3),
  /**
   * 数据处理状态对应的显示颜色
   */
  handleStatusColorEnum: new Enum()
    .add('WAITING', '未处理', '#e6a23c')
    .add('HANDLING', '处理中', '#409eff')
    .add('HANDLE_SUCCESS', '处理成功', '#67c23a')
    .add('HANDLE_FAIL', '处理失败', '#f56c6c'),
  /**
   * 文件存储路径，与后端FilePathTypeEnum对应
   */
  filePathEnum: new Enum()
    .add('FTP', 'FTP/SFTP', 1)
    .add('OBS', 'OBS', 2)
    .add('LOCAL_ABSOLUTE', '本地绝对路径', 3)
    .add('LOCAL_RELATIVE', '本地相对路径', 4)
}
