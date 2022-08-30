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
      :class="{ 'flow-container-page': !isExpand, 'flow-container-page-small': isExpand }"
    >
      <!-- 常用模板 | 已配置规则 -->
      <flow-template v-if="!isFlowing" @goFlow="goFlow" />
      <!-- 流程 -->
      <flow-main v-else @goTemplate="goTemplate" />
    </div>
  </div>
</template>

<script>
import { mapState, mapGetters } from 'vuex'
import PageHeader from 'components/ConstellationPageHeader'
import flowTemplate from './components/flowTemplate'
import flowMain from './components/flowMain'
import store from 'store/store'
import heightMinix from 'utils/heightMinix'
import {
  createFlowDataTemplate,
  createAutoHandleConfig,
} from './components/application/templateData'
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
      isExpand: false,
      height: 0,
      /* 保存当前选中的类型模板 */
      currentItem: null,
    }
  },
  computed: {
    ...mapState({
      ...mapGetters(['satellite']),
      flowMainData: (state) => state.flowManagement.flowMainData,
      userId: (state) => state.user.id,
    }),
  },
  mounted() {
    this.$EventBus.$on('goTemplate', () => {
      this.isFlowing = false
    })
    this.$EventBus.$on('useTemplate', (item) => {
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
    this.$EventBus.$off('useTemplate')
    this.$EventBus.$off('updateScrollTop')
  },
  methods: {
    /**
     * 卫星id变化时，修改flowMainData卫星id
     */
    async onSatelliteChange() {
      if (!this.currentItem) return
      this.initFlowData(this.currentItem)
    },
    /* 获取pager-header的高度 */
    onPageHeaderHeightChange(height) {
      this.height = height
      if (height > 0) {
        this.isExpand = true
      } else {
        this.isExpand = false
      }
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
      if (item.mode === 'create') {
        /* 新建状态 */
        await this.initCreate(item)
      } else if (item.mode === 'draft') {
        /* 编辑上次保存结果 */
        await this.initDraft(item)
      }
      /* 编辑状态，先去请求数据，再数据存vuex */
    },
    /**
     * 新建判读
     */
    async initCreate(item) {
      await store.dispatch('flowManagement/initData')
      store.commit('flowManagement/SET_CURRENT_MODE', 'create')
      let flowMainData = {}
      let preJudge = createFlowDataTemplate()
      if (item.type < 100) {
        /* 小于100的前判和后判都有 */
        let postJudge = createFlowDataTemplate()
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
        /* 大于100的没有后判 */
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
      await store.dispatch('flowManagement/initData')
      store.commit('flowManagement/SET_FLOW_MAIN_DATA', userFlow)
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
    height: calc(100vh - 106px);
    width: 100%;
    overflow: scroll;
    position: relative;
    scroll-behavior: smooth;
    &::-webkit-scrollbar {
      width: 12px;
      height: 12px;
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
  .flow-container-page-small {
    height: calc(100vh - 222px);
    overflow: scroll;
  }
  .corner-button {
    z-index: 999;
  }
}
</style>
