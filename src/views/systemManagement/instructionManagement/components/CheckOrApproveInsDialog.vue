<template>
  <div class="check-instruction-container">
    <el-dialog
      custom-class="check-instruction-outer"
      :title="mode === 'check' ? '校对指令' : '审批指令'"
      :visible.sync="outerVisible"
    >
      <vxe-grid ref="outerTable" v-bind="gridOptions" height="96%">
        <!-- 操作类型 -->
        <template #operateType="{ row }">
          <el-tag :type="getType(row.operateType)" size="small">
            {{ getOperateType(row.operateType) }}
          </el-tag>
        </template>
        <!-- 更新时间 -->
        <template #updateTime="{ row }">
          <span>{{ row.updateInfoDTO.updateTime || '-' }}</span>
        </template>
      </vxe-grid>
      <el-popover
        placement="top"
        title="说明"
        width="150"
        trigger="hover"
        :content="`点击进行批量${mode === 'check' ? '校对' : '审批'}指令`"
      >
        <el-button
          slot="reference"
          type="primary"
          circle
          size="small"
          @click="openInnerDialog"
        >
          <svg class="icon" aria-hidden="true">
            <use xlink:href="#iconusercheck" />
          </svg>
        </el-button>
      </el-popover>

      <!-- 内层dialog -->
      <el-dialog
        custom-class="check-instruction-inner"
        :visible.sync="innerVisible"
        append-to-body
      >
        <template #title>
          <i class="el-icon-info"></i>
          {{ mode === 'check' ? '校对指令' : '审批指令' }}
        </template>
        <vxe-grid ref="innerTable" v-bind="gridOptionsInner" height="96%">
          <!-- 操作类型 -->
          <template #operateType="{ row }">
            <el-tag :type="getType(row.operateType)" size="small">
              {{ getOperateType(row.operateType) }}
            </el-tag>
          </template>
          <!-- 更新时间 -->
          <template #updateTime="{ row }">
            <span>{{ row.updateInfoDTO.updateTime || '-' }}</span>
          </template>
        </vxe-grid>
        <template #footer>
          <div class="footer-idea">
            <span>意见：</span>
            <el-radio-group v-model="form.idea">
              <el-radio :label="3">同意</el-radio>
              <el-radio :label="2">不同意</el-radio>
            </el-radio-group>
          </div>
          <div class="footer-comment">
            <span>评论：</span>
            <el-input
              type="textarea"
              resize="none"
              :autosize="{ minRows: 3, maxRows: 3 }"
              placeholder="请输入内容"
              v-model="form.description"
            ></el-input>
          </div>
          <div class="footer-btns">
            <el-button @click="innerVisible = false" size="small">取 消</el-button>
            <el-button
              type="primary"
              @click="handleCheck"
              size="small"
              :loading="loading"
            >
              确 定
            </el-button>
          </div>
        </template>
      </el-dialog>
    </el-dialog>
  </div>
</template>

<script>
import { cloneDeep } from 'lodash'
import mixins from '../mixins'
import InstructionGroupModel from 'api/sat-basic/InstructionGroupModel'

