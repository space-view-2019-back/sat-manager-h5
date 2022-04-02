import dateUtil from 'utils/dateUtil'

export default {
  namespaced: true,
  state: {
    // 存放当前分析步骤
    currentStep: 1,
    // 存放用户的框选目标
    targetList: JSON.parse(localStorage.getItem('targetTable')) || [],
    // 存放粗分析结果
    roughList: [],
    // 存放细分析结果
    detailedList: [],
    // 存放最终分析结果
    finalList: []
  },
  mutations: {
    SET_CURRENT_STEP (state, data) {
      state.currentStep = data
    },
    SET_TARGET_LIST (state, data) {
      state.targetList = data
      localStorage.setItem('targetTable', JSON.stringify(data))
    },
    SET_ROUGH_LIST (state, data) {
      state.roughList = data
    },
    SET_DETAILED_LIST (state, data) {
      state.detailedList = data
    },
    SET_FINAL_LIST (state, data) {
      /* 计算相邻两任务之间的时间差值 */
      data.sort((a, b) => new Date(a.visibleDetail.startTime).getTime() - new Date(b.visibleDetail.startTime).getTime())
      data.forEach((result, index) => {
        if (index === 0) {
          result.intervalTime = 0
          return
        }
        const preEndTime = new Date(data[index - 1].visibleDetail.endTime)
        const currentStartTime = new Date(data[index].visibleDetail.startTime)
        result.intervalTime = dateUtil.duration(preEndTime, currentStartTime, 'minutes')
      })
      state.finalList = data
    }
  },
  actions: {},
  getters: {}
}
