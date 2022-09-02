<template>
  <div class="data-container">
    <!-- 星座遥测包选择头 -->
    <page-header
      class="constellation-container"
      @onSatelliteChange="onSatelliteChange"
      @onPageHeaderHeightChange="onPageHeaderHeightChange"
    />
    <!-- 中间内容区域 -->
    <div
      ref="flowRef"
      class="flow-container-page"
      :style="{ height: getFlowHeight + 'px' }"
    >
      <!-- 常用模板 | 已配置规则 -->
      <flow-template v-if="!isFlowing" @goFlow="goFlow" :flexHeight="templateHeight" />
      <!-- 流程 -->
      <flow-main v-else @goTemplate="goTemplate" />
    </div>
  </div>
</template>

<script>
import PageHeader from 'components/ConstellationPageHeader'
import flowTemplate from './components/flowTemplate'
import flowMain from './components/flowMain'
import store from 'store/store'
import { mapState } from 'vuex'
import heightMinix from 'utils/heightMinix'
import { createFlowTemplate, createAutoHandleConfig } from './components/data/basicData'
import storageUtil from 'utils/storageUtil'

export default {
  mixins: [heightMinix],
  components: {
    PageHeader,
    flowTemplate,
    flowMain,
  },
  data() {
    return {
      isFlowing: false,
      templateHeight: 0,
      /* 保存当前选中的类型模板 */
      currentItem: null,
      cHeight: 0,
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      flowMainData: (state) => state.flowManagement.flowMainData,
      currentMode: (state) => state.flowManagement.currentMode,
      userId: (state) => state.user.id,
    }),
    getFlowHeight() {
      let bodyHeight = document.body.offsetHeight
      if (this.isFlowing) {
        return bodyHeight - this.templateHeight - 120
      } else {
        return bodyHeight - this.templateHeight
      }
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
  },
  methods: {
    /**
     * 卫星id变化时，修改flowMainData卫星id
     */
    async onSatelliteChange() {
      /* 首次进入组件时currentItem为null，return出去 */
      if (!this.currentItem) return
      /* 编辑和草稿状态下，不允许修改卫星id，数据不重置 */
      if (this.currentMode === 'modify' || this.currentMode === 'draft') {
        this.$toastUtil.showMessage(
          '编辑或草稿状态下修改卫星id时，编辑内容不改变! ',
          'warning'
        )
        return
      }
      this.initFlowData(this.currentItem)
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
      this.isFlowing = false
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
