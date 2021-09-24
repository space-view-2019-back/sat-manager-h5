<template>
  <div class="common-pager-header">
    <div class="main-container">
      <!-- 星座卫星选择头 -->
      <el-popover
        :visible-arrow="false"
        class="popover"
        placement="bottom-start"
        popper-class="popover-content"
        trigger="hover">
        <el-button slot="reference">
          <!-- 星座/卫星信息面包屑 -->
          <el-breadcrumb separator=">">
            <el-breadcrumb-item>{{ satellite && satellite.constellation }}</el-breadcrumb-item>
            <el-breadcrumb-item>{{ satellite && satellite.cnName }}</el-breadcrumb-item>
          </el-breadcrumb>
        </el-button>
        <ConstellationHeader @onSatelliteChange="onSatelliteChange">
          <template #extend>
            <slot></slot>
          </template>
        </ConstellationHeader>
      </el-popover>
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
    }
  },
  mounted () {
  },
  methods: {
    async onSatelliteChange (satellite) {
      /* 设置Vuex中的当前卫星 */
      await store.dispatch('commonState/setSatelliteInfo', satellite)
      await store.dispatch('commonState/setSatellite', satellite)
    }
  },
  computed: {
    ...mapGetters(['satellite'])
  }
}
</script>
<style lang="scss" rel="stylesheet/scss">
.common-pager-header {
  .popover-content {
    margin-top: 3px !important;
    padding: 0 !important;
    width: calc(100vw - 220px) !important;
  }
  .popover {
    width: 80%;
    padding: 0 !important;

    button {
      width: 100%;
      border: none;
    }

    .el-breadcrumb__inner {
      font-size: 13px;
      font-weight: bold !important;
    }
  }
}
</style>
