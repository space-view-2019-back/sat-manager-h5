export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    searchCondition: null, // 参数查询或曲线查询的查询条件
    displayType: 0 // 数据展示形式,1-table 2-chart
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
    },
    SET_SEARCH_CONDITION: (state, searchCondition) => {
      state.searchCondition = searchCondition
    },
    SET_DISPLAY_TYPE: (state, displayType) => {
      state.displayType = displayType
    }
  },
  actions: {},
  getters: {}
}
