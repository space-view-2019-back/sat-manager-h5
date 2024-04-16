export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    /* 折叠状态 */
    collapse: {
      conditionBar: false,
    },
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
    },
    SET_CONDITION_BAR_COLLAPSE: (state, status) => {
      state.collapse.conditionBar = status
    },
  },
  actions: {},
  getters: {}
}
