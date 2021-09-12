<template>
  <div>
    <!-- 星座卫星选择头 -->
    <el-popover placement="bottom-start"
                :width="constellationContainerWidth"
                trigger="hover" :visible-arrow="false"
                class="instruction-generator-constellation-header__popover"
                popper-class="instruction-generator-constellation-header__popover-content">
      <el-button slot="reference">
        <el-breadcrumb separator=">">
          <el-breadcrumb-item>{{ satellite && satellite.constellation }}</el-breadcrumb-item>
          <el-breadcrumb-item>{{ satellite && satellite.cnName }}</el-breadcrumb-item>
        </el-breadcrumb>
      </el-button>
      <ConstellationHeader @onSatelliteChange="onSatelliteChange"/>
    </el-popover>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import ConstellationHeader from 'components/ConstellationHeader'

export default {
  components: {
    ConstellationHeader
  },
  data () {
    return {
      constellationContainerWidth: 0
    }
  },
  mounted () {
    this.getConstellationContainerWidth()
  },
  methods: {
    onSatelliteChange (satellite) {
      store.commit('instructionGenerator/SET_SATELLITE', satellite)
    },
    getConstellationContainerWidth () {
      this.constellationContainerWidth = document.getElementsByClassName('instruction-generator__constellation-container')[0].offsetWidth - 10
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.instructionGenerator.satellite
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-generator-constellation-header {
  /* popover对应的触发按钮与按钮内容 */
  &__popover {
    button {
      width: 100%;
      background: #f8f8f8;
      border: 1px solid #EBEEF5;
    }

    /* popover header的内容框 */
    .el-popover__reference {
      & > span {
        display: flex;
        justify-content: space-between;
      }
    }

    .el-breadcrumb__inner {
      font-size: 13px;
      font-weight: bold !important;
    }
  }

  /* popover对应内容container */
  &__popover-content {
    margin-top: 3px !important;
    padding: 0 !important;
  }
}
</style>
