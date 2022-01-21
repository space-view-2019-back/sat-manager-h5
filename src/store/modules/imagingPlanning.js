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
    resultList: JSON.parse(localStorage.getItem('resultList')) || [],
    // 保存当前地图
    map: null,
    // 返回回显图形原型
    resultListAuto: [],
    // cesium 微信参数调整进度条是否显示
    tipShow: {},
    // 待规划任务列表
    planList: []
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
    },
    SET_AUTO (state, auto) {
      state.resultListAuto = auto
    },
    SET_TIP_SHOW (state, data) {
      state.tipShow = data
    },
    SET_PLAN_LIST (state, data) {
      state.planList = data
    }
  },
  actions: {
    setTarget ({ commit }, data) {
      commit('SET_TARGET', data)
      localStorage.setItem('targetTable', JSON.stringify(data))
    },
    setManual ({ commit }, data) {
      commit('SET_MANUAL_LIST', data)
    },
    setGeoJson ({ commit }, data) {
      commit('SET_GET_JSON_LIST', data)
    },
    setResultList ({ commit }, data) {
      localStorage.setItem('resultList', JSON.stringify(data))
      commit('SET_RESULT_LIST', data)
    },
    setMap ({ commit }, map) {
      commit('SET_MAP', map)
    },
    setAuto ({ commit }, auto) {
      commit('SET_AUTO', auto)
    },
    delOneTarget ({ state, commit }, id) {
      const targetList = state.targetList
      const index = targetList.map(v => v.id).indexOf(id)
      if (index > -1) {
        targetList.splice(index, 1)
        commit('SET_TARGET', targetList)
        localStorage.setItem('targetTable', JSON.stringify(targetList))
      }
    },
    // left图形用
    delResultItem ({ state }, ids = []) {
      const { _layers: layer } = state.map
      if (ids.length > 0) {
        ids.forEach(s => {
          // getLayer
          const index = state.resultList.findIndex(v => v.id === s)
          if (index > -1) {
            state.resultList[index].ids.forEach(k => {
              state.map?.removeLayer(layer[k])
            })
            state.resultList.splice(index, 1)
          }
        })
        localStorage.setItem('resultList', JSON.stringify(state.resultList))
      }
    },
    // 更新待规划数据列表
    setPlan ({ commit }, list = []) {
      commit('SET_PLAN_LIST', list)
    }
  },
  getters: {}
}
