import Cookies from 'js-cookie'

export default {
  namespaced: true,
  state: {
    isCollapse: Cookies.get('isSidebarCollapse') === 'true'
  },
  mutations: {
    /**
     * collapse sidebar
     */
    TOGGLE_SIDEBAR: state => {
      state.isCollapse = !state.isCollapse
      Cookies.set('isSidebarCollapse', state.isCollapse)
    },
    OPERATE_SIDEBAR: (state, status, cache = false) => {
      state.isCollapse = status
      if (cache) {
        Cookies.set('isSidebarCollapse', status)
      }
    }
  },
  actions: {},
  getters: {}
}
