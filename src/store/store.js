import Vue from 'vue'
import Vuex from 'vuex'
import user from 'store/modules/user'
import sidebar from 'store/modules/sidebar'
import permission from 'store/modules/permission'
import getters from 'store/getters'

Vue.use(Vuex)

export default new Vuex.Store({
  modules: {
    user,
    sidebar,
    permission
  },
  getters
})
