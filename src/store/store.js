import Vue from 'vue'
import Vuex from 'vuex'
import user from 'store/modules/user'
import sidebar from 'store/modules/sidebar'
import permission from 'store/modules/permission'
import instructionSend from 'store/modules/instructionSend'
import realTimeDisplay from 'store/modules/realTimeDisplay'
import paramQuery from 'store/modules/paramQuery'
import missionPlanning from 'store/modules/missionPlanning'
import taskManagement from 'store/modules/taskManagement'
import subscribeInfo from 'store/modules/subscribeInfo'
import leafletMap from 'store/modules/leafletMap'
import instructionGenerator from 'store/modules/instructionGenerator'
import monitorCenter from 'store/modules/monitorCenter'
import imagingPlanning from 'store/modules/imagingPlanning'
import commonState from 'store/modules/commonState'
import getters from 'store/getters'

Vue.use(Vuex)

export default new Vuex.Store({
  modules: {
    user,
    sidebar,
    permission,
    instructionSend,
    realTimeDisplay,
    paramQuery,
    missionPlanning,
    taskManagement,
    subscribeInfo,
    leafletMap,
    instructionGenerator,
    monitorCenter,
    imagingPlanning,
    commonState
  },
  getters
})
