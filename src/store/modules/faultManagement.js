export default {
  namespaced: true,
  state: {
    drawerVisible: false,
    filterText: '',
    activeTab: '参数规则',
    /* 只读状态 */
    readonly: false,
    /* 已配置规则表格类型筛选值 */
    typeValue: '',
    /* 当前在第几步 */
    currentStep: 1,
    /* 当前私有指令 */
    currentPrivateIns: {},
    /* 当前参数 */
    currentParam: {},
    /* 当前模式：create-新建、draft-草稿、modify-编辑 */
    currentMode: '',
    /* 请求参数包的卫星id */
    cacheSatelliteId: '',
    /* 卫星id和包映射 */
    satIdPackageNameBParamsMaps: '',
    /* 参数树 */
    packageNameTree: [],
    /* 参数id和名字映射 */
    packageIdNameMaps: {},
    /* 用户可选列表key: mobile, label: nickname */
    userOptions: [],
    /* 主分支数据 */
    flowMainData: {},
    /* 是否存在保存但未提交的数据 */
    hasFlowDataDraft: false,
    /* 抽屉开关状态 */
    drawerVisible: false,
    /* key-指令类型 value-指令Arr 的Map */
    insTypeInsListMap: null,
    /* 规则类型列表 */
    ruleTypeList: null,
    /* 分类可选列表 */
    categoryOptions: null,
    /* 类型编码和参数个数映射标 */
    codeParamSizeMaps: null,
    /* 用户列表 */
    userList: [],
    /* id用户映射 */
    userIdNicknameMaps: {},
  },
  mutations: {
    SET_DRAWER_VISIBLE: (state, value) => {
      state.drawerVisible = value
    },
    SET_FILTER_TEXT: (state, value) => {
      state.filterText = value
    },
    SET_ACTIVE_TAB: (state, value) => {
      state.activeTab = value
    },
    SET_READONLY: (state, value) => {
      state.readonly = value
    },
    SET_TYPE_VALUE: (state, value) => {
      state.typeValue = value
    },
    SET_CURRENT_STEP: (state, value) => {
      state.currentStep = value
    },
    SET_CURRENT_PRIVATE_INS: (state, value) => {
      state.currentPrivateIns = value
    },
    SET_CURRENT_PARAM: (state, value) => {
      state.currentParam = value
    },
    SET_CURRENT_MODE: (state, value) => {
      state.currentMode = value
    },
    SET_FLOW_MAIN_DATA: (state, value) => {
      state.flowMainData = value
    },
    SET_HAS_FLOW_DATA_DRAFT: (state, value) => {
      state.hasFlowDataDraft = value
    },
    SET_CACHE_SATELLITE_ID: (state, value) => {
      state.cacheSatelliteId = value
    },
    SET_SATID_PACKAGE_MAPS: (state, value) => {
      state.satIdPackageNameBParamsMaps = value
    },
    SET_PACKAGE_NAME_TREE: (state, value) => {
      state.packageNameTree = value
    },
    SET_PACKAGE_ID_NAME_MAPS: (state, value) => {
      state.packageIdNameMaps = value
    },
    SET_USER_OPTIONS: (state, value) => {
      state.userOptions = value
    },
    SET_DRAWER_VISIBLE: (state, value) => {
      state.drawerVisible = value
    },
    SET_INS_TYPE_INS_LIST_MAP: (state, value) => {
      state.insTypeInsListMap = value
    },
    SET_RULE_TYPE_LIST: (state, value) => {
      state.ruleTypeList = value
    },
    SET_CATEGORY_OPTIONS: (state, value) => {
      state.categoryOptions = value
    },
    SET_CODE_PARAMSIZE_MAPS: (state, value) => {
      state.codeParamSizeMaps = value
    },
    SET_USERLIST: (state, value) => {
      state.userList = value
    },
    SET_USERID_NICKNAME_MAPS: (state, value) => {
      state.userIdNicknameMaps = value
    },
  },
  actions: {
    initData({ commit }) {
      commit('SET_CURRENT_STEP', 1)
    },
    destoryData({ commit }) {
      commit('SET_FILTER_TEXT', '')
      commit('SET_TYPE_VALUE', '')
      commit('SET_CURRENT_MODE', '')
      commit('SET_CACHE_SATELLITE_ID', '')
      commit('SET_PACKAGE_NAME_TREE', null)
      commit('SET_PACKAGE_ID_NAME_MAPS', {})
      commit('SET_USER_OPTIONS', [])
      commit('SET_FLOW_MAIN_DATA', {})
      commit('SET_SATID_PACKAGE_MAPS', null)
      commit('SET_INS_TYPE_INS_LIST_MAP', null)
      commit('SET_RULE_TYPE_LIST', null)
      commit('SET_CATEGORY_OPTIONS', null)
      commit('SET_CODE_PARAMSIZE_MAPS', null)
      commit('SET_USERLIST', [])
      commit('SET_USERID_NICKNAME_MAPS', {})
    },
  },
  getters: {},
}
