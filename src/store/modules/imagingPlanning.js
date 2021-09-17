export default {
  namespaced: true,
  state: {
    // 用户新建保存的目标
    targetList: JSON.parse(localStorage.getItem('targetTable')) || [],
    // 用户回显图形
    manualList: [],
    // 用户分析完成后返回的geoJson
    geoJsonList: []
  },
  mutations: {
    SET_TARGET (state, data) {
      state.targetList = data
    },
    SET_MANUAL_LIST (state, data) {
      state.manualList = data
    },
    SET_GET_JSON_LIST (state, data) {
      state.geoJsonList = data
    }
  },
  actions: {
    setTarget ({ commit }, data) {
      commit('SET_TARGET', data)
    },
    setManual ({ commit }, data) {
      commit('SET_MANUAL_LIST', data)
    },
    setGeoJson ({ commit }, data) {
      commit('SET_GET_JSON_LIST', data)
    }
  },
  getters: {}
}
