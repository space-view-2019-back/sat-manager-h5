import Vue from 'vue'
import Vuex from 'vuex'
import getters from 'store/getters'
import commonState from './modules/commonState'
import user from './modules/user'
import sidebar from './modules/sidebar'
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
import flowManagement from './modules/flowManagement'
import instructionManagement from './modules/instructionManagement'
import faultManagement from './modules/faultManagement'
import dataQuery from './modules/dataQuery'
import healthMonitor from './modules/healthMonitor'
import gnssOrbitDeterminate from './modules/gnssOrbitDeterminate'

Vue.use(Vuex)

export default new Vuex.Store({
  modules: {
    commonState,
    user,
    sidebar,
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
    dataManagement,
    flowManagement,
    instructionManagement,
    faultManagement,
    dataQuery,
    healthMonitor,
    gnssOrbitDeterminate
  },
  getters,
})
