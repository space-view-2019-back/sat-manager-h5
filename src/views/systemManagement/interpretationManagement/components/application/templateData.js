import fun from 'utils/globalFunction'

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
            id: '1',
            parentId: '',
            preFormula: '',
            postFormula: '',
            preFormulaInfo: {
              id: fun.getSnowFlakeId(),
              type: 'branch',
              form: null,
              logic: '',
              isLast: true,
              children: [
                {
                  id: fun.getSnowFlakeId(),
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
              id: fun.getSnowFlakeId(),
              type: 'branch',
              form: null,
              logic: '',
              isLast: true,
              children: [
                {
                  id: fun.getSnowFlakeId(),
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

export const createFlowDataTemplate = () => {
  return {
    type: '',
    typeId: '',
    errorInfo: {
      id: '',
      code: '',
      name: '',
      mainSystem: '',
      relatedSystem: '',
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
      id: fun.getSnowFlakeId(),
      type: 'branch',
      form: null,
      logic: '',
      isLast: true,
      children: [
        {
          id: fun.getSnowFlakeId(),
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

export const conditionPromise = {
  status: true,
  code: null,
  msg: null,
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
