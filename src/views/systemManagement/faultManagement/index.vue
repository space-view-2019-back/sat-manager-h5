<template>
  <div class="data-container">
    <!-- 星座遥测包选择头, 编辑或新增模式下，不允许修改卫星 -->
    <page-header
      v-if="!isFlowing"
      class="constellation-container"
      @onPageHeaderHeightChange="onPageHeaderHeightChange"
    />
    <!-- 中间内容区域 -->
    <div
      ref="flowRef"
      class="flow-container-page"
      :style="{ height: getFlowHeight + 'px' }"
    >
      <!-- 已配置规则 -->
      <config-tables :flexHeight="templateHeight" :unitIdOptions="unitIdOptions" />
    </div>
    <!-- 新增或编辑drawer -->
    <ConfigDrawer :unitIdOptions="unitIdOptions" />
  </div>
</template>

<script>
import PageHeader from 'components/ConstellationPageHeader'
import store from 'store/store'
import { mapState } from 'vuex'
import heightMinix from 'utils/heightMinix'
import { createFlowTemplate, createAutoHandleConfig } from './components/data/basicData'
import storageUtil from 'utils/storageUtil'
import ConfigTables from './components/configTables'
import UserModel from 'api/sat-basic/UserModel'
import InstructionModel from 'api/sat-instruction/InstructionModel'
import monitor from 'api/sat-basic/monitor'
import ConfigDrawer from './components/configDrawer/index'
import SatelliteUnit from 'api/sat-basic/SatelliteUnit'

