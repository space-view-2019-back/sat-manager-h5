import { getAllStorage, setStorage } from 'utils/satelliteStorage'

export default {
  namespaced: true,
  state: {
    satellite: getAllStorage() || {}, // 当前选择的卫星
    routers: {} // 当前路由
  },
  mutations: {
    SET_SATELLITE (state, satellite) {
      state.satellite = satellite
    }
  },
  actions: {
    async setSatellite ({ commit }, satellite) {
      await setStorage(satellite)
      commit('SET_SATELLITE', satellite)
    }
  },
  getters: {}
}
