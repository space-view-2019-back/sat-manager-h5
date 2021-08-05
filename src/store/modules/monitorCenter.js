export default {
  namespaced: true,
  state: {
    satellite: null // 当前选择的卫星
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
    }
  },
  actions: {},
  getters: {}
}
