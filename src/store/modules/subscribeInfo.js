export default {
  namespaced: true,
  state: {
    subscribedSatellites: []
  },
  mutations: {
    SET_SUBSCRIBED_SATELLITES: (state, subscribedSatellites) => {
      state.subscribedSatellites = subscribedSatellites
    },
    RESET_SUBSCRIBED_SATELLITES: (state) => {
      state.subscribedSatellites = []
    }
  },
  actions: {

  },
  getters: {}
}
