export const instructionData = {
  data: {
    items: [
      {
        handleTypeValue: '1',
        handleTypeLabel: '指令选择',
        behaviors: {
          isValidatePass: true,
          interpretationType: 1,
          instructionDetail: 1,
          currentIns: {
            category: 'A_AIS',
            code: 'A001',
            content: '0D00000F',
            id: '1414484615166550023',
            isDisable: false,
            name: 'AIS功率门限设定（00 0F）',
            satelliteId: '2',
            type: 2,
          },
        },
        stepId: 't',
        isDrawer: false,
        type: 'card',
      },
      {
        handleTypeValue: '2',
        handleTypeLabel: '指令前判配置',
        behaviors: {},
        stepId: '1001',
        isDrawer: false,
        type: 'card',
      },
      {
        handleTypeValue: '3',
        handleTypeLabel: '指令前判处置',
        behaviors: {},
        stepId: '1002',
        isDrawer: false,
        type: 'card',
      },
      {
        handleTypeValue: '4',
        handleTypeLabel: '指令后判配置',
        behaviors: {},
        stepId: '1003',
        isDrawer: false,
        type: 'card',
      },
      {
        handleTypeValue: '5',
        handleTypeLabel: '指令后判处置',
        behaviors: {},
        stepId: '1004',
        isDrawer: false,
        type: 'card',
      },
    ],
  },
}

export const interpretationData = {
  data: {
    items: [
      {
        handleTypeValue: '6',
        handleTypeLabel: '选择分类',
        behaviors: {},
        stepId: 't',
        isDrawer: false,
        type: 'card',
      },
      {
        handleTypeValue: '7',
        handleTypeLabel: '条件设置',
        behaviors: {},
        stepId: '1001',
        isDrawer: false,
        type: 'card',
      },
      {
        handleTypeValue: '8',
        handleTypeLabel: '设置规则',
        behaviors: {},
        stepId: '1002',
        isDrawer: false,
        type: 'card',
      },
    ],
  },
}
