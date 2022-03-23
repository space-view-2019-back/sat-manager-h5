// 时间选择器快捷选项
import globalFunction from 'utils/globalFunction'

export const pickerOptions = {
  shortcuts: [
    globalFunction.generateShortcut('近1天', 'day', -2, true),
    globalFunction.generateShortcut('近2天', 'day', -3, true),
    globalFunction.generateShortcut('近3天', 'day', -4, true),
    globalFunction.generateShortcut('近4天', 'day', -5, true),
    globalFunction.generateShortcut('近5天', 'day', -6, true),
    globalFunction.generateShortcut('近6天', 'day', -7, true),
    globalFunction.generateShortcut('近1周', 'day', -8, true),
    globalFunction.generateShortcut('近2周', 'day', -15, true)
  ]
}
// 类型下拉框
export const typeOpt = [
  {
    value: 1,
    label: '测控'
  },
  {
    value: 2,
    label: '数传'
  },
  {
    value: 3,
    label: '成像'
  }
]
// 事件汇总
export const eventList = {
  // 查询
  query: 'getData',
  // 保存
  save: 'saveEditFun',
  change: 'changeFun',
  // 重置表格多选
  cancelCurrent: 'cancelCurrentFun',
  changeNumeric: 'changeNumericFun',
  // 分页
  current: 'handleCurrent',
  // 查看单条数据
  view: 'viewFun'
}
