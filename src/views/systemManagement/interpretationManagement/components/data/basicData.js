import fun from 'utils/globalFunction'

/**
 * 创建随机id,编辑时
 * @param {'create' | 'draft' | 'modify'} mode
 */
// export const createFakeId = (mode) => {
//   if(mode === 'create')
// }

/**
 * 创建判读管理基础数据集
 * @returns {}
 */
export const createFlowTemplate = () => {
  return {
    type: '',
    typeId: '',
    errorInfo: {
      id: '',
      code: '',
      name: '',
      mainSystem: '',
      relatedSystem: '',
      priority: '',
      presetLevel: null,
      level: null,
    },
    successHandleConfig: [
      {
        title: '钉钉报警',
        url: 'sat-information/dingTalk/sendMessage',
        selected: false,
        children: [
          {
            name: '消息内容',
            component: 'input',
            placeholder: '请输入报警消息内容',
            param: 'message',
            message: '',
          },
          {
            name: '通知人员',
            component: 'UserSelect',
            placeholder: '请选择通知人员',
            param: 'persons',
            persons: '',
          },
        ],
      },
      {
        title: '暂停指令队列',
        url: 'sat-instruction/instructionQueue/suspend',
        selected: false,
      },
    ],
    failHandleConfig: [
      {
        title: '钉钉报警',
        url: 'sat-information/dingTalk/sendMessage',
        selected: false,
        children: [
          {
            name: '消息内容',
            component: 'input',
            placeholder: '请输入报警消息内容',
            param: 'message',
            message: '',
          },
          {
            name: '通知人员',
            component: 'UserSelect',
            placeholder: '请选择通知人员',
            param: 'persons',
            persons: '',
          },
        ],
      },
      {
        title: '暂停指令队列',
        url: 'sat-instruction/instructionQueue/suspend',
        selected: false,
      },
    ],
    satelliteId: '',
    formula: '',
    formulaInfo: {
      id: '',
      fakeId: fun.getSnowFlakeId(),
      type: 'branch',
      form: null,
      logic: '',
      isLast: true,
      children: [
        {
          id: '',
          fakeId: fun.getSnowFlakeId(),
          type: 'condition',
          form: {
            paramCode: '',
            ruleType: '',
            paramSize: 0,
            resendCount: 1,
            values: [],
          },
          logic: '',
          isLast: true,
        },
      ],
    },
  }
}

/* 故障指令处置 */
export const createAutoHandleConfig = () => {
  return {
    title: '自动处置',
    url: 'sat-auto/error/handle',
    selected: false,
    children: [
      {
        name: '处置指令配置',
        component: 'InsQueueConfig',
        param: 'config',
        config: [
          {
            type: 'instruction',
            id: '',
            fakeId: fun.getSnowFlakeId(),
            parentId: '',
            preFormula: '',
            postFormula: '',
            preFormulaInfo: {
              id: '',
              fakeId: fun.getSnowFlakeId(),
              type: 'branch',
              form: null,
              logic: '',
              isLast: true,
              children: [
                {
                  id: '',
                  fakeId: fun.getSnowFlakeId(),
                  type: 'condition',
                  form: {
                    paramCode: '',
                    ruleType: '',
                    paramSize: 0,
                    resendCount: 1,
                    values: [],
                  },
                  logic: '',
                  isLast: true,
                },
              ],
            },
            postFormulaInfo: {
              id: '',
              fakeId: fun.getSnowFlakeId(),
              type: 'branch',
              form: null,
              logic: '',
              isLast: true,
              children: [
                {
                  id: '',
                  fakeId: fun.getSnowFlakeId(),
                  type: 'condition',
                  form: {
                    paramCode: '',
                    ruleType: '',
                    paramSize: 0,
                    resendCount: 1,
                    values: [],
                  },
                  logic: '',
                  isLast: true,
                },
              ],
            },
            errorId: '',
            sort: 1,
            instructionId: '',
            tempInstructionId: '',
            children: [],
          },
        ],
      },
      /* 交互式确认先不要 */
      // {
      //   name: '交互式确认',
      //   component: 'switch',
      //   param: 'needConfirm',
      //   needConfirm: false,
      // },
    ],
  }
}

/**
 * 条件映射标
 */
