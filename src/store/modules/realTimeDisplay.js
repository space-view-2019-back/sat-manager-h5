import { cloneDeep } from 'lodash'

export default {
  namespaced: true,
  state: {
    satellite: null, // 当前选择的卫星
    displayParams: [], // 当前选择的遥测参数,
    packageNameBParamsMap: [], // 当前卫星的全部遥测包
    currentTelemetryPlan: {}, // 当前遥测圈次
    subscribedParamIds: [], // 所有的订阅参数的id
    subscribedParamsMap: {}, // 订阅的遥测参数，key-paramId value-param
    subscribedUserConfig: {} // 用户订阅的分组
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
    MERGE_SUBSCRIBED: (state, data) => {
      state.subscribedUserConfig = cloneDeep(data)
      state.packageNameBParamsMap = Object.assign(state.packageNameBParamsMap, data)
      Object.keys(state.packageNameBParamsMap).forEach(v => {
        if (state.packageNameBParamsMap[v].length < 1) {
          delete state.packageNameBParamsMap[v]
        }
      })
    }
  },
  actions: {
    setSubMerge ({ commit }, data) {
      commit('MERGE_SUBSCRIBED', data)
    }
  },
  getters: {}
}
