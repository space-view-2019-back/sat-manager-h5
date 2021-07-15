<template>
  <div class="groun-manage-table">
    <el-alert :closable="false" type="info" show-icon>
      <span slot="title">
        当前选中了<span class="color">10</span>项 <span class="color">清空</span>
      </span>
    </el-alert>
  </div>
</template>

<script>
export default {
  name: 'Table'
}
</script>

<style lang="scss">
.groun-manage-table {
  .el-alert--info.is-light {
    background-color: rgba(230, 247, 255, 1)!important;
    border: 1px solid rgba(186, 231, 255, 1)!important;
  }

  .el-icon-info {
    color: #268FE7 !important;
  }

  .color {
    color: #1890FF;
    cursor: pointer;
  }
}
</style>
