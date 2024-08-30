<template>
  <div class="favorite-list-dialog" v-if="dialogVisible">
    <div class="dialog-header">
      <span class="dialog-title">收藏列表</span>
      <el-button
        type="text"
        size="small"
        @click="closeDialog"
        icon="el-icon-close"
      ></el-button>
    </div>
    <div class="dialog-body">
      <el-input
        class="address-input"
        size="small"
        v-model="address"
        placeholder="点击搜索收藏点"
        @input="handleSearch"
        clearable
      >
        <svg-icon slot="suffix" icon="search" />
      </el-input>

      <vxe-table
        ref="xTable"
        align="center"
        :max-height="200"
        show-overflow
        border="none"
        :row-config="{ height: 28 }"
      >
        <vxe-column field="name" title="名称" min-width="100"></vxe-column>
        <vxe-column field="type" title="类型" min-width="80"></vxe-column>
        <vxe-column field="area" title="区域面积 (Km²)" min-width="100"></vxe-column>
        <vxe-column title="操作" min-width="86">
          <template #default="{ row }">
            <el-button type="text" size="small" @click="addToEarth(row)">添加</el-button>
            <el-popconfirm
              icon="el-icon-info"
              icon-color="red"
              :title="`确定删除 ${row.name} 收藏吗？`"
              @confirm="remove(row)"
            >
              <el-button slot="reference" size="mini" type="text"> 删除 </el-button>
            </el-popconfirm>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
  </div>
</template>

<script>
import targetRegion from 'api/sat-basic/targetRegion'

export default {
  data() {
    return {
      dialogVisible: false,
      address: '',
    }
  },
  mounted() {
    this.$EventBus.$on('toggleFavoriteListDialog', this.toggleDialogVisible)
    this.$EventBus.$on('getTargetRegionList', this.getTargetRegionList)
  },
  beforeDestroy() {
    this.$EventBus.$off('toggleFavoriteListDialog')
  },
  methods: {
    closeDialog() {
      this.dialogVisible = false
      this.$parent.cancelActiveToolByKey('handlerCollection')
    },
    handleSearch() {
      if (this.address) {
        const gridData = this.gridData.filter((e) => e.name.includes(this.address))
        this.$refs.xTable?.loadData(gridData)
      } else {
        this.$refs.xTable?.loadData(this.gridData)
      }
    },
    // 切换显示
    async toggleDialogVisible() {
      this.dialogVisible = !this.dialogVisible
      if (this.dialogVisible) {
        await this.getTargetRegionList()
      }
    },
    /**
     * 获取收藏列表
     */
    async getTargetRegionList() {
      if (!this.dialogVisible) return
      const promise = await targetRegion.getTargetList()
      if (promise.data.status) {
        this.gridData = promise.data.info
        this.gridData.forEach((e) => {
          e.key = e.id
          if (e.regionInfo) {
            e.positions = JSON.parse(e.regionInfo)
          }
        })
        this.handleSearch()
      }
    },
    /**
     * 添加到目标选择
     */
    addToEarth(feature) {
      this.$EventBus.$emit('addNewFeatureToEarth', feature)
    },
    /**
     * 删除收藏
     */
    async remove(e) {
      const promise = await targetRegion.removeTarget(e.id)
      if (promise.data.status) {
        this.$message.success('删除收藏成功')
        await this.getTargetRegionList()
        this.$EventBus.$emit('removeCollection', e.id)
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.favorite-list-dialog {
  position: absolute;
  left: 80px;
  top: 92px;
  width: 460px;
  padding: 8px;
  z-index: 10;
  border-radius: 10px;
  background: rgba($color: #1c1c1c, $alpha: 0.7);
  backdrop-filter: blur(8px);
  border-radius: 10px;
  .dialog-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 37px;
    .dialog-title {
      height: calc(100% - 16px);
      display: inline-block;
      padding: 8px 16px;
      font-size: 12px;
      color: #fff;
      border-radius: 8px 8px 0px 0px;
      background: rgba($color: #262626, $alpha: 0.7);
    }
    .el-button {
      color: #fff;
      font-size: 16px;
    }
  }

  .dialog-body {
    padding: 16px;
    background: rgba($color: #262626, $alpha: 0.7);
    .address-input {
      :deep(.el-input__inner) {
        color: #c7c5c5;
        font-size: 12px;
        background-color: rgba(27, 27, 27, 0.7);
        backdrop-filter: blur(4px);
        border: none;
        border-radius: 12px;
      }
      .svg-icon {
        position: relative;
        top: 2px;
        width: 28px !important;
        height: 28px !important;
      }
    }
    :deep(.vxe-table) {
      color: #c7c5c5;
      .vxe-table--header-wrapper {
        background: transparent;
        .vxe-table--header {
          border-color: #203737;
        }
      }
      .vxe-table--body-wrapper {
        background: transparent;
        .vxe-table--body {
          background: transparent;
        }
      }
      .vxe-cell--title,
      .vxe-cell--label {
        font-size: 12px;
        color: #c7c5c5;
      }
      .el-button {
        color: #c7c5c5;
        margin: 0 2px !important;
      }
    }
  }
}
</style>
