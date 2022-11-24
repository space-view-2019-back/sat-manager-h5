export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    currentDblClickedCzml: [], // 当前双击选择的czml
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
    },
    SET_CURRENT_CZML: (state, value) => {
      state.currentDblClickedCzml = value
    },
  },
  actions: {},
  getters: {},
}
