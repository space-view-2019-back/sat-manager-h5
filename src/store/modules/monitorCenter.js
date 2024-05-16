export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    currentDblClickedCzml: [], // 当前双击选择的czml
    isShowKeyInformations: true, // 是否显示卫星信息
    showTransitInformation: false, // 是否显示卫星过境信息
    insQueueList: [], // 指令队列信息 msgType === 1
    alarmList: [], // 报警信息 msgType === 1
    satelliteOptions: [], // 卫星选项
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
    },
    SET_CURRENT_CZML: (state, value) => {
      state.currentDblClickedCzml = value
    },
    SET_IS_SHOW_KEY_INFORMATIONS: (state, value) => {
      state.isShowKeyInformations = value
    },
    SET_SHOW_TRANSIT_INFORMATION: (state, value) => {
      state.showTransitInformation = value
    },
    SET_INS_QUEUE_LIST: (state, value) => {
      state.insQueueList = value
    },
    SET_ALARM_LIST: (state, value) => {
      state.alarmList = value
    },
    SET_SATELLITE_OPTIONS: (state, value) => {
      state.satelliteOptions = value
    },
  },
  actions: {},
  getters: {},
}
