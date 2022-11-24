<template>
  <div class="task-list-dashboard">
    <div class="item" v-for="(item, index) in list" :key="index">
      <div class="item-icon">
        <svg class="icon" :class="item.class" fill="currentColor" aria-hidden="true">
          <use :xlink:href="item.icon" />
        </svg>
      </div>
      <div class="item-content">
        <div class="title" :class="{ isRise: item.isRise, decline: !item.isRise }">
          {{ item.title }}
        </div>
        <div class="number">
          {{ item.value }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  components: {},
  data() {
    return {
      titleUrl: require('images/bigScreen/title.png'),
      list: [
        {
          icon: '#iconzhengque-xianxing',
          title: '数传任务',
          value: 6000,
          isRise: true,
        },
        {
          icon: '#iconnaozhong',
          title: '测控任务',
          value: 3000,
          isRise: false,
          class: 'cekong',
        },
        {
          icon: '#iconjinzhite-circle-xian',
          title: '成像任务',
          value: 2000,
          isRise: true,
        },
      ],
    }
  },
  methods: {},
}
</script>

<style lang="scss" scoped>
.task-list-dashboard {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
  padding: 0 14px;
  width: 381px;
  height: 58px;
  border-top: 1px solid #677a89;
  border-bottom: 1px solid #677a89;
  background-color: rgba($color: #000000, $alpha: 0.4);
  .item {
    width: 104px;
    height: 36px;
    // background-color: pink;
    display: flex;
    align-items: center;
    &:nth-child(2) {
      padding: 3px 16px;
      border-left: 1px solid #677a89;
      border-right: 1px solid #677a89;
    }
    .item-icon {
      height: 34px;
      width: 34px;
      border: 1px solid #808385;
      display: flex;
      align-items: center;
      justify-content: center;
      .icon {
        width: 22px;
        height: 22px;
        margin: 0;
        color: #fff;
      }
      .cekong {
        width: 23px;
        height: 23px;
      }
    }
    .item-content {
      position: relative;
      height: 36px;
      width: 60px;
      padding-left: 6px;
      .title {
        font-size: 12px;
        line-height: 16px;
        color: #bbbec1;
      }
      .isRise::after {
        position: absolute;
        content: '';
        top: 5px;
        right: -2px;
        border-right: solid 5px transparent;
        border-left: solid 5px transparent;
        border-bottom: solid 5px rgba($color: #ff483d, $alpha: 0.7);
      }
      .decline::after {
        position: absolute;
        content: '';
        top: 5px;
        right: -2px;
        border-right: solid 5px transparent;
        border-left: solid 5px transparent;
        border-bottom: solid 5px rgba($color: #3DFF5C, $alpha: 0.7);
      }
      .number {
        font-size: 18px;
        color: #fff;
        line-height: 20px;
        font-family: '站酷高端黑';
        letter-spacing: 1px;
      }
    }
  }
}
</style>
