export default {
  namespaced: true,
  state: {
    /* 判读类型 */
    interpretationType: 1,
    /* 当前在第几步 */
    currentStep: 1,
    /* 指令判读 */
    instructionData: [
      {
        handleTypeValue: 1,
        handleTypeLabel: '指令选择',
        behaviors: {
          isValidatePass: true,
          interpretationType: 1,
          instructionDetail: 1,
          interpretationDetail: 1,
          currentPrivateIns: {
            name: '',
          },
          currentPublicIns: {
            name: '',
          },
        },
        stepId: 't',
        type: 'card',
      },
      {
        handleTypeValue: 2,
        handleTypeLabel: '指令前判配置',
        behaviors: {},
        stepId: '1001',
        type: 'card',
      },
      {
        handleTypeValue: 3,
        handleTypeLabel: '指令前判处置',
        behaviors: {},
        stepId: '1002',
        type: 'card',
      },
      {
        handleTypeValue: 4,
        handleTypeLabel: '指令后判配置',
        behaviors: {},
        stepId: '1003',
        type: 'card',
      },
      {
        handleTypeValue: 5,
        handleTypeLabel: '指令后判处置',
        behaviors: {},
        stepId: '1004',
        type: 'card',
      },
    ],
    /* 健康判读 */
    interpretationData: [
      {
        handleTypeValue: 1,
        handleTypeLabel: '选择分类',
        behaviors: {
          isValidatePass: true,
          interpretationType: 2,
          instructionDetail: 1,
          interpretationDetail: 1,
          currentPrivateIns: {
            name: '',
          },
          currentPublicIns: {
            name: '',
          },
        },
        stepId: '100001',
        type: 'card',
      },
      {
        handleTypeValue: 2,
        handleTypeLabel: '条件设置',
        behaviors: {},
        stepId: '1001',
        type: 'card',
      },
      {
        handleTypeValue: 3,
        handleTypeLabel: '设置规则',
        behaviors: {},
        stepId: '1002',
        type: 'card',
      },
    ],
  },
  mutations: {
    SET_INTERPERTATION_TYPE: (state, interpretationType) => {
      state.interpretationType = interpretationType
    },
    SET_CURRENT_STEP: (state, currentStep) => {
      state.currentStep = currentStep
    },
    SET_INSTRUCTION: (state, instructionData) => {
      state.instructionData = instructionData
    },
    SET_INTERPRETATION: (state, interpretationData) => {
      state.interpretationData = interpretationData
    },
  },
  actions: {},
  getters: {},
}
