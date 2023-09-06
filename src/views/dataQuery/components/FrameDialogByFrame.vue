<template>
  <div class="export-dialog__container">
    <el-dialog ref="dialogRef" :visible.sync="dialogVisible" :show-close="false">
      <template #title>
        <div class="dialog-header">
          <div class="dialog-header-left">
            <el-select
              v-model="packageName"
              @change="changePkg"
              size="small"
              placeholder="请选择"
            >
              <el-option
                v-for="item in packageOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
            <div style="margin-left: 20px">插入时间：{{ row.sdItime }}</div>
            <div style="margin-left: 20px">星上时间：{{ stStime }}</div>
          </div>
          <div class="dialog-header-right">
            <el-tooltip
              v-for="(item, index) in buttons"
              :key="index"
              :content="item.tip"
              effect="light"
              placement="bottom"
              popper-class="def-popper-class"
            >
              <div class="move-frame">
                <span v-if="index === 0">帧内</span>
                <span v-if="index === 2">跨帧</span>
                <el-button type="text" @click="updateTable(item.value)">
                  <svg class="icon" fill="currentColor" aria-hidden="true">
                    <use :xlink:href="item.href" />
                  </svg>
                </el-button>
              </div>
            </el-tooltip>
            <span class="byte-info">显示列数</span>
            <span class="required-icon">*</span>
            <el-select
              @change="changeByteValue"
              v-model="byteValue"
              size="small"
              placeholder="请选择字节长度"
            >
              <el-option
                v-for="item in byteOptions"
                :key="item.value"
                :label="item.value"
                :value="item.value"
              ></el-option>
            </el-select>
            <el-button size="small" @click="openInnerDialog">数据导出</el-button>
          </div>
        </div>
      </template>
      <div class="export-dialog__body">
        <div class="table-top" v-if="packageName !== 'all'">
          <vxe-grid
            v-bind="topGridOptions"
            @cell-click="topTableCellClickEvent"
            :height="getTopTableHeight"
            ref="vxeGridRef"
            :loading="topLoading"
          ></vxe-grid>
        </div>
        <div class="table-bottom" v-if="packageName !== 'all'">
          <vxe-grid
            v-bind="bottomGridOptions"
            :height="getBottomTableHeight"
            ref="bottomVxeGridRef"
            :loading="bottomLoading"
            @current-change="clickBottomRow"
          ></vxe-grid>
        </div>
        <div class="multi-table" v-else>
          <div v-for="item in pkgList" :key="item.blockId">
            <div class="package-name">{{ item.stCode }}</div>
            <vxe-grid
              :height="150"
              :ref="item.stCode"
              border="outer"
              :showHeaderOverflow="true"
              :showOverflow="true"
              align="center"
              :row-config="{ height: 24, isCurrent: true }"
            ></vxe-grid>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 数据导出dialog -->
    <el-dialog width="30%" title="数据导出" :visible.sync="innerVisible" append-to-body>
      <el-form
        ref="formRef"
        label-position="left"
        :model="form"
        label-width="82px"
        :rules="rules"
      >
        <el-form-item label="导出格式" prop="format">
          <el-select v-model="form.format" size="small" placeholder="请选择导出格式">
            <el-option label="Excel表格" value="excel"></el-option>
            <el-option label="二进制文件" value="binary"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="innerVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmExport('formRef')">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import PackageModel from 'api/sat-ait/PackageModel'
import moment from 'moment'
import exportUtil from 'utils/exportUtil'

