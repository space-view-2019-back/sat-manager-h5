export default {
  namespaced: true,
  state: {
    tableLoading: false,
    chartLoading: false,
  },
  mutations: {
    SET_TABLE_LOADING: (state, loading) => {
      state.tableLoading = loading
    },
    SET_CHART_LOADING: (state, loading) => {
      state.chartLoading = loading
    },
  },
  actions: {},
  getters: {},
}
