import objectUtil from 'utils/objectUtil'

export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    condition: {} // 搜索条件框中的条件
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
    },
    SET_CONDITION: (state, condition) => {
      state.condition = objectUtil.deepClone(condition)
    }
  },
  actions: {},
  getters: {}
}
