import { cloneDeep, uniqBy, uniq } from 'lodash'

export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    displayParams: [], // 当前选择的遥测参数,
    packageNameBParamsMap: [], // 当前卫星的全部遥测包
    currentTelemetryPlan: {}, // 当前遥测圈次
    subscribedParamIds: [], // 所有的订阅参数的id
    subscribedParamsMap: {}, // 订阅的遥测参数，key-paramId value-param
    subscribedUserConfig: {}, // 用户订阅的分组
    pageNameTabs: [], // 当前已选中卫星包
    pageNameChartTabs: [], // 当前在chart上显示的卫星包
    activeTab: null // 当前激活的卫星分类的tab页
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
    },
    SET_DISPLAY_PARAMS: (state, displayParams) => {
      state.displayParams = displayParams
    },
    SET_PACKAGE_NAME_BPARAMS_MAP: (state, packageNameBParamsMap) => {
      state.packageNameBParamsMap = packageNameBParamsMap
    },
    SET_CURRENT_TELEMETRY_PLAN: (state, currentTelemetryPlan) => {
      state.currentTelemetryPlan = currentTelemetryPlan
    },
    SET_SUBSCRIBED_PARAM_IDS: (state, subscribedParamIds) => {
      /* 这样变化才能被watch到 */
      state.subscribedParamIds = cloneDeep(subscribedParamIds)
    },
    SET_SUBSCRIBED_PARAMS_MAP: (state, subscribedParamsMap) => {
      /* 这样变化才能被watch到 */
      state.subscribedParamsMap = cloneDeep(subscribedParamsMap)
    }, // 设置用户订阅的分组与原数据合并
    MERGE_SUBSCRIBED: (state, data = {}) => {
      state.subscribedUserConfig = cloneDeep(data)
      const arr = []
      Object.keys(data).forEach((v, index) => {
        const obj = {
          title: v,
          name: index
        }
        arr.push(obj)
      })
      state.pageNameChartTabs = arr
      const newArr = Object.assign(cloneDeep(state.packageNameBParamsMap), data)
      Object.keys(newArr).forEach(v => {
        if (newArr[v].length < 1) {
          delete newArr[v]
        }
      })
      state.packageNameBParamsMap = newArr
    },
    SET_SUBSCRIBED (state, data) {
      let obj = cloneDeep(state.subscribedUserConfig)
      const arr = []
      Object.keys(obj).forEach(v => arr.push(v))
      if (arr.includes(Object.keys(data)[0])) {
        obj[Object.keys(data)[0]] = uniq([...obj[Object.keys(data)[0]], ...data[Object.keys(data)[0]]])
      } else {
        obj[Object.keys(data)[0]] = data[Object.keys(data)[0]]
      }
      state.subscribedUserConfig = obj
    },
    SET_PAGE_NAME_TABS (state, data) {
      state.pageNameTabs = data
    },
    SET_PAGE_CHART_TABS (state, data) {
      state.pageNameChartTabs = data
    },
    SET_CHART_CONFIG (state, data) {
      state.subscribedUserConfig = data
    },
    SET_ACTIVE_TAB (state, data) {
      state.activeTab = data
    }
  },
  actions: {
    setSubMerge ({ commit }, data) {
      commit('MERGE_SUBSCRIBED', data)
    },
    setPageChartTabs ({ commit, state }, data = []) {
      if (data.length > 0) {
        const tabs = state.pageNameChartTabs
        data = uniqBy([...tabs, ...data], 'title')
      }
      commit('SET_PAGE_CHART_TABS', data)
    }
  },
  getters: {}
}
