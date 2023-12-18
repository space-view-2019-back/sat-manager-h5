import fun from 'utils/globalFunction'

/**
 * 创建判读管理基础数据集
 */
export const createFlowTemplate = () => {
  return {
    type: '',
    ruleTitle: '', // 规则名称/标题必填
    ruleDesc: '', // 规则描述
    typeId: '', // 规则参数、判读关联数据id，如指令id、遥测参数id、自定义参数id、故障id
    handleConfig: null, // 判读失败执行措施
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
      level: null,
    },
    verifyList: [],
    applyList: [],
  }
}

/**
 * 参数规则模板
 */
export const createParamTemplate = () => {
  return {
    satelliteId: '',
    basicInfo: {
      id: '',
      ruleParam: '',
      ruleName: '',
      ruleDesc: '',
      assoComponent: '',
      verify: [],
      apply: [],
    },
    condition: {
      times: 1,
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
      operate: {
        dingTalk: {
          open: true,
          message: '',
          persons: '',
        },
        isPauseQueue: false,
        config: {
          open: false,
          content: [],
        },
      },
    },
  }
}

/**
 * 故障预案模板
 */
export const createFaultTemplate = () => {
  return {
    satelliteId: '',
    basicInfo: {
      id: '',
      faultCode: '',
      faultName: '',
      faultDesc: '',
      /* 预设故障等级（1-灾难性故障 2-关键性故障 3-非主要故障 4-轻度故障） */
      presetLevel: '',
      /* 相关分系统 */
      relatedSystem: '',
      /* 责任分系统（数据间逗号隔开）String */
      mainSystem: '',
      assoComponent: '',
      verify: [],
      apply: [],
    },
    condition: {
      times: 1,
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
      operate: {
        dingTalk: {
          open: true,
          message: '',
          persons: '',
        },
        isPauseQueue: false,
        config: {
          open: false,
          content: [],
        },
      },
    },
  }
}

export const fault = () => {
  return {
    satelliteId: '18',
    basicInfo: {
      id: '',
      faultCode: '1·',
      faultName: '1',
      faultDesc: '2',
      presetLevel: 2,
      relatedSystem: '',
      mainSystem: '',
      assoComponent: '1',
      verify: ['1'],
      apply: ['1'],
    },
    condition: {
      times: 3,
      formula: '',
      formulaInfo: {
        id: '',
        fakeId: '7134836303123714048',
        type: 'branch',
        form: null,
        logic: '',
        isLast: true,
        children: [
          {
            id: '',
            fakeId: '7134836303123714049',
            type: 'condition',
            form: { paramCode: 'shejiyuanze', ruleType: '', resendCount: 1, values: [] },
            logic: 'or',
            isLast: false,
          },
          {
            id: '',
            fakeId: '7134838620388593664',
            type: 'condition',
            form: { paramCode: '', ruleType: '', paramSize: 0, values: [] },
            logic: '',
            isLast: true,
          },
        ],
      },
      operate: {
        dingTalk: { open: true, message: '1111', persons: ['1'] },
        isPauseQueue: false,
        config: {
          open: false,
          content: [
            {
              type: 'instruction',
              id: '',
              fakeId: '7135094635424124928',
              parentId: '',
              preTimes: 4,
              postTimes: 7,
              preFormula: 0.01709313993218542,
              postFormula: 0.12717202173690367,
              preFormulaInfo: {
                id: '',
                fakeId: '7135094635428319232',
                type: 'branch',
                form: null,
                logic: '',
                isLast: true,
                children: [
                  {
                    id: '',
                    fakeId: '7135094635428319233',
                    type: 'condition',
                    form: { paramCode: '', ruleType: '', paramSize: 0, values: [] },
                    logic: '',
                    isLast: true,
                  },
                ],
              },
              postFormulaInfo: {
                id: '',
                fakeId: '7135094635432513536',
                type: 'branch',
                form: null,
                logic: '',
                isLast: true,
                children: [
                  {
                    id: '',
                    fakeId: '7135094635436707840',
                    type: 'condition',
                    form: {
                      paramCode: 'shejiyuanze',
                      ruleType: '',
                      paramSize: 0,
                      values: [],
                    },
                    logic: '',
                    isLast: true,
                  },
                ],
              },
              errorId: '',
              sort: 1,
              instructionId: '直接指令',
              assoIns: 'NS068',
              tempInstructionId: '',
              children: [],
            },
            {
              type: 'instruction',
              id: '',
              fakeId: '7135095159045230592',
              parentId: '',
              preTimes: 1,
              postTimes: 1,
              preFormula: '',
              postFormula: '',
              preFormulaInfo: {
                id: '',
                fakeId: '7135095159045230593',
                type: 'branch',
                form: null,
                logic: '',
                isLast: true,
                children: [
                  {
                    id: '',
                    fakeId: '7135095159049424896',
                    type: 'condition',
                    form: { paramCode: '', ruleType: '', paramSize: 0, values: [] },
                    logic: '',
                    isLast: true,
                  },
                ],
              },
              postFormulaInfo: {
                id: '',
                fakeId: '7135095159053619200',
                type: 'branch',
                form: null,
                logic: '',
                isLast: true,
                children: [
                  {
                    id: '',
                    fakeId: '7135095159053619201',
                    type: 'condition',
                    form: { paramCode: '', ruleType: '', paramSize: 0, values: [] },
                    logic: '',
                    isLast: true,
                  },
                ],
              },
              errorId: '',
              sort: 1,
              instructionId: '',
              assoIns: '',
              tempInstructionId: '',
              children: [],
            },
          ],
        },
      },
    },
  }
}
/**
 * 规则指令模板
 */
export const createInstructionTemplate = () => {
  return {
    satelliteId: '',
    basicInfo: {
      id: '',
      ruleType: '',
      insClass: '',
      ruleName: '',
      ruleDesc: '',
      verify: [],
      apply: [],
    },
    preCondition: {
      times: 1,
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
      operate: {
        dingTalk: {
          open: true,
          message: '',
          persons: '',
        },
        isPauseQueue: false,
        config: {
          open: false,
          content: [],
        },
      },
    },
    postCondition: {
      times: 1,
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
      operate: {
        dingTalk: {
          open: true,
          message: '',
          persons: '',
        },
        isPauseQueue: true,
        config: {
          open: true,
          content: [],
        },
      },
    },
  }
}

const temp5FlowMainData = {
  51: {
    type: 51,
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
    satelliteId: '18',
    formula: '',
    formulaInfo: {
      id: '',
      fakeId: '7133742907999129600',
      type: 'branch',
      form: null,
      logic: '',
      isLast: true,
      children: [
        {
          id: '',
          fakeId: '7133742907999129601',
          type: 'condition',
          form: { paramId: '', paramCode: '', ruleType: '', resendCount: 1, values: [] },
          logic: '',
          isLast: true,
        },
      ],
    },
  },
  52: {
    type: 52,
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
    satelliteId: '18',
    formula: '',
    formulaInfo: {
      id: '',
      fakeId: '7133742908003323904',
      type: 'branch',
      form: null,
      logic: '',
      isLast: true,
      children: [
        {
          id: '',
          fakeId: '7133742908003323905',
          type: 'condition',
          form: { paramId: '', paramCode: '', ruleType: '', resendCount: 1, values: [] },
          logic: '',
          isLast: true,
        },
      ],
    },
  },
}
