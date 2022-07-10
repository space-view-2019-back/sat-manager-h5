import storageUtil from '@/utils/storageUtil'

const SATELLITE_KEY = 'satellite'
export default {
  namespaced: true,
  state: {
    satellite: storageUtil.getLocalStorage(SATELLITE_KEY), // 当前选择的卫星
    routers: {} // 当前路由
  },
  mutations: {
    SET_SATELLITE (state, satellite) {
      state.satellite = satellite
    }
  },
  actions: {
    async setSatellite ({ commit }, satellite) {
      await storageUtil.setLocalStorage(SATELLITE_KEY, satellite)
      commit('SET_SATELLITE', satellite)
    }
  },
  getters: {}
}