export default {
  data() {
    return {
      dialogVisible: false,
      innerVisible: false,
      buttons: [
        {
          href: '#iconcaret-left',
          tip: '上一条',
          value: 'preSamePackage',
        },
        {
          href: '#iconcaret-right',
          tip: '下一条',
          value: 'nextSamePackage',
        },
        {
          href: '#iconstep-backward',
          tip: '上一条',
          value: 'prePackage',
        },
        {
          href: '#iconstep-forward',
          tip: '下一条',
          value: 'nextPackage',
        },
      ],
      row: {}, // 点击的行数据
      package: null, // 包数据
      byteValue: 32,
      byteOptions: [16, 32, 64, 128, 512, 1024].map((item) => {
        return {
          label: `${item}字节`,
          value: item,
        }
      }),
      packageName: '',
      packageOptions: [],
      topLoading: false,
      bottomLoading: false,
      /* top-点击上边表格 bottom-点击下边表格 */
      clickMode: 'top',
      tableList: [],
      /* 点击上边table时，获取当前cell的索引 */
      topCellIndex: -1,
      topGridOptions: {
        border: 'outer',
        showHeaderOverflow: true,
        showOverflow: true,
        align: 'center',
        cellClassName: ({ row, rowIndex, column, columnIndex }) => {
          if (this.clickMode === 'top') {
            if (row === this.topTableSelectRow && column === this.topTableSelectColumn) {
              return '--cell-active'
            }
          } else {
            const index = rowIndex * this.byteValue + columnIndex
            if (this.bottomRowIndex.includes(index)) {
              return '--cell-active-by-bottom'
            }
          }
        },
        rowConfig: { height: 24, isCurrent: true },
      },
      topTableSelectRow: null,
      topTableSelectColumn: null,
      bottomGridOptions: {
        border: 'outer',
        showHeaderOverflow: true,
        showOverflow: true,
        align: 'center',
        rowConfig: { height: 24, isCurrent: true },
        rowClassName: ({ row, rowIndex }) => {
          if (row.index.includes(this.topCellIndex)) {
            return '--active-bottom-row'
          }
        },
        columns: [
          { type: 'seq', width: 100, title: '序号' },
          { field: 'stmCode', title: '参数代号' },
          { field: 'codeDesc', title: '参数名' },
          { field: 'stmValue', title: '源码值' },
          { field: 'valueDesc', title: '工程值' },
        ],
      },
      /* 点击下边table时，获取保存当前行内的index属性 */
      bottomRowIndex: [],
      bottomGridTableList: [],
      form: {
        format: 'excel',
      },
      rules: {
        format: [{ required: true, message: '请选择导出格式', trigger: 'change' }],
      },
      pkgList: [],
      stStime: '', // 星上时间
      bin: '', // 二进制数据
    }
  },
  computed: {
    getTopTableHeight() {
      let height = document.body.offsetHeight * 0.3
      return height - 68
    },
    getBottomTableHeight() {
      let height = document.body.offsetHeight * 0.6
      return height
    },
  },
  methods: {
    openDialog(row, pkg) {
      console.log(row, pkg)
      this.row = row
      this.package = pkg
      this.dialogVisible = true
      this.setPackageOptions(row, pkg)
      if (this.packageName === 'all') {
        // 显示所有包详情
        this.changePkg('all')
      } else if (this.packageName.length) {
        // 显示单个包
        this.initTable()
        this.initBottomTable()
      } else if (!this.packageName) {
        // 不存在包
        this.initTable()
        this.$refs.bottomVxeGridRef?.reloadData([])
      }
    },
    openInnerDialog() {
      this.innerVisible = true
    },
    /**
     * 设置包可选内容
     */
    setPackageOptions(row, pkg) {
      if (!row.pkgList || !pkg) {
        this.packageOptions = []
        this.pkgList = []
        this.packageName = ''
        return
      }
      this.pkgList = row.pkgList
      this.packageName = pkg.blockId
      this.packageOptions = row.pkgList.map((pkg) => {
        return {
          label: pkg.codeDesc,
          value: pkg.blockId,
        }
      })
      this.packageOptions.push({
        label: '全部包详情',
        value: 'all',
      })
    },
    /**
     * 重新选择包
     */
    changePkg(packageValue) {
      if (packageValue === 'all') {
        let cols = this.produceColumns()
        this.$nextTick(() => {
          this.pkgList.forEach((e) => {
            let tableList = this.stringToTableList(e.stBin)
            this.$refs[e.stCode][0]?.reloadColumn(cols)
            this.$refs[e.stCode][0]?.reloadData(tableList)
          })
        })
      } else {
        this.package = this.row.pkgList.find((e) => e.blockId === packageValue)
        this.initTable()
        this.initBottomTable()
      }
    },
    /**
     * 修改显示列数
     */
    changeByteValue() {
      if (this.packageName === 'all') {
        this.changePkg('all')
      } else {
        this.initTable()
        this.$refs.bottomVxeGridRef?.reloadData(this.bottomGridTableList)
      }
    },
    /**
     * 初始化表格
     */
    async initTable() {
      this.bin = ''
      this.$refs.vxeGridRef?.reloadData([])
      const satelliteId = this.row.satelliteId
      const frameId = this.row.guId
      this.topLoading = true
      const promise = await PackageModel.getFrameDetail(satelliteId, frameId)
      if (!promise.data.status) {
        this.topLoading = false
        return
      }
      this.topLoading = false
      this.stStime = promise.data.info.datablock.sdStime
      this.bin = promise.data.info.datablock.sdBin
      this.pkgList = promise.data.info.pkgList
      this.tableList = this.stringToTableList(this.bin)
      this.$nextTick(() => {
        const cols = this.produceColumns()
        this.$refs.vxeGridRef?.reloadColumn(cols)
        this.topCellIndex = -1
        this.bottomRowIndex = []
        this.$refs.vxeGridRef?.reloadData(this.tableList)
      })
    },
    /**
     * 字符串转表格数据
     * @param {string} bin
     */
    stringToTableList(bin) {
      const rowLength = Math.ceil(bin.length / this.byteValue / 2)
      const tableList = Array.from({ length: rowLength }).map((_, i) => {
        let item = {}
        Array.from({ length: this.byteValue }).forEach((_, j) => {
          let startIndex = (i * this.byteValue + j) * 2
          item[`B${j}`] = bin.substring(startIndex, startIndex + 2)
        })
        return {
          id: i,
          ...item,
        }
      })
      return tableList
    },
    /**
     * 初始化底部表格
     */
    async initBottomTable() {
      this.bottomLoading = true
      const satelliteGuid = this.row.satelliteId
      const pkgTime = this.row.sdItime
      const pkgCode = this.package.stCode
      const promise = await PackageModel.getParamByPkg(satelliteGuid, pkgTime, pkgCode)
      if (promise.data.status) {
        this.bottomGridTableList = promise.data.info
        this.$refs.bottomVxeGridRef?.reloadData(this.bottomGridTableList)
      }
      this.bottomLoading = false
    },
    /**
     * 表格点击事件
     */
    topTableCellClickEvent({ row, rowIndex, column, columnIndex }) {
      this.clickMode = 'top'
      if (!column.field) {
        this.topTableSelectColumn = null
        this.topCellIndex = -1
        this.$refs.bottomVxeGridRef?.reloadData(this.bottomGridTableList)
        return
      }
      this.topTableSelectRow = row
      this.topTableSelectColumn = column
      this.topCellIndex = rowIndex * this.byteValue + columnIndex
      this.$refs.bottomVxeGridRef?.reloadData(this.bottomGridTableList)
    },
    /**
     * 底部表格点击行
     */
    clickBottomRow({ row }) {
      this.clickMode = 'bottom'
      this.bottomRowIndex = row.index
      this.$refs.vxeGridRef?.reloadData(this.tableList)
    },
    /**
     * 切换数据, 上一条下一条
     */
    updateTable(type) {
      // this.$EventBus.$emit('updateFrame', type)
      this.$EventBus.$emit('updateFrame', { type, from: 'byFrame' })
    },
    /**
     * 导出数据
     */
    confirmExport(formName) {
      this.$refs[formName].validate(async (valid) => {
        if (valid) {
          const filename = `${this.package.codeDesc}_${moment(this.stStime).format(
            'yyyyMMDD_HHmmss_SSS'
          )}`
          if (this.form.format === 'excel') {
            /* excel导出 */
            this.$refs.vxeGridRef.exportData({ filename, type: 'csv' })
          } else {
            /* 二进制导出 */
            const data = this.bin
            const promise = await PackageModel.downloadBin(filename, data)
            exportUtil.exportExcel(promise.data, promise)
          }
          this.innerVisible = false
        }
      })
    },
    /**
     * 生产表格列
     */
    produceColumns() {
      const cols = []
      /* 序号列 */
      cols.push({
        title: '序号',
        type: 'seq',
        width: 50,
      })
      const dataCols = Array.from({ length: this.byteValue }).map((_, index) => {
        return {
          field: `B${index}`,
          title: `B${index}`,
          cellType: 'string',
          minWidth: index > 99 ? 70 : 50,
        }
      })
      cols.push(...dataCols)
      return cols
    },
  },
}
</script>

