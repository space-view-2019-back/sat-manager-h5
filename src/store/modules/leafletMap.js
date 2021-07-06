export default {
  namespaced: true,
  state: {
    map: {}
  },
  mutations: {
    SET_LEAFLET_MAP: (state, map) => {
      state.map = map
    },
    RESET_SUBSCRIBED_SATELLITES: (state) => {
      state.map = null
    }
  },
  actions: {
  },
  getters: {}
}
