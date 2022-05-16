import { getAllStorage, setStorage } from 'utils/satelliteStorage'

export default {
  // 通用组件保存选择的卫星
  namespaced: true,
  state: {
    satellite: getAllStorage() || {}, // 当前选择的卫星
    satelliteInfo: null // 用于保存多页面共同储存卫星信息，切换页面重置
  },
  mutations: {
    SET_SATELLITE (state, { satellite }) {
      state.satellite = satellite
      // state.satellite[path] = satellite
    },
    SET_SATELLITE_INFO (state, info) {
      state.satelliteInfo = info
    }
  },
  actions: {
    async setSatellite ({ commit }, {
      satellite,
      path
    }) {
      await setStorage(path, satellite)
      commit('SET_SATELLITE', { satellite })
    },
    setSatelliteInfo ({ commit }, info) {
      commit('SET_SATELLITE_INFO', info)
    }
  },
  getters: {}
}
