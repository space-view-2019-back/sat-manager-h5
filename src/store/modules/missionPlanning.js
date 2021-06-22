export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    orbit: {}, // 进行可见性分析的轨道
    taskType: '', // 当前进行任务规划的任务类型
    taskTime: [] // 进行可见性分析的时间
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
    },
    SET_ORBIT: (state, propArr) => {
      state.orbit = {
        type: Number(propArr[0]), // 1-TLE 2-自定义TLE 3-精密定轨数据
        data: propArr[1]
      }
    },
    SET_TASK_TYPE: (state, taskType) => {
      state.taskType = taskType
    },
    SET_TASK_TIME: (state, taskTime) => {
      state.taskTime = taskTime
    }
  },
  actions: {},
  getters: {}
}
