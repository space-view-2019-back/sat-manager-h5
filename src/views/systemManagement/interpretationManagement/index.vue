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
import { createFlowDataTemplate } from './components/application/templateData'
import { cloneDeep } from 'lodash'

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
    }
  },
  computed: {
    ...mapState({
      ...mapGetters(['satellite']),
      flowMainData: (state) => state.flowManagement.flowMainData,
    }),
  },
  mounted() {
    this.$EventBus.$on('useTemplate', (item) => {
      this.goFlow(item)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('useTemplate')
  },
  methods: {
    /**
     * 卫星id变化时，修改flowMainData卫星id
     */
    async onSatelliteChange(newSat) {
      let copyFlowMainData = cloneDeep(this.flowMainData)
      Object.values(copyFlowMainData).forEach((e) => {
        e.satelliteId = newSat.id
      })
      store.commit('flowManagement/SET_FLOW_MAIN_DATA', copyFlowMainData)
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
    goFlow(item) {
      this.initFlowData(item)
      this.isFlowing = true
    },
    /**
     * 初始化数据，创建flowMainData
     */
    initFlowData(item) {
      /* 新建状态 */
      if (item.mode === 'create') {
        store.dispatch('flowManagement/initData')
        let flowMainData = {}
        let fontTemplateData = createFlowDataTemplate()
        if (item.type < 100) {
          let backTemplateData = createFlowDataTemplate()
          /* 设置前判类型、卫星和详情 */
          fontTemplateData.type = item.type + 1
          fontTemplateData.satelliteId = this.satellite?.id
          flowMainData[item.type + 1] = fontTemplateData
          /* 设置后判类型、卫星和详情 */
          backTemplateData.type = item.type + 2
          backTemplateData.satelliteId = this.satellite?.id
          flowMainData[item.type + 2] = backTemplateData
          store.commit('flowManagement/SET_CARD_COUNT', 5)
        } else if (item.type > 100) {
          fontTemplateData.type = item.type
          fontTemplateData.satelliteId = this.satellite?.id
          flowMainData[item.type] = fontTemplateData
          store.commit('flowManagement/SET_CARD_COUNT', 3)
        }
        store.commit('flowManagement/SET_FLOW_MAIN_DATA', flowMainData)
      }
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
    // width: calc(100vw - 220px);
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
