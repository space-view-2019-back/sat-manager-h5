import objectUtil from 'utils/objectUtil'

export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    condition: {}, // 搜索条件框中的条件
    /* 成像任务规划所用参数 */
    collapse: {
      analysisBox: true, // 分析框
      demandBox: false // 需求框
    }
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
    },
    SET_CONDITION: (state, condition) => {
      state.condition = objectUtil.deepClone(condition)
    },
    TOGGLE_ANALYSIS_BOX_COLLAPSE: (state, status) => {
      if (status) {
        state.collapse.analysisBox = status
      } else {
        state.collapse.analysisBox = !state.collapse.analysisBox
      }
    },
    TOGGLE_DEMAND_BOX_COLLAPSE: (state, status) => {
      if (status) {
        state.collapse.demandBox = status
      } else {
        state.collapse.demandBox = !state.collapse.demandBox
      }
    }
  },
  actions: {},
  getters: {}
}
