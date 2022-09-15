export default {
  namespaced: true,
  state: {
    /* 数据筛选条件 */
    condition: null,
    /* 数据类型map */
    dataTypeMap: new Map()
  },
  mutations: {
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
