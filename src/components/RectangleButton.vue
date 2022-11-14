<template>
  <div class="rectangle-button" :class="{ active: keyInfo.msgType === currentMsgType }">
    <svg class="icon" fill="currentColor" aria-hidden="true">
      <use :xlink:href="keyInfo.iconName" />
    </svg>
    <div class="text">{{ keyInfo.text }}</div>
  </div>
</template>

<script>
export default {
  props: {
    keyInfo: {
      type: Object,
      default: () => {
        return {
          iconName: '#icona-9fanggecaidan',
          text: '',
          msgType: 1,
        }
      },
    },
    currentMsgType: {
      type: Number,
      default: 1,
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
  width: 49%;
  height: 44px;
  background: url('../assets/images/bigScreen/rectangle-gray.png') no-repeat 0;
  background-size: 100% 100%;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  .icon {
    margin-right: 12px;
    font-size: 14px;
  }
  .text {
    position: relative;
    letter-spacing: 1px;
    top: 2px;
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
