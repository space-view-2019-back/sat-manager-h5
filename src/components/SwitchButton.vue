<template>
  <div class="switch-button">
    <el-button
      v-for="(item, index) in names"
      :loading="item.loading"
      :disabled="disabled"
      :key="index"
      :class="{ 'active-side': activeValue === item.value }"
      class="switch-button-item"
      @click="change(item)"
    >
      {{ item.label }}
    </el-button>
  </div>
</template>

<script>
export default {
  props: {
    names: {
      type: Array,
      default: () => [],
    },
    activeValue: {
      type: String | Number,
      default: '',
    },
    debounce: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      disabled: false,
    }
  },
  methods: {
    change(item) {
      if (item.value === this.activeValue) return
      if (this.debounce) {
        // 默认300毫秒防抖
        this.disabled = true
        this.$set(item, 'loading', true)
        setTimeout(() => {
          this.disabled = false
          this.$set(item, 'loading', false)
        }, 500)
      }
      this.$emit('change', item.value)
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
    line-height: 20px;
    padding: 1px 3px;
    background-color: transparent;
    cursor: pointer;
  }
  .active-side {
    transition: all 0.3s;
    border-radius: 4px;
    background-color: #fff;
  }
}
</style>
