import objectUtil from 'utils/objectUtil'

export default {
  namespaced: true,
  state: {
    judgeParamData: [], // 实时判读遥测速览Table的数据
    currentPlan: {}, // 当前过境圈次
    queueStatus: null // 当前过境圈次上注队列状态,0-中止 1-暂停 2-正常 3-未过境
  },
  mutations: {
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
