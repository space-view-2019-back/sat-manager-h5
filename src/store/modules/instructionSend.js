import objectUtil from 'utils/objectUtil'

export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    judgeParamData: [], // 实时判读遥测速览Table的数据
    currentPlan: {}, // 当前过境圈次
    queueStatus: null // 当前过境圈次上注队列状态,0-中止 1-暂停 2-正常 3-未过境
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
    },
    SET_JUDGE_PARAM_DATA: (state, paramData) => {
      state.judgeParamData = paramData
    },
    SET_CURRENT_PLAN: (state, currentPlan) => {
      state.currentPlan = objectUtil.deepClone(currentPlan)
    },
    SET_QUEUE_STATUS: (state, queueStatus) => {
      state.queueStatus = queueStatus
    }
  },
  actions: {},
  getters: {}
}
