<template>
  <div class="export-dialog__container">
    <el-dialog ref="dialogRef" :visible.sync="dialogVisible" :show-close="false">
      <template #title>
        <div class="dialog-header">
          <div class="dialog-header-left">
            <div>实时遥测帧详情</div>
            <div>插入时间：{{ row.sdItime }}</div>
            <div>星上时间：{{ sdStime }}</div>
            <div>帧计数：{{ row.count }}</div>
            <div>
              <span>正常/异常：</span>
              <span :style="{ color: row.error ? 'red' : '' }">
                {{ row.error ? '误码帧' : '正常' }}
              </span>
            </div>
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
            <el-button size="small" @click="openInnerDialog" :disabled="!bin">
              数据导出
            </el-button>
          </div>
        </div>
      </template>
      <div class="export-dialog__body">
        <div class="table-top">
          <vxe-grid
            v-bind="topGridOptions"
            @cell-click="topTableCellClickEvent"
            :height="getTopTableHeight"
            ref="vxeGridRef"
            :loading="loading"
          ></vxe-grid>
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
      sdStime: '', // 星上时间
      byteValue: 32,
      byteOptions: [16, 32, 64, 128, 512, 1024].map((item) => {
        return {
          label: `${item}字节`,
          value: item,
        }
      }),
      packageName: '',
      packageOptions: [
        {
          label: '延时_AD采集数据',
          value: '延时_AD采集数据',
        },
        {
          label: '实时_固定遥测详情',
          value: '实时_固定遥测详情',
        },
      ],
      loading: false,
      /* top-点击上边表格 bottom-点击下边表格 */
      tableList: [],
      /* 点击上边table时，获取当前cell的索引 */
      topCellIndex: -1,
      topGridOptions: {
        border: 'outer',
        showHeaderOverflow: true,
        showOverflow: true,
        align: 'center',
        cellClassName: ({ row, rowIndex, column, columnIndex }) => {
          if ((row === this.topTableSelectRow) & (column === this.topTableSelectColumn)) {
            return '--cell-active'
          }
        },
        rowConfig: { height: 24, isCurrent: true },
      },
      topTableSelectRow: null,
      topTableSelectColumn: null,
      /* 点击下边table时，获取保存当前行内的index属性 */
      form: {
        format: 'excel',
      },
      rules: {
        format: [{ required: true, message: '请选择导出格式', trigger: 'change' }],
      },
      bin: '', // 二进制数据
    }
  },
  computed: {
    getTopTableHeight() {
      let height = document.body.offsetHeight * 0.9
      return height - 68
    },
  },
  methods: {
    openDialog(row) {
      this.row = row
      this.dialogVisible = true
      this.initTable()
    },
    openInnerDialog() {
      this.innerVisible = true
    },
    /**
     * 修改显示列数
     */
    changeByteValue() {
      this.initTable()
    },
    /**
     * 初始化表格
     */
    async initTable() {
      this.bin = ''
      this.$refs.vxeGridRef?.reloadData([])
      const satelliteId = this.row.satelliteId
      const frameId = this.row.guId
      this.loading = true
      const promise = await PackageModel.getFrameDetail(satelliteId, frameId)
      if (!promise.data.status) {
        this.loading = false
        return
      }
      this.loading = false
      this.sdStime = promise.data.info.datablock.sdStime
      this.bin = promise.data.info.datablock.sdBin
      const rowLength = Math.ceil(this.bin.length / this.byteValue / 2)
      this.tableList = Array.from({ length: rowLength }).map((_, i) => {
        let item = {}
        Array.from({ length: this.byteValue }).forEach((_, j) => {
          let startIndex = (i * this.byteValue + j) * 2
          item[`B${j}`] = this.bin.substring(startIndex, startIndex + 2)
        })
        return {
          id: i,
          ...item,
        }
      })
      this.$nextTick(() => {
        this.produceColumns()
        this.topCellIndex = -1
        this.$refs.vxeGridRef?.reloadData(this.tableList)
      })
    },
    /**
     * 表格点击事件
     */
    topTableCellClickEvent({ row, rowIndex, column, columnIndex }) {
      if (!column.field) return
      this.topTableSelectRow = row
      this.topTableSelectColumn = column
      this.topCellIndex = rowIndex * this.byteValue + columnIndex
    },
    /**
     * 切换数据, 上一条下一条
     */
    updateTable(type) {
      this.$EventBus.$emit('updateFrame', { type, from: 'byDetails' })
    },
    /**
     * 导出数据
     */
    confirmExport(formName) {
      this.$refs[formName].validate(async (valid) => {
        if (valid) {
          const satlliteName = this.row.satelliteDesc?.split('/')[1]
          const filename = `${satlliteName}_${moment(this.sdStime).format(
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
      this.$refs.vxeGridRef?.reloadColumn(cols)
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
      div {
        &:first-child {
          position: relative;
          top: -4px;
          font-weight: 700;
          font-size: 16px;
        }
        & + div {
          margin-left: 20px;
        }
      }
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
}
</style>
