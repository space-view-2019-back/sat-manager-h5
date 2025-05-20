<template>
  <el-dialog
    title="卫星构型配置列表"
    :visible.sync="dialogVisible"
    :before-close="handleClose"
    destroy-on-close
    fullscreen
  >
    <!-- 条件筛选 -->
    <div class="condition-bar">
      <div class="put-item">
        <span class="put-title">卫星选择：</span>
        <el-cascader
          v-model="satelliteIds"
          :options="satelliteCascader"
          :props="cascaderProps"
          collapse-tags
          clearable
          filterable
          style="width: 320px"
        ></el-cascader>
      </div>
      <div class="put-item">
        <span class="put-title">基准卫星：</span>

        <el-cascader
          v-model="refSatelliteId"
          :options="satelliteCascader"
          clearable
          filterable
          style="width: 320px"
        ></el-cascader>
      </div>
      <div class="put-item">
        <span class="put-title">虚拟基准卫星：</span>
        <el-cascader
          v-model="refVirSatelliteId"
          :options="satelliteCascader"
          clearable
          filterable
          style="width: 320px"
        ></el-cascader>
      </div>
      <div class="condition-bar-right">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          @click="exportTLE"
          :disabled="raanConfigList.length === 0"
          >导 出</el-button
        >
        <el-button
          type="primary"
          icon="el-icon-search"
          @click="handleQuery"
          :loading="loading"
          >查 询</el-button
        >
      </div>
    </div>
    <div class="dialog__body-raan-container">
      <vxe-table
        ref="satelliteTable"
        show-overflow
        :height="tableHeight"
        :loading="loading"
        :data="raanConfigList"
        :row-config="{ height: 48, isHover: true }"
        stripe
        align="center"
      >
        <vxe-column type="seq" fixed="left" title="序号" width="80"></vxe-column>]
        <vxe-column
          title="卫星名称"
          field="satelliteName"
          fixed="left"
          min-width="120"
        ></vxe-column>
        <vxe-column
          title="基准卫星"
          field="refSatelliteName"
          min-width="120"
        ></vxe-column>
        <vxe-column
          title="虚拟基准卫星"
          field="virtualRefSatelliteName"
          min-width="120"
        ></vxe-column>
        <vxe-column
          title="与基准星标称相位差deg"
          field="refRelativeDeg"
          min-width="120"
        ></vxe-column>
        <vxe-column
          title="相对相位下边界deg"
          field="relativeLowerDeg"
          min-width="120"
        ></vxe-column>
        <vxe-column
          title="相对相位上边界deg"
          field="relativeUpperDeg"
          min-width="120"
        ></vxe-column>
        <vxe-column
          title="与基准星标称RAAN差deg"
          field="refRelativeRaanDeg"
          min-width="120"
        ></vxe-column>
        <vxe-column
          title="相对RAAN下边界deg"
          field="relativeRaanLowerDeg"
          min-width="120"
        ></vxe-column>
        <vxe-column
          title="相对RAAN上边界deg"
          field="relativeRaanUpperDeg"
          min-width="120"
        ></vxe-column>
        <vxe-column title="操作" min-width="120">
          <template #default="{ row }">
            <el-button type="text" @click="handleEdit(row)">编辑</el-button>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="dialogVisible = false">关 闭</el-button>
    </span>
    <!-- 编辑 -->
    <el-drawer
      title="编辑"
      :visible.sync="drawerVisible"
      :before-close="handleDrawerClose"
      destroy-on-close
      :modal="false"
    >
      <el-form
        ref="editForm"
        :model="editForm"
        label-width="220px"
        label-position="left"
        style="padding: 0 20px"
      >
        <el-form-item label="卫星名称" prop="satelliteName">
          <el-input
            v-model="editForm.satelliteName"
            readonly
            style="width: 100%"
          ></el-input>
        </el-form-item>
        <el-form-item label="基准卫星" prop="refSatelliteId">
          <el-cascader
            v-model="editForm.refSatelliteId"
            :options="satelliteCascader"
            clearable
            filterable
            style="width: 320px"
          ></el-cascader>
        </el-form-item>
        <el-form-item label="虚拟基准卫星" prop="virtualRefSatelliteId">
          <el-cascader
            v-model="editForm.virtualRefSatelliteId"
            :options="satelliteCascader"
            clearable
            filterable
            style="width: 320px"
          ></el-cascader>
        </el-form-item>
        <el-form-item label="与基准星标称相位差deg" prop="refRelativeDeg">
          <el-input-number
            v-model="editForm.refRelativeDeg"
            :precision="2"
            :step="0.1"
            controls-position="right"
            style="width: 100%"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="相对相位下边界deg" prop="relativeLowerDeg">
          <el-input-number
            v-model="editForm.relativeLowerDeg"
            :precision="2"
            :step="0.1"
            controls-position="right"
            style="width: 100%"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="相对相位上边界deg" prop="relativeUpperDeg">
          <el-input-number
            v-model="editForm.relativeUpperDeg"
            :precision="2"
            :step="0.1"
            controls-position="right"
            style="width: 100%"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="与基准星标称RAAN差deg" prop="refRelativeRaanDeg">
          <el-input-number
            v-model="editForm.refRelativeRaanDeg"
            :precision="2"
            :step="0.1"
            controls-position="right"
            style="width: 100%"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="相对RAAN下边界deg" prop="relativeRaanLowerDeg">
          <el-input-number
            v-model="editForm.relativeRaanLowerDeg"
            :precision="2"
            :step="0.1"
            controls-position="right"
            style="width: 100%"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="相对RAAN上边界deg" prop="relativeRaanUpperDeg">
          <el-input-number
            v-model="editForm.relativeRaanUpperDeg"
            :precision="2"
            :step="0.1"
            controls-position="right"
            style="width: 100%"
          ></el-input-number>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitEdit" :loading="submitLoading"
            >提交</el-button
          >
          <el-button @click="drawerVisible = false">取消</el-button>
        </el-form-item>
      </el-form>
    </el-drawer>
  </el-dialog>