<style lang="scss" scoped>
.export-dialog__container {
  ::v-deep .el-dialog {
    width: 90%;
    height: 90%;
    margin-top: 5vh !important;
    .el-dialog__body {
      padding: 0;
    }
  }
  ::v-deep .el-dialog__title {
    font-size: 16px;
    font-weight: 600;
  }
  .dialog-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    .dialog-header-left {
      display: flex;
      ::v-deep .el-input__inner {
        border: none;
        width: 180px;
        font-weight: 600;
      }
    }
    .dialog-header-right {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      margin-right: 50px;
      width: 600px;
      .move-frame {
        height: 100%;
        display: flex;
        align-items: center;
        .el-button {
          color: #383838;
          width: 24px;
          margin: 0;
          padding: 0;
          &:hover {
            color: #409eff;
          }
        }
      }
      .byte-info {
        margin-left: 18px;
      }
      .required-icon {
        display: inline-block;
        margin: 4px 4px 0;
        color: red;
      }
      .el-select {
        width: 100px;
        margin-right: 20px;
      }
    }
  }

  .table-top {
    ::v-deep .vxe-table--body .vxe-cell {
      cursor: pointer;
      &:hover {
        span {
          color: #409eff;
        }
      }
    }
    ::v-deep .col--seq {
      background-color: #f8f8f8;
    }
    ::v-deep .row--current {
      background-color: #f5f7fa;
      .col--seq::before {
        content: '';
        position: absolute;
        top: 10px;
        right: 4px;
        height: 4px;
        width: 10px;
        background: #808080;
      }
      .col--seq::after {
        content: '';
        position: absolute;
        top: 6px;
        right: 4px;
        height: 0;
        width: 0px;
        border-top: 6px solid rgb(255, 255, 255);
        border-left: 6px solid #808080;
        /* border-right: 20px solid #AF9E9E; */
        border-bottom: 6px solid #ffffff;
        background: #808080;
      }
      .--cell-active {
        &:hover span {
          color: #fff;
        }
        span {
          color: #fff;
        }
        background-color: #409eff;
      }
    }
    ::v-deep .--cell-active-by-bottom {
      &:hover span {
        color: #fff !important;
      }
      span {
        color: #fff;
      }
      background-color: #409eff;
    }
    ::v-deep .vxe-cell--title {
      font-size: 12px;
      color: #000;
    }
    ::v-deep .vxe-cell--label {
      font-size: 12px;
      color: #000;
    }
  }

  .table-bottom {
    ::v-deep .--active-bottom-row {
      background-color: #e6f7ff;
    }
  }

  .multi-table {
    height: calc(90vh - 62px);
    overflow: scroll;
    .package-name {
      font-size: 16px;
      font-weight: 700;
      margin-left: 10px;
    }
  }
}
</style>
