<template>
  <div class="add-edit-satellite">
    <details-header v-bind="$attrs" @backToList="$emit('backToList')" />
    <div class="content-container">
      <details-body v-bind="$attrs" />
      <details-footer v-bind="$attrs" />
    </div>
  </div>
</template>

<script>
import DetailsHeader from './DetailsHeader'
import DetailsBody from './DetailsBody'
import DetailsFooter from './DetailsFooter'
export default {
  components: { DetailsHeader, DetailsBody, DetailsFooter },
  data() {
    return {
      list: [
        {
          icon: '#iconyonghu-xianxing',
          position: '主任设计师',
          description: '王晓华',
        },
        {
          icon: '#iconyonghu-xianxing',
          position: '运管负责人',
          description: '王小明',
        },
        {
          icon: '#iconlishi',
          position: '在轨时长',
          description: '2.5年',
        },
        {
          icon: '#iconyibiaopan',
          position: '卫星寿命',
          description: '2年',
        },
        {
          icon: '#iconshichang',
          position: '发射时间（BJT）',
          description: '2019-01-12 11:12:36',
        },
      ],
    }
  },
}
</script>

<style lang="scss" scoped>
.add-edit-satellite {
  height: 100%;
  .content-container {
    // 54-nav 180-header 16-gap
    margin-top: 10px;
    height: calc(100vh - 54px - 180px - 16px);
    overflow-y: auto;
  }
}
</style>
