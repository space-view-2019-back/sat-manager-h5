export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    taskType: '', // 当前进行任务规划的任务类型
    taskTime: [], // 进行可见性分析的时间,
    /* 折叠状态 */
    collapse: {
      conditionBar: false,
    },
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
    },
    SET_TASK_TYPE: (state, taskType) => {
      state.taskType = taskType
    },
    SET_TASK_TIME: (state, taskTime) => {
      state.taskTime = taskTime
    },
    SET_CONDITION_BAR_COLLAPSE: (state, status) => {
      state.collapse.conditionBar = status
    },
  },
  actions: {},
  getters: {},
}
