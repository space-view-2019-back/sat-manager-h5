<template>
  <div class="tool-box-container">
    <el-tooltip
      v-for="item in toolList"
      :key="item.key"
      effect="dark"
      :content="item.tip"
      placement="right"
      popper-class="tool-box-tooltip"
    >
      <el-button @click="$emit('toolClick', item)">
        <svg-icon
          :icon="item.icon"
          :style="{
            color: item.active ? '#6DFFE9' : '#FFFFFF',
          }"
        />
      </el-button>
    </el-tooltip>
  </div>
</template>

<script>
export default {
  props: {
    toolList: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {}
  },
}
</script>

<style lang="scss" scoped>
.tool-box-container {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  border-radius: 6px;
  .el-button {
    width: 40px;
    height: 42px;
    border: none;
    padding: 7px 10px;
    margin: 0;
    border-radius: 0;
    background-color: rgba($color: #1c1c1c, $alpha: 0.7);
    &:hover {
      background-color: rgba($color: #1c1c1c, $alpha: 0.9);
    }
    :deep(.svg-icon) {
      width: 22px !important;
      height: 22px !important;
    }
  }
}
</style>
