import circularJSON from 'circular-json'

export default {
  namespaced: true,
  state: {
    // 用户新建保存的目标
    targetList: JSON.parse(localStorage.getItem('targetTable')) || [],
    // 用户回显图形
    manualList: [],
    // 用户分析完成后返回的geoJson
    geoJsonList: [],
    // 用户分析完成后返回列表展示
    resultList: circularJSON.parse(localStorage.getItem('resultList')) || [],
    // 保存当前地图
    map: null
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
    },
    SET_RESULT_LIST (state, data) {
      state.resultList = data
    },
    SET_MAP (state, map) {
      state.map = map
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
    },
    setResultList ({ commit }, data) {
      commit('SET_RESULT_LIST', data)
    },
    setMap ({ commit }, map) {
      commit('SET_MAP', map)
    },
    delResultItem ({ state }, ids = []) {
      console.log(ids, state)
      if (ids.length > 0) {
        ids.forEach(s => {
          const index = state.resultList.findIndex(v => v.id === s)
          if (index > -1) {
            state.resultList[index].list.forEach(k => {
              state.map?.removeLayer(k)
            })
            state.resultList.splice(index, 1)
          }
        })
        localStorage.setItem('resultList', circularJSON.stringify(state.resultList))
      }
    }
  },
  getters: {}
}
