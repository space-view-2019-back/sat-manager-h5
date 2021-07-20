export default {
  namespaced: true,
  state: {
    stationids: ''
  },
  mutations: {
    SET_STATIONS: (state, stationids) => {
      state.stationids = stationids
    }
  },
  actions: {
    async setStations ({ commit }, data) {
      commit('SET_STATIONS', data)
    }
  }
}
