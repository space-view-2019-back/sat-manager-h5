<template>
  <div class="common-pager-header">
    <div class="pager-header-title">
      <!-- 星座卫星选择头 -->
      <el-button class="pager-header-title-btn" @click="checkStyle">
        <slot name="breadcrumb">
          <el-breadcrumb separator=">">
            <!-- 星座/卫星信息面包屑 -->
            <el-breadcrumb-item>{{ satellite[path] && satellite[path].constellation }}</el-breadcrumb-item>
            <el-breadcrumb-item>{{ satellite[path] && satellite[path].cnName }}</el-breadcrumb-item>
          </el-breadcrumb>
        </slot>
      </el-button>
    </div>
    <div class="pager-header-main" ref="content" :class="isOpen ? '' : 'pager-open'">
      <ConstellationHeader @onSatelliteChange="onSatelliteChange" :satellite="satellite[path]">
        <template #extend>
          <slot name="extend"></slot>
        </template>
      </ConstellationHeader>
      <slot></slot>
    </div>
  </div>
</template>

<script>
import store from 'store/store'
import { mapGetters } from 'vuex'
import ConstellationHeader from 'components/ConstellationHeader'

export default {
  name: 'commonPagerHeader',
  components: {
    ConstellationHeader
  },
  data () {
    return {
       isOpen: false,
       path: null
    }
  },
  props: {
    // 通过配置项控制header
    // 是否可以通过点击控制pager-header显影
    isShow: {
      type: Boolean,
      default: () => {
        return true
      }
    }
  },
  mounted () {
    this.path = this.$route.path
  },
  methods: {
    async onSatelliteChange (satellite) {
      /* 设置Vuex中的当前卫星 */
      await store.dispatch('commonState/setSatelliteInfo', satellite)
      await store.dispatch('commonState/setSatellite', { satellite, path: this.path })
      this.$emit('onSatelliteChange', satellite)
    },
    checkStyle () {
      if (!this.isShow) return
      this.isOpen = !this.isOpen
      setTimeout(() => this.$nextTick(() => {
        const { offsetHeight: height } = this.$refs.content
        // 向父组件发送当前header的高度 不展开就是0
        this.$emit('checkHeight', height)
      }), 410)
    }
  },
  computed: {
    ...mapGetters(['satellite'])
  }
}
</script>
<style lang="scss" rel="stylesheet/scss">
.common-pager-header {
  .pager-header-title {
    &:hover {
      background-color: #ecf5ff;
    }
    margin-top: 3px !important;
    padding: 0 !important;
    .pager-header-title-btn {
      width:100%;
    }
  }
  .pager-header-main {
    overflow: hidden;
    transition: max-height .4s;
    max-height: 600px;
    background-color: #FFFFFF;
    //height: calc(100vh - var(--box-height));
  }
  .pager-open {
    //height: 0!important;
    max-height: 0;
  }
}
</style>
