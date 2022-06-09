import Vue from 'vue'
import Vuex from 'vuex'
import getters from 'store/getters'
import commonState from './modules/commonState'
import user from './modules/user'
import sidebar from './modules/sidebar'
import permission from './modules/permission'
import instructionSend from './modules/instructionSend'
import realTimeDisplay from './modules/realTimeDisplay'
import paramQuery from './modules/paramQuery'
import missionPlanning from './modules/missionPlanning'
import taskManagement from './modules/taskManagement'
import subscribeInfo from './modules/subscribeInfo'
import leafletMap from './modules/leafletMap'
import instructionGenerator from './modules/instructionGenerator'
import monitorCenter from './modules/monitorCenter'
import imagingPlanning from './modules/imagingPlanning'
import dataManagement from './modules/dataManagement'

Vue.use(Vuex)

export default new Vuex.Store({
  modules: {
    commonState,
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
    dataManagement
  },
  getters
})
