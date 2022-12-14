export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    searchCondition: {}, // 参数查询或曲线查询的查询条件
    displayType: null, // 数据展示形式,table/chart/export
    showGroup: true // 是否不显示分组
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
    },
    SET_SEARCH_CONDITION: (state, searchCondition) => {
      console.log(state.searchCondition, 'state.searchCondition');
      state.searchCondition = searchCondition
    },
    SET_DISPLAY_TYPE: (state, displayType) => {
      state.displayType = displayType
    },
    SET_SHOW_GROUP: (state, show) => {
      state.showGroup = show
    }
  },
  actions: {
    setIsShowGroup ({ commit }, data) {
      commit('SET_SHOW_GROUP', data)
    }
  },
  getters: {}
}
