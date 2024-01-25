<template>
  <el-dialog
    :visible.sync="isVisible"
    v-if="isVisible"
    title="选择导出设置"
    width="50%">
    <el-form label-position="top" label-width="80px">
      <el-form-item label="导出配置">
        <el-checkbox
          :disabled="searchCondition.timeType===1"
          v-model="setting.showSatelliteTime">
          星上时间
        </el-checkbox>
        <el-checkbox
          :disabled="searchCondition.timeType===2"
          v-model="setting.showInsertTime">
          插入时间
        </el-checkbox>
        <el-checkbox
          v-model="setting.showRawValue">
          源码值
        </el-checkbox>
        <el-checkbox
          v-model="setting.showParamValue">
          工程值（不带单位）
        </el-checkbox>
        <el-checkbox
          v-model="setting.showParamValueDetail">
          工程值（带单位）
        </el-checkbox>
        <el-checkbox
          v-model="setting.showInstructionInfo">
          关联指令日志
        </el-checkbox>
        <el-checkbox
          v-model="setting.showErrorSatelliteTimeData">
          星时错误数据
        </el-checkbox>
        <el-checkbox
          v-model="setting.accurateSatelliteTime">
          星时精确到毫秒值
        </el-checkbox>
      </el-form-item>

      <el-form-item label="导出参数">
        <el-checkbox
          :indeterminate="paramSelect.isIndeterminate"
          v-model="paramSelect.isCheckAll"
          @change="handleCheckAllChange">
          全选
        </el-checkbox>
        <el-checkbox-group
          v-model="paramSelect.checkedParams"
          @change="handleCheckedChange">
          <el-checkbox
            class="param-select-checkbox"
            v-for="item in searchCondition.selectedParams"
            :key="item.id"
            :label="item.id">
            {{ item.paraName }}
          </el-checkbox>
        </el-checkbox-group>
      </el-form-item>
    </el-form>

    <span slot="footer" class="dialog-footer">
        <el-button
          @click="isVisible = false">
          取 消
        </el-button>
        <el-button
          type="primary"
          @click="confirmExport">
          确 定
        </el-button>
      </span>
  </el-dialog>
</template>

<script>

import { mapState } from 'vuex'
import exportUtil from 'utils/exportUtil'
import ParamDataModel from 'api/sat-telemetry/ParamDataModel'

export default {
  data () {
    return {
      isVisible: false,
      paramSelect: {
        isIndeterminate: false,
        isCheckAll: false,
        checkedParams: []
      },
      setting: {
        showErrorSatelliteTimeData: false,
        showInstructionInfo: false,
        showRawValue: false,
        showParamValue: false,
        showParamValueDetail: false,
        showInsertTime: false,
        showSatelliteTime: false
      }
    }
  },
  mounted () {
    this.$EventBus.$on('openParamDataExportDialog', () => {
      this.openParamDataExportDialog()
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('openParamDataExportDialog')
  },
  methods: {
    openParamDataExportDialog () {
      this.isVisible = true
      /* 设置默认导出配置 */
      let {
        timeType,
        isShowInstructionInfo,
        accurateSatelliteTime
      } = this.searchCondition
      this.setting = {
        showInstructionInfo: isShowInstructionInfo,
        showRawValue: false,
        showParamValue: false,
        showParamValueDetail: true,
        showInsertTime: timeType === 2,
        showSatelliteTime: timeType === 1,
        accurateSatelliteTime: accurateSatelliteTime
      }

      /* 默认全选参数 */
      this.handleCheckAllChange(true)
    },
    handleCheckAllChange (val) {
      let isCheckAll = this.paramSelect.isCheckAll = !!val
      this.paramSelect.isIndeterminate = false
      this.paramSelect.checkedParams = []
      if (isCheckAll) {
        this.paramSelect.checkedParams = this.searchCondition.selectedParams.map(item => item.id)
      }
    },
    handleCheckedChange (val) {
      let checkedCount = val.length
      let allCount = this.searchCondition.selectedParams.length
      this.paramSelect.isCheckAll = checkedCount === allCount
      this.paramSelect.isIndeterminate = checkedCount > 0 && checkedCount < allCount
    },
    /**
     * 导出数据确认
     */
    confirmExport () {
      this.$confirm('是否导出当前查询条件数据？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.exportToExcel()
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '导出操作取消'
        })
      })
    },
    /**
     * 导出Excel
     */
    async exportToExcel () {
      let {
        timeType,
        timeRange,
        paramTypes
      } = this.searchCondition
      let {
        showInstructionInfo,
        showRawValue,
        showParamValue,
        showParamValueDetail,
        showInsertTime,
        showSatelliteTime,
        showErrorSatelliteTimeData,
        accurateSatelliteTime
      } = this.setting
      let { checkedParams } = this.paramSelect

      this.isVisible = false
      this.$EventBus.$emit('switchLoading', 'export', true)
      let promise = await ParamDataModel.exportToExcel(
        this.satellite.id,
        checkedParams, paramTypes, timeType, [timeRange[0], timeRange[1]],
        showInstructionInfo, showRawValue, showParamValue, showParamValueDetail,
        showInsertTime, showSatelliteTime, showErrorSatelliteTimeData, accurateSatelliteTime)
      exportUtil.exportExcel(promise.data, promise)
      this.$EventBus.$emit('switchLoading', 'export', false)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.paramQuery.satellite,
      searchCondition: state => state.paramQuery.searchCondition
    })
  }
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
::v-deep .el-dialog__body {
  padding: 0 20px;
  max-height: 600px;
  overflow: scroll;
}

::v-deep .el-form-item__label {
  font-weight: bold;
  font-size: 14px;
  padding-bottom: 0 !important;
}

::v-deep .el-form-item__content {
  line-height: unset !important;

  .param-select-checkbox {
    width: 22%;
    margin-right: 3% !important;
    overflow: hidden;
    padding: 4px 0;
  }
}
</style>
