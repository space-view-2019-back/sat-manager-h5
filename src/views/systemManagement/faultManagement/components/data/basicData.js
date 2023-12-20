import fun from 'utils/globalFunction'

/**
 * 创建判读管理基础数据集
 */
export const createTemplate = () => {
  return {
    type: '',
    ruleTitle: '', // 规则名称/标题必填
    ruleDesc: '', // 规则描述
    typeId: '', // 规则参数、判读关联数据id，如指令id、遥测参数id、自定义参数id、故障id
    handleConfig: {
      dingHandleConfig: {
        open: true,
        message: '',
        personList: [],
      },
      queueOperate: null, // 队列操作
      autoHandle: false, // 是否启动故障
    }, // 判读失败执行措施
    formulaResult: true, // 预期执行结果
    satelliteId: '', // 卫星ID
    validCount: 1, //持续校验次数
    unitId: '', // 关联部件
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
            paramId: '',
            paramCode: '',
            ruleType: '',
            values: [],
          },
          logic: '',
          isLast: true,
        },
      ],
    },
    errorInfo: {
      id: '',
      code: '',
      name: '',
      description: '',
      /* 预设故障等级（1-灾难性故障 2-关键性故障 3-非主要故障 4-轻度故障） */
      presetLevel: null,
      mainSystem: '',
      relatedSystem: '',
      priority: '',
      assoComponent: '', // 新增？
      level: null,
    },
    verifyList: [],
    applyList: [],
  }
}

/**
 * 创建判读管理基础数据集
 * @returns {}
 */
export const createFlowTemplate = () => {
  return {
    type: '',
    typeId: '',
    ruleDesc: '',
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
            paramId: '',
            paramCode: '',
            ruleType: '',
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
          // {
          //   type: 'instruction',
          //   id: '',
          //   fakeId: fun.getSnowFlakeId(),
          //   parentId: '',
          //   preFormula: '',
          //   postFormula: '',
          //   preFormulaInfo: {
          //     id: '',
          //     fakeId: fun.getSnowFlakeId(),
          //     type: 'branch',
          //     form: null,
          //     logic: '',
          //     isLast: true,
          //     children: [
          //       {
          //         id: '',
          //         fakeId: fun.getSnowFlakeId(),
          //         type: 'condition',
          //         form: {
          //           paramCode: '',
          //           ruleType: '',
          //           paramSize: 0,
          //           resendCount: 1,
          //           values: [],
          //         },
          //         logic: '',
          //         isLast: true,
          //       },
          //     ],
          //   },
          //   postFormulaInfo: {
          //     id: '',
          //     fakeId: fun.getSnowFlakeId(),
          //     type: 'branch',
          //     form: null,
          //     logic: '',
          //     isLast: true,
          //     children: [
          //       {
          //         id: '',
          //         fakeId: fun.getSnowFlakeId(),
          //         type: 'condition',
          //         form: {
          //           paramCode: '',
          //           ruleType: '',
          //           paramSize: 0,
          //           resendCount: 1,
          //           values: [],
          //         },
          //         logic: '',
          //         isLast: true,
          //       },
          //     ],
          //   },
          //   errorId: '',
          //   sort: 1,
          //   instructionId: '',assoIns: '',//关联指令
          //   tempInstructionId: '',
          //   children: [],
          // },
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
 * 判读类型可选列表
 */
export const judgeTypeOptionsGroup = [
  {
    label: '所有类型',
    options: [
      {
        value: '',
        label: '所有类型',
      },
    ],
  },
  {
    label: '指令公共前/后判',
    options: [
      // {
      //   value: 1,
      //   label: '直接指令公共前/后判',
      // },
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
    ],
  },
  {
    label: '指令私有前/后判',
    options: [
      {
        value: 5,
        label: '指令私有前/后判',
      },
      // {
      //   value: 6,
      //   label: '故障指令私有前/后判',
      // },
      // {
      //   value: 7,
      //   label: '故障指令组私有前/后判',
      // },
    ],
  },
  {
    label: '参数判读报警',
    options: [
      {
        value: 10,
        label: '遥测参数判读规则',
      },
      {
        value: 11,
        label: '自定义参数判读规则',
      },
    ],
  },
  {
    label: '故障判读规则',
    options: [
      {
        value: 20,
        label: '故障判读规则',
      },
    ],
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
      // resendCount: 1,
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
    preTimes: 1,
    postTimes: 1,
    preFormula: '',
    postFormula: '',
    preFormulaInfo: createBranchCondition(),
    postFormulaInfo: createBranchCondition(),
    errorId: '',
    sort: 1,
    instructionId: '',
    assoIns: '', //关联指令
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
    preTimes: 1,
    postTimes: 1,
    preFormula: '',
    postFormula: '',
    preFormulaInfo: createBranchCondition(),
    postFormulaInfo: createBranchCondition(),
    errorId: '',
    sort: 1,
    instructionId: '',
    assoIns: '', //关联指令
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
    assoIns: '', //关联指令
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