export default {
  mixins: [heightMinix],
  components: {
    PageHeader,
    ConfigTables,
    ConfigDrawer,
  },
  data() {
    return {
      isFlowing: false,
      templateHeight: 0,
      /* 保存当前选中的类型模板 */
      currentItem: null,
      unitIdOptions: [],
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      flowMainData: (state) => state.flowManagement.flowMainData,
      satIdPackageNameBParamsMaps: (state) =>
        state.faultManagement.satIdPackageNameBParamsMaps,
      userId: (state) => state.user.id,
      drawerVisible: (state) => state.faultManagement.drawerVisible,
    }),
    getFlowHeight() {
      let bodyHeight = document.body.offsetHeight
      if (this.isFlowing) {
        return bodyHeight - 56
      } else {
        return bodyHeight - this.templateHeight
      }
    },
  },
  watch: {
    satellite: {
      async handler(newSat) {
        let satelliteId = newSat?.id
        if (!satelliteId) return
        this.getUserAll()
        // 获取卫星部件列表
        this.getUnitQueryList(satelliteId)
        await this.queryAuthedParamGroup()
        await this.getParamOptions(satelliteId)
        await this.getInstructionGroup(satelliteId)
      },
      immediate: true,
    },
  },
  mounted() {
    this.$EventBus.$on('goTemplate', () => {
      this.isFlowing = false
    })
    this.$EventBus.$on('handleJudge', (item) => {
      this.currentItem = item
      this.goFlow(item)
    })
    this.$EventBus.$on('updateScrollTop', (index) => {
      if (index > 1) {
        this.$refs.flowRef.scrollTop = (index - 2) * 221 + 346
      } else {
        this.$refs.flowRef.scrollTop = 0
      }
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('goTemplate')
    this.$EventBus.$off('handleJudge')
    this.$EventBus.$off('updateScrollTop')
    store.dispatch('faultManagement/destoryData')
  },
  methods: {
    // 获取关联部件可选列表
    async getUnitQueryList(satelliteId) {
      const res = await SatelliteUnit.getUnitQueryList(satelliteId)
      if (res.data.status) {
        this.unitIdOptions = processTree(res.data.info)
      }
      // 加工表格数据
      function processTree(tree) {
        function addParentIds(tree, parentIds = []) {
          for (const node of tree) {
            node.parentIds = [...parentIds, node.id]

            if (node.children && node.children.length > 0) {
              addParentIds(node.children, node.parentIds)
            }
          }
        }
        addParentIds(tree)
        return tree
      }
    },
    /* 获取用户列表 */
    async getUserAll() {
      const userList = []
      let userIdNicknameMaps = {}
      if (this.satellite?.id) {
        const res = await monitor.getAllUser(this.satellite.id)
        console.log(res)
        if (res.data.status) {
          userIdNicknameMaps = Object.freeze(res.data.info)
          Object.keys(res.data.info).forEach((key) => {
            userList.push({
              label: res.data.info[key],
              value: key,
            })
          })
        }
      }
      store.commit('faultManagement/SET_USERLIST', userList)
      store.commit('faultManagement/SET_USERID_NICKNAME_MAPS', userIdNicknameMaps)
    },
    /* 获取pager-header的高度 */
    onPageHeaderHeightChange(height) {
      this.templateHeight = height
    },
    /* 切换到捷径 */
    async goFlow(item) {
      await this.initFlowData(item)
      this.isFlowing = true
    },
    /**
     * 初始化数据，创建flowMainData
     */
    async initFlowData(item) {
      await store.dispatch('flowManagement/initData')
      if (item.mode === 'create') {
        /* 新建状态 */
        await this.initCreate(item)
      } else if (item.mode === 'draft') {
        /* 编辑上次保存结果 */
        await this.initDraft(item)
      } else if (item.mode === 'modify') {
        /* 编辑状态 */
        await this.initModify(item)
      }
    },
    /**
     * 新建判读
     */
    async initCreate(item) {
      store.commit('flowManagement/SET_CURRENT_MODE', 'create')
      let flowMainData = {}
      let preJudge = createFlowTemplate()
      if (item.type < 100) {
        /* type小于100的前判和后判都有 */
        let postJudge = createFlowTemplate()
        /* 设置前判类型、卫星id和详情 */
        preJudge.type = item.type + 1
        preJudge.satelliteId = this.satellite?.id
        flowMainData[item.type + 1] = preJudge
        /* 设置后判类型、卫星id和详情 */
        postJudge.type = item.type + 2
        postJudge.satelliteId = this.satellite?.id
        flowMainData[item.type + 2] = postJudge
        store.commit('flowManagement/SET_CARD_COUNT', 5)
      } else if (item.type > 100) {
        /* type大于100的没有后判 */
        preJudge.type = item.type
        preJudge.satelliteId = this.satellite?.id
        flowMainData[item.type] = preJudge
        store.commit('flowManagement/SET_CARD_COUNT', 3)
        if (item.type === 201) {
          /* 201为故障诊断处置，需要增加诊断配置config */
          flowMainData = this.addAutoHandleConfig(flowMainData)
        }
      }
      store.commit('flowManagement/SET_FLOW_MAIN_DATA', flowMainData)
    },
    /**
     * 编辑上次保存草稿
     */
    async initDraft() {
      store.commit('flowManagement/SET_CURRENT_MODE', 'draft')
      let flow = storageUtil.getLocalStorage('flow') || {}
      let userFlow = flow[this.userId]
      if (!userFlow) return
      let preType = Object.keys(userFlow)[0]
      if (preType > 100) {
        store.commit('flowManagement/SET_CARD_COUNT', 3)
      } else {
        store.commit('flowManagement/SET_CARD_COUNT', 5)
      }
      store.commit('flowManagement/SET_FLOW_MAIN_DATA', userFlow)
    },
    /**
     * 编辑判读
     */
    async initModify(item) {
      store.commit('flowManagement/SET_CURRENT_MODE', 'modify')
      store.commit('flowManagement/SET_CARD_COUNT', item.cardCount)
      store.commit('flowManagement/SET_FLOW_MAIN_DATA', item.flowData)
    },
    /**
     * 如果是故障诊断处置（type:201）,则failHandleConfig和successHandleConfig
     * 中增加
     */
    addAutoHandleConfig(flowMainData) {
      flowMainData[201].failHandleConfig.push(createAutoHandleConfig())
      flowMainData[201].successHandleConfig.push(createAutoHandleConfig())
      return flowMainData
    },
    goTemplate() {
      store.commit('flowManagement/SET_CURRENT_MODE', '')
      this.isFlowing = false
    },
    /**
     * 查询用户拥有权限的参数
     */
    async queryAuthedParamGroup() {
      /* 如果vuex已经存在此数据，不再请求 */
      let res = await UserModel.queryAuthedParamGroup()
      console.log(res, 'res---');
      if (res.data.status) {
        let satIdPackageNameBParamsMaps = Object.freeze(res.data.info)
        store.commit(
          'faultManagement/SET_SATID_PACKAGE_MAPS',
          satIdPackageNameBParamsMaps
        )
      }
    },
    /**
     * 查询用户可选择参数
     */
    async getParamOptions(satId) {
      console.log(this.satIdPackageNameBParamsMaps, satId, 'this.satIdPackageNameBParamsMaps');
      let packageNameBParamsMap = this.satIdPackageNameBParamsMaps[satId]
      if (!packageNameBParamsMap) {
        this.$message.warning('当前卫星没有参数，请选择其他卫星')
        store.commit('faultManagement/SET_PACKAGE_NAME_TREE', [])
        return
      }
      let packageNameTree = []
      let packageIdNameMaps = {}
      Object.keys(packageNameBParamsMap)?.forEach((e) => {
        let newItem = {
          label: e,
          value: e,
          children: [],
        }
        newItem.children = packageNameBParamsMap[e].map((e) => {
          packageIdNameMaps[e.id] = `${e.paraCode}-${e.paraName}`
          return {
            label: `${e.paraCode}-${e.paraName}`,
            value: `${e.paraCode}*${e.id}*${e.procDesc}`,
          }
        })
        packageNameTree.push(newItem)
      })
      store.commit(
        'faultManagement/SET_PACKAGE_ID_NAME_MAPS',
        Object.freeze(packageIdNameMaps)
      )
      store.commit(
        'faultManagement/SET_PACKAGE_NAME_TREE',
        Object.freeze(packageNameTree)
      )
    },
    /**
     * 根据卫星ID获取指令组
     */
    async getInstructionGroup(satelliteId) {
      let promise = await InstructionModel.queryInstructionGroupBySatelliteId(satelliteId)
      if (promise.data.status) {
        let insTypeInsListMap = Object.freeze(promise.data.info)
        store.commit('faultManagement/SET_INS_TYPE_INS_LIST_MAP', insTypeInsListMap)
      }
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.data-container {
  position: relative;
  .constellation-container {
    width: 100%;
  }
  .flow-container-page {
    width: 100%;
    overflow: scroll;
    position: relative;
    scroll-behavior: smooth;
    &::-webkit-scrollbar {
      width: 8px;
      height: 8px;
      background-color: #f5f5f5;
      display: unset !important;
    }
    /* 滚动槽 */
    &::-webkit-scrollbar-track {
      border-radius: 5px;
    }
    /* 滚动条滑块 */
    &::-webkit-scrollbar-thumb {
      border-radius: 5px;
      background: rgba(0, 0, 0, 0.1);
    }
  }
  .corner-button {
    z-index: 999;
  }
}
</style>