export default {
  mixins: [mixins],
  data() {
    return {
      mode: 'check', // check-校对指令 approve-审批指令
      outerVisible: false,
      innerVisible: false,
      gridOptions: {
        stripe: true,
        showOverflow: true,
        align: 'center',
        rowConfig: { isHover: true },
        columns: [],
        data: [],
      },
      gridOptionsInner: {
        stripe: true,
        showOverflow: true,
        align: 'center',
        rowConfig: { isHover: true },
        columns: [],
        data: [],
      },
      form: {
        idea: 3, //【3-审核中 2-校检失败】||【5-审核通过 4-审核失败】
        description: '',
      },
      loading: false,
    }
  },
  methods: {
    /**
     * 生产表格列
     * @param { 'check' | 'approve' } mode  check-校对指令 approve-审批指令
     */
    produceColumns(mode, refName) {
      const cols = []
      if (refName === 'outerTable') {
        cols.push({ type: 'checkbox', width: 80, title: '序号' })
      } else {
        cols.push({ type: 'seq', width: 80, title: '序号' })
      }
      if (mode === 'check') {
        cols.push({
          field: 'operateType',
          title: '操作类型',
          slots: {
            default: 'operateType',
          },
        })
      }
      cols.push(
        {
          field: 'groupInfo',
          title: '指令分组',
        },
        { field: 'code', title: '指令代号' },
        { field: 'fileCode', title: '星上代号', showHeaderOverflow: true },
        {
          field: 'typeDesc',
          title: '指令类型',
          showOverflow: true,
        },
        { field: 'name', title: '指令名称', showOverflow: true },
        { field: 'content', title: '指令数据', showOverflow: true },
        {
          title: '更新时间',
          showOverflow: true,
          slots: {
            default: 'updateTime',
          },
        }
      )
      this.$refs[refName]?.reloadColumn(cols)
    },
    openInnerDialog() {
      const selectRecords = this.$refs.outerTable.getCheckboxRecords()
      if (selectRecords.length === 0) {
        this.$message.error('请至少选择一条指令')
        return
      }
      this.innerVisible = true
      this.$nextTick(() => {
        this.produceColumns(this.mode, 'innerTable')
        this.gridOptionsInner.data = cloneDeep(selectRecords)
      })
    },
    /**
     * 校对指令
     */
    async handleCheck() {
      const insList = this.gridOptionsInner.data.map((row) => row.id)
      let status
      if (this.mode === 'check') {
        status = this.form.idea
      } else {
        status = this.form.idea === 3 ? 5 : 4
      }
      const description = this.form.description
      this.loading = true
      const promise = await InstructionGroupModel.operateIns(insList, status, description)
      if (promise.data.status) {
        this.$message.success(`${this.mode === 'check' ? '校对指令' : '审批指令'}成功`)
        this.innerVisible = false
        this.outerVisible = false
        this.$EventBus.$emit('updateGroupByAddIns', null)
        // 重置form数据
        this.form = this.$options.data().form
      }
      this.loading = false
    },
  },
  computed: {
    getOperateType() {
      return (operateType) => {
        switch (operateType) {
          case 1:
            return '添加'
          case 2:
            return '编辑'
          case 3:
            return '删除'
          case 4:
            return '禁用'
        }
      }
    },
    getType() {
      return (operateType) => {
        switch (operateType) {
          case 1:
            return 'success'
          case 2:
            return ''
          case 3:
            return 'danger'
          case 4:
            return 'warning'
        }
      }
    },
  },
  mounted() {
    // mode: check-校对指令 approve-审批指令
    this.$EventBus.$on('checkOrApprove', (mode, tableList) => {
      this.mode = mode
      this.outerVisible = true
      this.$nextTick(() => {
        this.produceColumns(mode, 'outerTable')
        this.gridOptions.data = tableList
      })
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('checkInstruction')
  },
}
</script>
<style lang="scss">
.check-instruction-inner {
  width: 82%;
  height: 78%;
  margin-top: 11vh !important;
  .el-icon-info {
    color: #409eff;
  }
  .el-dialog__body {
    padding: 0;
    height: calc(100% - 228px);
    .inner-table {
      height: calc(100% - 10px);
      background-color: #eee;
    }
    .el-tag {
      padding: 0 12px;
      color: #2a67eb;
      background-color: #dbeafe;
    }
    .el-tag--success {
      color: #16a34a;
      background-color: #dcfce7;
    }
    .el-tag--danger {
      color: #dc2626;
      background-color: #fee2e2;
    }
    .el-tag--warning {
      color: #e37318;
      background-color: #fff1e9;
    }
  }
  .footer-idea,
  .footer-comment {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
    & > span {
      display: block;
      width: 48px;
      margin-right: 12px;
    }
    .el-textarea {
      width: 50%;
    }
  }
}
</style>
<style lang="scss" scoped>
::v-deep .check-instruction-outer {
  width: 85%;
  height: 80%;
  margin-top: 10vh !important;
  .el-dialog__body {
    padding: 0;
    height: calc(100% - 56px);
    .el-button {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      position: absolute;
      right: 60px;
      bottom: 6px;
      z-index: 99;
      transition: all 0.2s;
      .icon {
        margin-right: 0;
        font-size: 16px;
      }
      &:hover {
        transform: scale(1.2);
      }
    }
    .el-tag {
      padding: 0 12px;
      color: #2a67eb;
      background-color: #dbeafe;
    }
    .el-tag--success {
      color: #16a34a;
      background-color: #dcfce7;
    }
    .el-tag--danger {
      color: #dc2626;
      background-color: #fee2e2;
    }
    .el-tag--warning {
      color: #e37318;
      background-color: #fff1e9;
    }
  }
}
</style>
