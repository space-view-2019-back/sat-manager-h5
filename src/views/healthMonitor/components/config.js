export const typeConfig = {
  1: '区间类',
  2: '计数类',
  3: '状态类',
}

export const menu = {
  PARAM_INFO: '参数名称',
  TOTAL_TYPE: '统计类型',
  MAX: '最大值',
  MIN: '最小值',
  AVG: '平均值',
  STATUS_RATIO: '状态比率',
  LAST_COUNT: '最后计数',
  EXCEPTION_PARAM: '异常参数',
  RESULT: '结论',
  EXCEPTION_RESULT: '异常结果分析',
}

export const visibleRanges = [
  {
    label: '私人可见',
    value: 1,
    type: 'danger',
  },
  {
    label: '公开可见',
    value: 2,
    type: 'success',
  },
  // {
  //   label: '指定组可见',
  //   value: 3,
  //   type: 'warning',
  // },
  {
    label: '指定人可见',
    value: 4,
    type: 'warning',
  },
]

// 配置类型
export const configurationTypes = [
  {
    label: '单星配置',
    value: 1,
  },
  {
    label: '星座配置',
    value: 2,
  },
]
