<template>
  <div id="big-screen">
    <common-nav />
    <Left />
    <Right />
    <EarthView id="earth-view"></EarthView>
  </div>
</template>

<script>
import CommonNav from 'components/CommonNav.vue'
import Left from './components/Left'
import Right from './components/Right'
import EarthView from './components/EarthView'

import SubscribeModel from 'api/sat-basic/SubscribeModel'
export default {
  components: {
    CommonNav,
    Left,
    Right,
    EarthView,
  },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="scss" scoped>
#big-scree,
#earth-view {
  height: 100vh;
  width: 100%;
  position: absolute;
  z-index: 2;
  top: 0;
  left: 0;
}
</style>
