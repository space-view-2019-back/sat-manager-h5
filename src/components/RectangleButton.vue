<template>
  <div class="rectangle-button" :class="{ active: active }">
    <svg class="icon" fill="currentColor" aria-hidden="true">
      <use :xlink:href="iconName" />
    </svg>
    <div class="text">{{ text }}</div>
  </div>
</template>

<script>
export default {
  props: {
    iconName: {
      type: String,
      default: '#icona-9fanggecaidan',
    },
    text: {
      type: String,
      default: '文字',
    },
    active: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="scss" scoped>
$green-color: #18fefe;
.rectangle-button {
  width: 132px;
  height: 44px;
  background: url('../assets/images/bigScreen/rectangle-gray.png') no-repeat 0;
  background-size: 100% 100%;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  .icon {
    margin-right: 4px;
    font-size: 12px;
  }
  .text {
    position: relative;
    top: 1px;
  }
  &:hover {
    color: $green-color !important;
    background: url('../assets/images/bigScreen/rectangle-green.png') no-repeat 0;
    background-size: 100% 100%;
  }
}
.active {
  color: $green-color !important;
  background: url('../assets/images/bigScreen/rectangle-green.png') no-repeat 0;
  background-size: 100% 100%;
}
</style>
