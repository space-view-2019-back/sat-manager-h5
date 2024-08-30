<template>
  <div class="export-dialog">
    <el-dialog
      custom-class="dialog-custom-export-coordinates"
      :visible.sync="dialogVisible"
      destroy-on-close
      append-to-body
      :modal="true"
    >
      <template slot="title">
        <div class="title">导出</div>
      </template>
      <vxe-table
        show-overflow
        :row-config="{
          height: 30,
        }"
        align="center"
        :data="tableData"
        border="none"
        :height="270"
      >
        <vxe-column field="longitude" title="经度"></vxe-column>
        <vxe-column field="latitude" title="纬度"></vxe-column>
      </vxe-table>
      <span slot="footer" class="dialog-footer">
        <el-button
          type="text"
          v-clipboard:copy="copyText"
          v-clipboard:success="onCopy"
          v-clipboard:error="onError"
          icon="el-icon-document-copy"
          >复制</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data() {
    return {
      dialogVisible: false,
      tableData: [],
    }
  },
  computed: {
    copyText() {
      return this.tableData.map((item) => item.longitude + ',' + item.latitude).join('\n')
    },
  },
  methods: {
    onCopy() {
      this.$message.success('坐标复制成功')
      this.dialogVisible = false
    },
    onError(error) {
      this.$message.success(`复制失败${error}`)
    },
  },
  mounted() {
    this.$EventBus.$on('exportCoordinates', (data) => {
      this.dialogVisible = true
      this.tableData = data
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('exportCoordinates')
  },
}
</script>

<style lang="scss">
.dialog-custom-export-coordinates {
  width: 390px;
  background: rgba($color: #1c1c1c, $alpha: 0.7);
  backdrop-filter: blur(8px);
  padding: 8px;
  margin: 114px 76px auto auto;
  border-radius: 10px;
  .el-dialog__header {
    height: 37px;
    padding: 0;
    .title {
      height: 21px;
      line-height: 21px;
      display: inline-block;
      color: #fff;
      padding: 8px 16px;
      font-size: 14px;
      border-radius: 8px 8px 0px 0px;
      background: rgba($color: #262626, $alpha: 0.7);
    }
  }
  .el-dialog__body {
    padding: 8px;
    background: rgba($color: #262626, $alpha: 0.7);
    .vxe-table {
      color: #fff;
      .vxe-table--render-wrapper {
        background: transparent !important;
      }
      .vxe-table--header-wrapper {
        background: transparent !important;
      }
      .vxe-table--body-wrapper {
        background: transparent !important;
        .vxe-table--body {
          background: transparent !important;
        }
      }
      .vxe-cell--title,
      .vxe-cell--label {
        font-size: 12px;
        color: #c7c5c5;
      }
    }
  }
  .el-dialog__footer {
    padding: 8px;
    background: rgba($color: #262626, $alpha: 0.7);
    .el-button {
      padding: 4px;
      color: #6dffe9;
      &:hover {
        color: lighten($color: #6dffe9, $amount: 10);
      }
    }
  }
}
</style>
