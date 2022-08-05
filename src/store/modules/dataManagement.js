export default {
  namespaced: true,
  state: {
    /* 当前选择的卫星 */
    satellite: null,
    /* 数据筛选条件 */
    condition: null,
    /* 数据类型map */
    dataTypeMap: new Map()
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
    },
    SET_CONDITION (state, data) {
      state.condition = data
    },
    SET_DATA_TYPE_MAP (state, data) {
      state.dataTypeMap = data
    }
  },
  actions: {},
  getters: {}
}