</template>
<script>
import RaanConfigModel from 'api/sat-space-dynamics/RaanConfigModel'

export default {
  props: {
    satelliteCascader: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialogVisible: false,
      drawerVisible: false,
      cascaderProps: {
        multiple: true,
      },
      satelliteIds: [],
      refSatelliteId: [],
      refVirSatelliteId: [],
      tableHeight: 0,
      loading: false,
      submitLoading: false,
      raanConfigList: [],
      timer: null, // 定时器
      // 编辑表单数据
      editForm: {
        id: '',
        satelliteName: '',
        refRelativeDeg: 0,
        relativeLowerDeg: 0,
        relativeUpperDeg: 0,
        refRelativeRaanDeg: 0,
        relativeRaanLowerDeg: 0,
        relativeRaanUpperDeg: 0,
        refSatelliteId: null,
        virtualRefSatelliteId: null,
      },
    }
  },
  computed: {
    satelliteOptions() {
      return this.satelliteCascader.reduce((acc, curr) => {
        return acc.concat(curr.children)
      }, [])
    },
  },
  methods: {
    handleClose(done) {
      done()
    },
    openDialog() {
      this.dialogVisible = true
      this.raanConfigList = []
      // 在对话框显示后获取容器高度
      this.$nextTick(async () => {
        const tleContainer = document.querySelector('.dialog__body-raan-container')
        if (tleContainer) {
          this.tableHeight = tleContainer.clientHeight
          await this.handleQuery()
        }
      })
    },
    async handleQuery(showMessage = true) {
      this.loading = true
      const satelliteIdList = this.satelliteIds.map((e) => e[e.length - 1])
      const refSatelliteId = this.refSatelliteId[this.refSatelliteId.length - 1] || ''
      const refVirSatelliteId =
        this.refVirSatelliteId[this.refVirSatelliteId.length - 1] || ''
      const { data } = await RaanConfigModel.raanConfigList(
        satelliteIdList,
        refSatelliteId,
        refVirSatelliteId
      )
      if (data.status) {
        showMessage && this.$message.success('查询成功')
        this.raanConfigList = data.info
      }
      this.loading = false
    },
    exportTLE() {
      this.$refs.satelliteTable.exportData()
    },
    handleEdit(row) {
      this.editForm = {
        ...row,
      }
      this.drawerVisible = true
    },
    handleDrawerClose(done) {
      this.$refs.editForm.resetFields()
      done()
    },
    submitEdit() {
      this.$refs.editForm.validate(async (valid) => {
        if (!valid) {
          return false
        }
        this.submitLoading = true
        try {
          // 调用更新接口
          if (Array.isArray(this.editForm.refSatelliteId)) {
            this.editForm.refSatelliteId =
              this.editForm.refSatelliteId[this.editForm.refSatelliteId.length - 1] ||
              null
          }
          if (Array.isArray(this.editForm.virtualRefSatelliteId)) {
            this.editForm.virtualRefSatelliteId =
              this.editForm.virtualRefSatelliteId[
                this.editForm.virtualRefSatelliteId.length - 1
              ] || null
          }
          const { data } = await RaanConfigModel.updateRaanConfig(this.editForm)
          if (data.status) {
            this.$message.success('更新成功')
            this.drawerVisible = false
            this.handleQuery(false) // 刷新列表
          }
        } finally {
          this.submitLoading = false
        }
      })
    },
  },
}
</script>

<style lang="scss" scoped>
:deep(.el-dialog) {
  .el-dialog__body {
    height: calc(100vh - 200px);
    overflow: hidden;
    .condition-bar {
      height: 48px;
      display: flex;
      align-items: center;

      .condition-bar-right {
        margin-left: auto;
        display: flex;
        align-items: center;
      }
    }
    .put-item {
      margin-right: 10px;
      .put-title {
        margin-right: 10px;
      }
    }
    .dialog__body-raan-container {
      height: calc(100% - 48px);
      overflow-y: auto;
    }
  }
}
</style>
<style lang="scss">
.date-picker-popper-no-minutes {
  .el-time-spinner {
    .el-time-spinner__wrapper {
      &:nth-child(1) {
        width: 100%;
      }
      &:nth-child(2) {
        display: none;
      }
    }
  }
}
</style>
