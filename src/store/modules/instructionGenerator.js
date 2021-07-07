import objectUtil from 'utils/objectUtil'

export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    condition: {}, // 搜索条件框中的条件
    templateDetail: {}, // 当前卫星选择的指令模板
    templateInstruction: [] // 模板指令内容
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
    }
  },
  actions: {},
  getters: {}
}
