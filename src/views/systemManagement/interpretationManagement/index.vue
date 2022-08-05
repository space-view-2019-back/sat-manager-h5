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
      <div v-if="!isFlowing">
        <!-- 常用模板 | 已配置规则 -->
        <flowTemplate @goFlow="goFlow" />
      </div>
      <div v-else>
        <!-- 流程 -->
        <flowMain @goTemplate="goTemplate" :isExpand="isExpand" :height="height" />
      </div>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import PageHeader from 'components/ConstellationPageHeader'
import flowTemplate from './components/flowTemplate'
import flowMain from './components/flowMain'
import CornerButton from 'components/CornerButton'
import store from 'store/store'
import heightMinix from 'utils/heightMinix'

export default {
  mixins: [heightMinix],
  components: {
    PageHeader,
    flowTemplate,
    CornerButton,
    flowMain,
  },
  data() {
    return {
      isFlowing: false,
      isExpand: false,
      height: 0,
    }
  },
  created() {
    this.path = this.$route.path
  },
  mounted() {
    this.$EventBus.$on('useTemplate', () => {
      this.goFlow()
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('useTemplate')
  },
  methods: {
    async onSatelliteChange(satellite) {
      store.commit('dataManagement/SET_SATELLITE', satellite)
    },
    // 获取pager-header的高度
    onPageHeaderHeightChange(height) {
      this.height = height
      if (height > 0) {
        this.isExpand = true
      } else {
        this.isExpand = false
      }
    },
    goFlow() {
      this.isFlowing = true
    },
    goTemplate() {
      this.isFlowing = false
    },
    /**
     * 重置flow
     */
    resetFlow() {},
    saveFlow() {},
  },
  computed: {
    ...mapState({
      condition: (state) => state.taskManagement.condition,
      satellite: (state) => state.taskManagement.satellite,
    }),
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
