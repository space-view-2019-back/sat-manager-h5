<template>
  <div class="switch-button">
    <div
      :class="{ 'active-side': activeValue }"
      class="switch-button-item"
      @click="change(true)"
    >
      {{ left }}
    </div>
    <div
      :class="{ 'active-side': !activeValue }"
      class="switch-button-item"
      @click="change(false)"
    >
      {{ right }}
    </div>
  </div>
</template>

<script>
export default {
  props: {
    left: {
      type: String,
      default: '左侧',
    },
    right: {
      type: String,
      default: '右侧',
    },
    activeValue: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {}
  },
  methods: {
    change(value) {
      this.$emit('change', value)
    },
  },
}
</script>

<style lang="scss" scoped>
.switch-button {
  height: 32px;
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  background-color: #e5e5e5;
  border-radius: 4px;
  color: #303133;
  .switch-button-item {
    margin: 0 2px;
    height: 24px;
    line-height: 24px;
    padding: 1px 3px;
    cursor: pointer;
  }
  .active-side {
    border-radius: 4px;
    background-color: #fff;
  }
}
</style>
