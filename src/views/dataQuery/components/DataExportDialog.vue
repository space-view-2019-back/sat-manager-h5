<template>
  <div class="export-dialog__container">
    <el-dialog title="数据导出设置" :visible.sync="dialogVisible" width="40%">
      <div class="export-dialog__body">
        <el-form
          ref="formRef"
          label-position="left"
          :model="form"
          label-width="76px"
          :rules="rules"
        >
          <el-form-item label="导出格式" prop="format">
            <el-select v-model="form.format" size="small" placeholder="请选择导出格式">
              <el-option label="Excel表格" value="excel"></el-option>
              <el-option label="二进制文件" value="binary"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            label="导出配置"
            prop="checkedList"
            v-if="form.format === 'excel'"
          >
            <el-checkbox-group v-model="form.checkedList">
              <el-checkbox
                v-for="item in formConfig"
                :key="item.name"
                :label="item.label"
                :name="item.name"
                :disabled="item.disabled"
              ></el-checkbox>
            </el-checkbox-group>
          </el-form-item>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmExport('formRef')">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import BaiscModel from 'api/sat-ait/BaiscModel'
import moment from 'moment'
import { nameComponentMaps, InOrbitComponentMaps } from '../config/nameComponentMaps'
import exportUtil from 'utils/exportUtil'

export default {
  props: {
    selected: {
      type: Object,
      default: () => {
        return {
          className: '数据查询',
          name: '参数关联',
          isInOrbit: true,
        }
      },
    },
  },
  watch: {
    selected: {
      handler: function (value) {
        /* 切换或初始化tab时 */
        this.initForm(value)
      },
      deep: true,
    },
  },
  data() {
    return {
      nameComponentMaps: {},
      dialogVisible: false,
      formConfig: [],
      form: {
        format: 'excel',
        checkedList: [], // 勾选
      },
      rules: {
        format: [{ required: true, message: '请选择导出格式', trigger: 'change' }],
        checkedList: [{ required: true, message: '请选择活动性质', trigger: 'change' }],
      },
      searchCondition: null,
    }
  },
  mounted() {
    this.$EventBus.$on('openParamDataExportDialog', (searchCondition) => {
      this.openParamDataExportDialog(searchCondition)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('openParamDataExportDialog')
  },
  methods: {
    initForm(value) {
      if (value && value.isInOrbit) {
        this.nameComponentMaps = InOrbitComponentMaps
      } else {
        this.nameComponentMaps = nameComponentMaps
      }
      let tabName = this.selected.name
      this.formConfig = this.nameComponentMaps[tabName]['exportConfig'] || []
      this.formConfig.forEach((e) => {
        e.defaultValue && this.form.checkedList.push(e.label)
      })
    },
    openDialog() {
      this.dialogVisible = true
    },
    openParamDataExportDialog(searchCondition) {
      this.dialogVisible = true
      this.searchCondition = searchCondition
    },
    getExcelCfgList() {
      let excelCfgList = []
      if (this.form.format === 'excel') {
        /* excel导出 */
        this.formConfig.forEach((e) => {
          if (this.form.checkedList.includes(e.label)) {
            excelCfgList.push({
              name: e.label,
              fieldList: [e.name],
              joinType: 'EMPTY',
            })
          }
        })
      } else {
        /* 二进制导出 */
        this.formConfig.some((e) => {
          if (e.name === this.nameComponentMaps[this.selected.name]['importBinField']) {
            excelCfgList.push({
              name: e.label,
              fieldList: [e.name],
              joinType: 'EMPTY',
            })
            return true
          }
        })
      }
      return excelCfgList
    },
    getReqPrams() {
      const pkgCodeList = this.searchCondition.selectedKeys
      const satelliteIdList = pkgCodeList
      const satelliteGuidList = pkgCodeList
      const flag = this.searchCondition.frameType
      const [startTime, endTime] = this.searchCondition.timeRange
      return JSON.stringify({
        pkgCodeList,
        satelliteIdList,
        satelliteGuidList,
        queryPkg: true,
        flag,
        startTime,
        endTime,
      })
    },
    /**
     * 导出数据
     */
    confirmExport(formName) {
      this.$refs[formName].validate(async (valid) => {
        if (valid) {
          const excelCfgList = this.getExcelCfgList()
          const reqUrl = this.nameComponentMaps[this.selected.name]['exportConfigApi']
          const reqPrams = this.getReqPrams()
          const name = this.nameComponentMaps[this.selected.name]['tableComponentName']
          const filename = `${name}_${moment().format('yyyyMMDD_HHmmss_SSS')}`
          const dataFiled = ''
          if (this.form.format === 'excel') {
            const promise = await BaiscModel.importExcel(
              excelCfgList,
              reqUrl,
              reqPrams,
              filename,
              dataFiled
            )
            exportUtil.exportExcel(promise.data, promise)
          } else {
            const promise = await BaiscModel.importBin(
              excelCfgList,
              reqUrl,
              reqPrams,
              filename,
              dataFiled
            )
            exportUtil.exportExcel(promise.data, promise)
          }
        }
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.export-dialog__container {
  ::v-deep .el-dialog__title {
    font-size: 16px;
    font-weight: 600;
  }
  .export-dialog__body {
    ::v-deep  .el-form-item.is-required:not(.is-no-asterisk) > .el-form-item__label {
      // margin-right: 8px;
      position: relative;
      &:before {
        position: absolute;
        content: '';
      }
      &:after {
        position: absolute;
        content: '*';
        right: 10px;
        color: #f56c6c;
      }
    }
  }
}
</style>
