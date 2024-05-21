<template>
  <div class="title-box">
    <div class="title-box-content">
      <img :src="imgUrl" alt="" />
      <span>{{ title }}</span>
      <slot></slot>
    </div>
    <div class="bottom-start"></div>
    <div class="bottom-center"></div>
    <div class="bottom-end"></div>
  </div>
</template>

<script>
export default {
  props: {
    imgUrl: {
      type: String,
      default: '',
    },
    title: {
      type: String,
      default: '',
    },
  },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="scss" scoped>
.title-box {
  position: relative;
  width: 410px;
  height: 44px;
  font-family: 'Open Sans';
  .title-box-content {
    display: flex;
    align-items: center;
    height: 100%;
    margin-left: 8px;
    color: #fff;
    font-size: 16px;
    img {
      width: 20px;
      height: 20px;
    }
    span {
      font-size: 16px;
      margin-left: 8px;
    }
  }
  .bottom-start {
    position: absolute;
    left: 0;
    bottom: 0;
    width: 34px;
    height: 3px;
    background-color: #fff;
  }
  .bottom-center {
    position: absolute;
    left: 34;
    bottom: 0;
    width: 395px;
    height: 1px;
    background-color: rgba($color: #fff, $alpha: 0.5);
  }
  .bottom-end {
    position: absolute;
    right: 0;
    bottom: 0;
    width: 12px;
    height: 3px;
    background-color: #18fefe;
  }
}
</style>
