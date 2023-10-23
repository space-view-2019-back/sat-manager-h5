import { cloneDeep, uniqBy } from 'lodash'
import fun from 'utils/globalFunction'

export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    packageNameBParamsMap: [], // 当前卫星的全部遥测包
    currentTelemetryPlan: {}, // 当前遥测圈次
    subscribedParamIds: [], // 所有的订阅参数的id
    subscribedParamsMap: {}, // 订阅的遥测参数，key-paramId value-param
    subscribedUserConfig: {}, // 用户订阅的分组
    selectedPkgNamesInTab: [], // 当前已选中卫星包
    pageNameChartTabs: [], // 当前在chart上显示的卫星包
    activeTab: null, // 当前激活的卫星分类的tab页
    pkgArr: [], // table 的tab页保存显示
    curveGroupOptions: [
      {
        id: 0,
        label: '默认为当前分组',
      }
    ], // 实时曲线分组可选列表
  },
  mutations: {
    SET_SATELLITE: (state, satellite) => {
      state.satellite = satellite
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
      state.subscribedUserConfig = Object.assign(cloneDeep(state.subscribedUserConfig), data)
      const arr = []
      Object.keys(data).forEach((v, index) => {
        const obj = {
          title: v,
          name: fun.getUUID()
        }
        arr.push(obj)
      })
      // 合并去重
      state.pageNameChartTabs = uniqBy([...state.pageNameChartTabs, ...arr], 'title')
      // const newArr = Object.assign(cloneDeep(state.packageNameBParamsMap), data)
      // Object.keys(newArr).forEach(v => {
      //   if (newArr[v].length < 1) {
      //     delete newArr[v]
      //   }
      // })
      // const newConfig = cloneDeep(state.subscribedUserConfig)
      // Object.keys(newConfig).forEach(v => {
      //   if (newConfig[v].length < 1) {
      //     delete newConfig[v]
      //   }
      // })
      // state.subscribedUserConfig = newConfig
      // state.packageNameBParamsMap = newArr
    },
    SET_SUBSCRIBED (state, data) {
      let obj = cloneDeep(state.subscribedUserConfig)
      const arr = []
      Object.keys(obj).forEach(v => arr.push(v))
      if (arr.includes(Object.keys(data)[0])) {
        obj[Object.keys(data)[0]] = uniqBy([...obj[Object.keys(data)[0]], ...data[Object.keys(data)[0]]], 'id')
      } else {
        obj[Object.keys(data)[0]] = data[Object.keys(data)[0]]
      }
      state.subscribedUserConfig = obj
    },
    SET_SELECTED_PKG_NAMES_IN_TAB (state, data) {
      state.selectedPkgNamesInTab = data
    },
    SET_PAGE_CHART_TABS (state, data) {
      state.pageNameChartTabs = data
    },
    SET_CHART_CONFIG (state, data) {
      state.subscribedUserConfig = data
    },
    SET_ACTIVE_TAB (state, data) {
      state.activeTab = data
    },
    SET_PKG_ARR (state, data) {
      state.pkgArr = data
    },
    SET_CURVE_GROUP_OPTIONS (state, data) {
      state.curveGroupOptions = data
    }
  },
  actions: {
    setSubMerge ({ commit }, data) {
      commit('MERGE_SUBSCRIBED', data)
    },
    setPageChartTabs (
      {
        commit,
        state
      }, data = []) {
      if (data.length > 0) {
        const tabs = state.pageNameChartTabs
        data = uniqBy([...tabs, ...data], 'title')
      }
      commit('SET_PAGE_CHART_TABS', data)
    }
  },
  getters: {}
}
