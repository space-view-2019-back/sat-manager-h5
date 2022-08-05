<template>
  <div class="data-container">
    <!-- 星座遥测包选择头 -->
    <page-header
      class="constellation-container"
      @onSatelliteChange="onSatelliteChange"
      @onPageHeaderHeightChange="onPageHeaderHeightChange"
    />
    <!-- 中间内容区域 -->
    <div :class="{'template-container': !isExpand, 'template-container-small': isExpand}">
      <div v-if="!isFlowing">
        <!-- 常用模板 -->
        <TemplateList />
        <!-- 已配置规则 -->
        <ConfigureRuleList />
      </div>
      <div v-else>
        <!-- 流程 -->
        <Flow />
      </div>
    </div>
    <!-- 功能按钮 -->
    <div class="flow-btns" v-if="isFlowing" :style="{ top: isExpand * height + 50 + 'px'}">
      <el-button class="reset-flow">重置</el-button>
      <el-button class="save-flow" type="primary">保存</el-button>
    </div>
    <CornerButton v-if="!isFlowing" key="1" :icons="['/png/save.png']" :click-event-names="['goFlow']"/>
    <CornerButton v-else key="2" class="corner-button" :icons="['/png/back.png']" :click-event-names="['goTemplate']"/>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import PageHeader from 'components/ConstellationPageHeader'
import TemplateList from './components/template/TemplateList'
import ConfigureRuleList from './components/template/ConfigureRuleList'
import Flow from './components/flow'
import CornerButton from 'components/CornerButton'
import store from 'store/store'
import heightMinix from 'utils/heightMinix'

export default {
  mixins: [heightMinix],
  components: {
    PageHeader,
    TemplateList,
    ConfigureRuleList,
    CornerButton,
    Flow
},
  data () {
    return {
      isFlowing: false,
      isExpand: false,
      height: 0,
    }
  },
  created () {
    this.path = this.$route.path
  },
  methods: {
    async onSatelliteChange (satellite) {
      store.commit('dataManagement/SET_SATELLITE', satellite)
    },

    // 获取pager-header的高度
    onPageHeaderHeightChange (height) {
      this.height = height
      if (height > 0) {
        this.isExpand = true
      } else {
        this.isExpand = false
      }
    },

    goFlow () {
      this.isFlowing = true
      console.log('goFlow');
      // this.$EventBus.$emit('showCreateDialog', 'create', {})
    },
    goTemplate () {
      this.isFlowing = false
      console.log('goTemplate');
      // this.$EventBus.$emit('showCreateDialog', 'create', {})
    }
  },
  computed: {
    ...mapState({
      condition: state => state.taskManagement.condition,
      satellite: state => state.taskManagement.satellite
    }),
  }
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.data-container {
  position: relative;
  .constellation-container {
    width: 100%;
  }
  .flow-btns {
    position: absolute;
    left: 20px;
    z-index: 999;
  }
  .template-container {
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
  .template-container-small {
    height: calc(100vh - 222px);
    overflow: scroll;
  }
  .corner-button {
    z-index: 999;
  }
}
</style>
