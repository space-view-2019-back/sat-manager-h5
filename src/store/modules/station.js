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
     setStations ({ commit }, data) {
        return new Promise((resolve, reject) => {
          commit('SET_STATIONS', data)
          resolve('success')
        })
    }
  }
}
