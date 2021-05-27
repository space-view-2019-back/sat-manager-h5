<template>
  <!-- 星座卫星选择头 -->
  <el-popover placement="bottom-start"
              :width="constellationContainerWidth"
              trigger="hover" :visible-arrow="false"
              class="instruction-send-constellation-header__container">
    <el-button slot="reference">
      <el-breadcrumb separator=">>">
        <el-breadcrumb-item>{{ satellite && satellite.constellation }}</el-breadcrumb-item>
        <el-breadcrumb-item>{{ satellite && satellite.cnName }}</el-breadcrumb-item>
      </el-breadcrumb>
    </el-button>
    <ConstellationHeader @onSatelliteChange="onSatelliteChange"/>


  </el-popover>
</template>

<script>
import ConstellationHeader from 'components/ConstellationHeader'
import store from 'store/store'
import { mapState } from 'vuex'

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
      store.commit('instructionSend/SET_SATELLITE', satellite)
    },
    getConstellationContainerWidth () {
      this.constellationContainerWidth = document.getElementsByClassName('instruction-send__constellation-container')[0].offsetWidth
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.instructionSend.satellite
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-send-constellation-header__container {
  button {
    width: 100%;
    background: #f8f8f8;
    border: 1px solid #EBEEF5;
  }

  .el-breadcrumb__inner {
    font-size: 13px;
    font-weight: bold !important;
  }
}
</style>
