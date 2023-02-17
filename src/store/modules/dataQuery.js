export default {
  namespaced: true,
  state: {
    /* 已选择卫星 */
    satelliteIds: [],
    searchCondition: {}, // 参数查询或曲线查询的查询条件
    displayType: 'table', // 数据展示形式,table/chart/export
    showGroup: true, // 是否不显示分组
    paramListVisible: false,
    currentChartsLabel: '',
    showChart: true,
    showChartMask: false,
  },
  mutations: {
    SET_SATELLITE_IDS: (state, value) => {
      state.satelliteIds = value
    },
    SET_SEARCH_CONDITION: (state, searchCondition) => {
      state.searchCondition = searchCondition
    },
    SET_DISPLAY_TYPE: (state, displayType) => {
      state.displayType = displayType
    },
    SET_SHOW_GROUP: (state, show) => {
      state.showGroup = show
    },
    SET_PARAM_LIST_VISIBLE: (state, show) => {
      state.paramListVisible = show
    },
    SET_CURRENT_CHARTS_LABEL: (state, label) => {
      state.currentChartsLabel = label
    },
    SET_SHOW_CHAR: (state, show) => {
      state.showChart = show
    },
    SET_SHOW_CHART_MASK: (state, show) => {
      state.showChartMask = show
    }
  },
  actions: {
    setIsShowGroup({ commit }, data) {
      commit('SET_SHOW_GROUP', data)
    },
  },
  getters: {},
}
