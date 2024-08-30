import objectUtil from 'utils/objectUtil'

export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    condition: {}, // 搜索条件框中的条件
    templateDetail: {}, // 当前卫星选择的指令模板
    templateInstruction: [], // 模板指令内容
    isCheck: false, // 是否为校验状态
    checkDataId: null, // 校验数据Id 
    idMap: {}, // produceId Map
    isReject: true,
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
    },
    SET_CONDITION: (state, condition) => {
      state.condition = objectUtil.deepClone(condition)
    },
    SET_TEMPLATE_DETAIL: (state, templateDetail) => {
      state.templateDetail = objectUtil.deepClone(templateDetail)
    },
    SET_TEMPLATE_INSTRUCTION: (state, templateInstruction) => {
      state.templateInstruction = templateInstruction
    },
    SET_PRODUCE_ID_MAP: (state, idMap) => {
      state.idMap = idMap
    },
    SET_IS_CHECK: (state, isCheck) => {
      if (!isCheck) {
        state.checkDataId = null
        state.isReject = true
        state.idMap = {}
    }
      state.isCheck = isCheck
    },
    SET_CHECK_DATA_ID: (state, dataId) => {
      state.checkDataId = dataId
    },
    SET_IS_REJECT: (state, isReject) => {
      state.isReject = isReject
    }
  },
  actions: {},
  getters: {}
}
