<template>
  <div class="transit-statistics">
    <div class="statistics">
      <div class="title">过境统计</div>
      <div class="title-en">STATISTICS</div>
      <div class="panel" v-for="(item, index) in statistics" :key="index">
        <div class="panel-text">{{ item.title }}</div>
        <span>{{ item.value }}</span>
      </div>
    </div>
    <div class="overview">
      <div class="title">状态总览</div>
      <div class="title-en">OVERVIEW</div>
      <div class="panel-overview">
        <div class="panel" v-for="(item, index) in overview" :key="index">
          <div class="panel-text">{{ item.title }}</div>
          <span>{{ item.value }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    statistics: {
      type: Array,
      default: () => {
        return []
      },
    },
    overview: {
      type: Array,
      default: () => {
        return []
      },
    },
  },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="scss" scoped>
.transit-statistics {
  width: 70px;
  height: calc(100vh - 370px);
  .statistics,
  .overview {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    margin: 0 auto;
    .title {
      color: #fff;
      font-size: 14px;
      padding-bottom: 4px;
      border-bottom: 1px solid rgba($color: #ffffff, $alpha: 0.3);
    }
    .title-en {
      color: #7f7f7f;
      font-size: 12px;
      transform: scale(0.8);
      margin-bottom: 6px;
    }
    .panel {
      width: 48px;
      height: 48px;
      margin-bottom: 10px;
      background-color: rgba($color: #ffffff, $alpha: 0.08);
      color: #fff;
      .panel-text {
        margin-top: 8px;
        font-size: 12px;
        line-height: 14px;
        color: #a1a1a1;
        transform: scale(0.8);
      }
      span {
        font-size: 18px;
      }
    }
  }
  .overview {
    margin-top: 2px;
    .panel-overview {
      display: flex;
      flex-direction: column;
      align-items: center;
      height: calc(100vh - 370px - 345px);
      overflow: scroll;
    }
  }
}
</style>
