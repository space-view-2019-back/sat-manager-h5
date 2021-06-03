export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    judgeParamData: [], // 实时判读遥测速览Table的数据
    telemetryPlanId: null // 当前过境圈次
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
    },
    SET_JUDGE_PARAM_DATA: (state, paramData) => {
      state.judgeParamData = paramData
    },
    SET_TELEMETRY_PLAN_ID: (state, telemetryPlanId) => {
      state.telemetryPlanId = telemetryPlanId
    }
  },
  actions: {},
  getters: {}
}
