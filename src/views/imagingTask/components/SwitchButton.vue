<template>
  <div class="switch-buttons" :class="{ 'last-step': currentStep === 2 }">
    <div class="first-item" @click="$emit('switchStep', 1)">
      <span>1</span>
      <span>{{ first }}</span>
    </div>
    <div class="arrow-line"></div>
    <div class="last-item" @click="$emit('switchStep', 2)">
      <span>2</span>
      <span>{{ second }}</span>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    first: {
      type: String,
      default: '第一步',
    },
    second: {
      type: String,
      default: '第二步',
    },
    currentStep: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {}
  },
}
</script>

<style lang="scss" scoped>
.switch-buttons {
  height: 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  .first-item,
  .last-item {
    display: flex;
    align-items: center;
    cursor: pointer;
    span:first-child {
      font-size: 12px;
      text-align: center;
      width: 12px;
      height: 12px;
      line-height: 12px;
      border: 1px solid #fff;
      border-radius: 2px;
      margin-right: 6px;
      transform: scale(0.85);
      padding: 1px;
    }
  }
  .first-item {
    span:first-child {
      color: #6dffe9;
      border-color: #6dffe9;
    }
  }
  .arrow-line {
    position: relative;
    height: 1px;
    width: 153px;
    background-color: #4f4f4f;
    margin: 0 16px;
    &::before {
      content: '';
      position: absolute;
      left: 0px;
      top: -2px;
      width: 6px;
      height: 6px;
      background-color: #6dffe9;
      border-radius: 50%;
    }
    &::after {
      content: '';
      position: absolute;
      right: -2px;
      top: -3px;
      width: 0;
      height: 0;
      border-top: 4px solid transparent; /* 上边框透明 */
      border-bottom: 3px solid transparent; /* 下边框透明 */
      border-left: 7px solid #4f4f4f; /* 左边框黑色 */
    }
  }
}
.last-step {
  .first-item {
    span:first-child {
      color: #4f4f4f;
      border-color: #4f4f4f;
    }
  }
  .arrow-line {
    background-color: #6dffe9;
    &::before {
      background-color: #4f4f4f;
    }
    &::after {
      border-left: 7px solid #6dffe9; /* 左边框黑色 */
    }
  }
  .last-item {
    span:first-child {
      color: #6dffe9;
      border-color: #6dffe9;
    }
  }
}
</style>
