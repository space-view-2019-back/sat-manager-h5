<template>
  <div class="select-table-header-container">
    <el-alert :closable="false" show-icon type="info">
        <span>
          <slot name="content">
              当前选中了<span class="color">0</span>项
          </slot>
        </span>
    </el-alert>
  </div>
</template>

<style lang="scss" scoped>
.select-table-header-container {
  width: 100%;
  height: 100%;

  ::v-deep .el-alert--info.is-light {
    width: 100%;
    height: 100%;
    background-color: rgba(230, 247, 255, 1) !important;
    border: 1px solid rgba(186, 231, 255, 1) !important;
    padding: 2px 16px !important;
  }

  ::v-deep .el-alert__description span {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  ::v-deep .el-alert__content {
    width: 100%;
  }

  ::v-deep .el-icon-info {
    color: #268FE7 !important;
    font-size: 18px !important;
  }

  ::v-deep .color {
    color: #1890FF;
    cursor: pointer;
    margin: 0 5px;
  }
}
</style>
