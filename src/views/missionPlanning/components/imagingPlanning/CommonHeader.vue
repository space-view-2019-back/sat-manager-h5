<template>
  <div class="imaging-com-header">
    <el-alert :closable="false" show-icon type="info">
        <span>
          <slot name="title">
              当前选中了<span class="color">0</span>项
          </slot>
        </span>
    </el-alert>
  </div>
</template>

<style lang="scss">
.imaging-com-header {
  .el-alert--info.is-light {
    background-color: rgba(230, 247, 255, 1) !important;
    border: 1px solid rgba(186, 231, 255, 1) !important;
    padding: 2px 16px !important;
  }

  .el-icon-info {
    color: #268FE7 !important;
    font-size: 18px !important;
  }

  .color {
    color: #1890FF;
    cursor: pointer;
    margin: 0 5px;
  }
}
</style>