export const conditionMaps = {
  info: {
    计数类: [
      { type: '计数类', desc: '模加', code: 'modularAdd', paramSize: 2 },
      { type: '计数类', desc: '范围变化', code: 'rangeChange', paramSize: 2 },
    ],
    变化类: [{ type: '变化类', desc: '不更新', code: 'notUpdate', paramSize: 1 }],
    趋势类: [
      { type: '趋势类', desc: '递增', code: 'incr', paramSize: 0 },
      { type: '趋势类', desc: '递减', code: 'decr', paramSize: 0 },
      { type: '趋势类', desc: '不变', code: 'remain', paramSize: 0 },
      { type: '趋势类', desc: '上升趋势', code: 'up', paramSize: 0 },
      { type: '趋势类', desc: '下降趋势', code: 'down', paramSize: 0 },
    ],
    状态类: [
      { type: '状态类', desc: '在给定值中', code: 'in', paramSize: 1 },
      { type: '状态类', desc: '不在给定值中', code: 'notIn', paramSize: 1 },
    ],
    阈值类: [
      { type: '阈值类', desc: '大于', code: 'gt', paramSize: 1 },
      { type: '阈值类', desc: '大于等于', code: 'ge', paramSize: 1 },
      { type: '阈值类', desc: '小于', code: 'lt', paramSize: 1 },
      { type: '阈值类', desc: '小于等于', code: 'le', paramSize: 1 },
      { type: '阈值类', desc: '等于', code: 'eq', paramSize: 1 },
      { type: '阈值类', desc: '不等于', code: 'ne', paramSize: 1 },
      { type: '阈值类', desc: '在范围内', code: 'between', paramSize: 2 },
      { type: '阈值类', desc: '不在范围内', code: 'notBetween', paramSize: 2 },
    ],
  },
}

/**
 * 判读类型可选列表
 */
export const judgeTypeOptions = [
  {
    value: '',
    label: '所有类型',
  },
  {
    value: 1,
    label: '直接指令公共前/后判',
  },
  {
    value: 2,
    label: '间接指令公共前/后判',
  },
  {
    value: 3,
    label: '程控数据块公共前/后判',
  },
  {
    value: 4,
    label: '程控指令块公共前/后判',
  },
  {
    value: 5,
    label: '指令私有前/后判',
  },
  {
    value: 6,
    label: '故障指令私有前/后判',
  },
  {
    value: 7,
    label: '故障指令组私有前/后判',
  },
  {
    value: 10,
    label: '遥测参数判读规则',
  },
  {
    value: 11,
    label: '自定义参数判读规则',
  },
  {
    value: 20,
    label: '故障判读规则',
  },
]

/**
 * 创建条件
 */
export const createCondition = () => {
  let newItem = {
    id: '',
    fakeId: fun.getSnowFlakeId(),
    type: 'condition',
    form: null,
    logic: '',
    isLast: true,
    form: {
      paramCode: '',
      ruleType: '',
      paramSize: 0,
      resendCount: 1,
      values: [],
    },
  }
  return newItem
}

/**
 * 创建分支
 */
export const createBranchCondition = () => {
  let newItem = {
    id: '',
    fakeId: fun.getSnowFlakeId(),
    type: 'branch',
    form: null,
    logic: '',
    isLast: true,
    children: [],
  }
  newItem.children.push(createCondition())
  return newItem
}

/**
 * 创建指令
 */
export const createInstruction = () => {
  return {
    type: 'instruction',
    id: '',
    fakeId: fun.getSnowFlakeId(),
    parentId: '',
    preFormula: '',
    postFormula: '',
    preFormulaInfo: createBranchCondition(),
    postFormulaInfo: createBranchCondition(),
    errorId: '',
    sort: 1,
    instructionId: '',
    tempInstructionId: '',
    children: [],
  }
}

/**
 * 创建group
 */
export const createGroup = () => {
  let newIns = createInstruction()
  let newGroup = {
    type: 'group',
    id: '',
    fakeId: fun.getSnowFlakeId(),
    parentId: '',
    preFormula: '',
    postFormula: '',
    preFormulaInfo: createBranchCondition(),
    postFormulaInfo: createBranchCondition(),
    errorId: '',
    sort: 1,
    instructionId: '',
    children: [],
  }
  newIns.parentId = newGroup.fakeId
  newGroup.children.push(newIns)
  return newGroup
}

/**
 * @returns 创建分支
 */
export const createBranch = () => {
  let newBranch = {
    type: 'branch',
    id: '',
    fakeId: fun.getSnowFlakeId(),
    parentId: '',
    preFormula: '',
    postFormula: '',
    errorId: '',
    sort: 1,
    instructionId: '',
    children: [],
  }
  /* 创建两个group */
  for (let i = 0; i < 2; i++) {
    let newGroup = createGroup()
    newGroup.parentId = newBranch.fakeId
    newBranch.children.push(newGroup)
  }
  return newBranch
}
