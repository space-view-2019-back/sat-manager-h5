<template>
  <div class="imaging-main">
    <map-box :default-page-height="defaultPageHeight"/>

    <transition name="pull-up">
      <analysis-box
        class="analysis-box"
        v-if="collapse.analysisBox"
      />
    </transition>

    <demand-addition-dialog/>
  </div>
</template>

<script>
import MapBox from './MapBox.vue'
import AnalysisBox from './AnalysisBox'
import DemandAdditionDialog from './DemandAdditionDialog'
import { mapState } from 'vuex'

export default {
  name: 'ImagingPlanning',
  props: ['defaultPageHeight'],
  components: {
    MapBox,
    AnalysisBox,
    DemandAdditionDialog
  },
  mounted () {
    this.onOpen()
  },
  beforeDestroy () {
    this.onExit()
  },
  methods: {
    onOpen () {
      this.$toastUtil.showSuccessMessage('您已进入成像规划模式！')
      this.$store.commit('sidebar/OPERATE_SIDEBAR', true)
      this.$store.commit('missionPlanning/SET_CONDITION_BAR_COLLAPSE', true)
    },
    onExit () {
      this.$toastUtil.showSuccessMessage('您已离开成像规划模式！')
      this.$store.commit('sidebar/OPERATE_SIDEBAR', false)
      this.$store.commit('missionPlanning/SET_CONDITION_BAR_COLLAPSE', false)
    }
  },
  computed: {
    ...mapState({
      collapse: state => state.taskManagement.collapse
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.pull-up-enter-active, .pull-up-leave-active {
  transition: opacity .5s
}

.pull-up-enter, .pull-up-leave-active {
  opacity: 0
}
</style>

<style rel="stylesheet/scss" lang="scss" scoped>
$analysisBoxWidth: 62vw;
$analysisBoxHeight: 400px;

.imaging-main {
  height: 100%;
  max-height: 100%;
}

.analysis-box {
  width: $analysisBoxWidth;
  height: $analysisBoxHeight;
  position: absolute;
  bottom: 1px;
  z-index: 998;
  left: calc(50% - #{$analysisBoxWidth} / 2);
}
</style>
