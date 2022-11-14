<template>
  <div class="transit-information">
    <common-nav />
    <div class="transit-info">
      <transit-info-left />
      <transit-info-right />
    </div>
  </div>
</template>

<script>
import CommonNav from 'components/CommonNav.vue'
import TransitInfoLeft from './components/TransitInfoLeft.vue'
import TransitInfoRight from './components/TransitInfoRight.vue'

export default {
  components: {
    CommonNav,
    TransitInfoLeft,
    TransitInfoRight,
  },
  data() {
    return {}
  },
  async created() {},
  methods: {},
}
</script>

<style lang="scss" scoped>
.transit-information {
  height: calc(100vh - 96px - 34px);
  width: calc(100vw);
  padding: 96px 0 34px;
  background: url('~@/assets/images/background/transitInformation.png') no-repeat 0;
  background-size: 100% 100%;
  .transit-info {
    padding: 0 24px;
    display: flex;
    height: calc(100vh - 96px);
    .transit-info-left {
      flex: 1;
    }
    .transit-info-right {
      width: 35%;
      height: calc(100% - 73px);
      margin: 58px 0 10px;
    }
  }
}
</style>
