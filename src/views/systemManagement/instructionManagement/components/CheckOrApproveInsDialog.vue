<template>
  <div class="check-instruction-container">
    <el-dialog
      custom-class="check-instruction-outer"
      title="校对审批"
      :visible.sync="outerVisible"
    >
      <vxe-grid ref="outerTable" v-bind="gridOptions" height="96%">
        <!-- 校对审批 -->
        <template #status="{ row }">
          <el-tag
            v-if="getChecKOrApproveDesc(row.status)"
            :type="row.status === 1 ? 'success' : ''"
            size="small"
          >
            {{ getChecKOrApproveDesc(row.status) }}
          </el-tag>
        </template>
        <!-- 操作类型 -->
        <template #operateType="{ row }">
          <el-tag
            v-if="getOperateType(row.operateType)"
            :type="getType(row.operateType)"
            size="small"
          >
            {{ getOperateType(row.operateType) }}
          </el-tag>
        </template>
        <!-- 指令分组 -->
        <!-- <template #groupInfo="{ row }">
          <span class="font-color-green">
            {{ idGroupMaps && idGroupMaps[row.groupId]?.groupInfo }}
          </span>
        </template> -->
        <!-- 责任人 -->
        <template #dutyUser="{ row }">
          <div class="duty-user">
            <el-tag
              v-for="item in getDutyUser(row.applyInfoList)"
              :key="item.id"
              :type="item.status === 3 ? '' : item.status === 4 ? 'danger' : 'success'"
              :class="{ 'tag-checking': item.status === 3 }"
              size="small"
              style="margin: 0 3px 3px 0px"
            >
              <span>{{ item.nickname }}</span>
            </el-tag>
          </div>
        </template>
        <!-- 指令类型 -->
        <template #insType="{ row }">
          <span class="font-color-green">{{ getInsType(row.type) }}</span>
        </template>
        <!-- 过滤 -->
        <template #filter="{ $panel, column }">
          <input
            class="my-input"
            type="type"
            v-for="(option, index) in column.filters"
            :key="index"
            v-model="option.data"
            @input="$panel.changeOption($event, !!option.data, option)"
            @keyup.enter="$panel.confirmFilter()"
            placeholder="按回车确认筛选"
          />
        </template>
      </vxe-grid>
      <el-popover
        placement="top"
        title="说明"
        width="150"
        trigger="hover"
        content="点击进行批量校对审批指令"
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
          校对审批单
        </template>
        <vxe-grid ref="innerTable" v-bind="gridOptionsInner" height="96%">
          <!-- 校对审批 -->
          <template #status="{ row }">
            <el-tag
              v-if="getChecKOrApproveDesc(row.status)"
              :type="row.status === 1 ? 'success' : ''"
              size="small"
            >
              {{ getChecKOrApproveDesc(row.status) }}
            </el-tag>
          </template>
          <!-- 操作类型 -->
          <template #operateType="{ row }">
            <el-tag
              v-if="getOperateType(row.operateType)"
              :type="getType(row.operateType)"
              size="small"
            >
              {{ getOperateType(row.operateType) }}
            </el-tag>
          </template>
          <!-- 指令分组 -->
          <!-- <template #groupInfo="{ row }">
            <span class="font-color-green">
              {{ idGroupMaps && idGroupMaps[row.groupId]?.groupInfo }}
            </span>
          </template> -->
          <!-- 责任人 -->
          <template #dutyUser="{ row }">
            <div class="duty-user">
              <el-tag
                v-for="item in getDutyUser(row.applyInfoList)"
                :key="item.id"
                :type="
                  item.status === 3 ? 'info' : item.status === 4 ? 'danger' : 'success'
                "
                :class="{ 'tag-checking': item.status === 3 }"
                size="small"
                style="margin: 0 3px 3px 0px"
              >
                <span>{{ item.nickname }}</span>
              </el-tag>
            </div>
          </template>
          <!-- 指令类型 -->
          <template #insType="{ row }">
            <span class="font-color-green">{{ getInsType(row.type) }}</span>
          </template>
          <!-- 过滤 -->
          <template #filter="{ $panel, column }">
            <input
              class="my-input"
              type="type"
              v-for="(option, index) in column.filters"
              :key="index"
              v-model="option.data"
              @input="$panel.changeOption($event, !!option.data, option)"
              @keyup.enter="$panel.confirmFilter()"
              placeholder="按回车确认筛选"
            />
          </template>
        </vxe-grid>
        <template #footer>
          <div class="footer-idea">
            <span>意见：</span>
            <el-radio-group v-model="form.success">
              <el-radio :label="true">同意</el-radio>
              <el-radio :label="false">不同意</el-radio>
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
import mixins from '../mixins'
import { mapState } from 'vuex'
import InstructionGroupModel from 'api/sat-basic/InstructionGroupModel'

export default {
  mixins: [mixins],
  data() {
    return {
      outerVisible: false,
      innerVisible: false,
      gridOptions: {
        border: 'none',
        showOverflow: true,
        align: 'center',
        rowConfig: { isHover: true, useKey: true },
        columns: [],
        rowClassName: ({ row }) => {
          if (row.stripe && row.parentId) {
            return 'row--stripe has--before'
          } else if (row.stripe) {
            return 'row--stripe'
          } else if (row.parentId) {
            return 'has--parent'
          } else if (row.stripe) {
            return ''
          }
        },
        checkboxConfig: {
          labelField: 'defRowIndex',
          checkMethod: ({ row }) => {
            return !row.parentId
          },
          visibleMethod({ row }) {
            return !row.parentId
          },
        },
      },
      gridOptionsInner: {
        border: 'none',
        showOverflow: true,
        align: 'center',
        rowConfig: { isHover: true, useKey: true },
        columns: [],
        rowClassName: ({ row }) => {
          if (row.stripe && row.parentId) {
            return 'row--stripe has--before'
          } else if (row.stripe) {
            return 'row--stripe'
          } else if (row.parentId) {
            return 'has--parent'
          } else if (row.stripe) {
            return ''
          }
        },
      },
      checkInsList: [],
      form: {
        success: true,
        description: '',
      },
      loading: false,
      satelliteNames: [],
    }
  },
  methods: {
    /**
     * 生产表格列
     * @param { 'outerTable' | 'innerTable' } refName
     */
    produceColumns(refName) {
      let cols = []
      if (refName === 'outerTable') {
        cols.push({ type: 'checkbox', field: 'defRowIndex', width: 80, title: '序号' })
      } else {
        cols.push({ field: 'defRowIndex', width: 80, title: '序号' })
      }
      cols.push(
        {
          field: 'satelliteName',
          title: '卫星名',
          filters: this.satelliteNames,
        },
        {
          field: 'status',
          title: '校对审批',
          filterMultiple: false,
          filters: [
            { label: '校对', value: 1 },
            { label: '审批', value: 3 },
          ],
          slots: {
            default: 'status',
          },
        },
        {
          field: 'operateType',
          title: '操作类型',
          filters: [
            { label: '添加', value: 1 },
            { label: '编辑', value: 2 },
            { label: '删除', value: 3 },
            { label: '禁用', value: 4 },
          ],
          slots: {
            default: 'operateType',
          },
        },
        {
          field: 'groupInfo',
          title: '指令分组',
          filters: [{ data: '' }],
          filterMethod: ({ option, row }) => {
            return row.groupInfo?.toUpperCase().includes(option.data.toUpperCase())
          },
          slots: {
            filter: 'filter',
          },
        },
        {
          field: 'code',
          title: '指令代号',
          sortable: true,
        },
        {
          field: 'fileCode',
          title: '星上代号',
          showHeaderOverflow: true,
          sortable: true,
        },
        {
          field: 'type',
          title: '指令类型',
          slots: {
            default: 'insType',
          },
          filters: [
            { label: '直接指令', value: 1 },
            { label: '间接指令', value: 2 },
            { label: '程控指令块', value: 3 },
            { label: '程控数据块', value: 4 },
          ],
        },
        { field: 'name', title: '指令名称', showOverflow: true },
        { field: 'content', title: '指令数据', showOverflow: true },
        {
          width: 220,
          title: '责任人',
          filters: [{ data: '' }],
          filterMethod: ({ option, row }) => {
            return row.applyInfoList.find((item) => {
              let currentUser = this.idUserMaps[item.id]
              if (currentUser && currentUser.nickname) {
                return currentUser.nickname.includes(option.data)
              }
            })
          },
          slots: {
            default: 'dutyUser',
            filter: 'filter',
          },
        },
        {
          width: 150,
          field: 'updateTime',
          title: '更新时间',
          showOverflow: true,
          sortable: true,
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
        this.produceColumns('innerTable')
        const list = this.setRowStripe(selectRecords)
        let checkInsList = []
        list.forEach((row) => {
          if (row.id && !row.parentId) {
            checkInsList.push(row.id)
          }
        })
        this.checkInsList = checkInsList
        this.$refs.innerTable?.reloadData(list)
      })
    },
    /**
     * 校对指令
     */
    async handleCheck() {
      const { success, description } = this.form
      this.loading = true
      const promise = await InstructionGroupModel.operateIns(
        this.checkInsList,
        success,
        description
      )
      if (promise.data.status) {
        this.$message.success('操作成功')
        this.innerVisible = false
        this.outerVisible = false
        // 操作完成之后，刷新表格
        this.$EventBus.$emit('updateGroupByAddIns', null)
        // 操作完成之后，刷新校对审批消息数目
        this.$EventBus.$emit('updateCheckOrApproveCount')
        // 重置form数据
        this.form = this.$options.data().form
      }
      this.loading = false
    },
    /**
     * 自定义行数据的斑马纹风格
     */
    setRowStripe(tableList) {
      let treeList = []
      for (let i = 0; i < tableList.length; i++) {
        // 遍历每一行记录，创建一个新的
        const row = tableList[i] // 一级节点对象或列对象 （一级节点对象不包含任
        row.parentId = null
        treeList.push(row)
        if (row.updateLog?.afterInsInfo && row.updateLog.afterInsInfo !== '{}') {
          row.isHasBefore = true
          let afterInsInfo = JSON.parse(row.updateLog.afterInsInfo)
          afterInsInfo.parentId = row.id
          treeList.push(afterInsInfo)
        }
      }
      // 斑马条纹设置
      let defRowIndex = 1
      treeList.forEach((row, index, arr) => {
        const preRow = arr[index - 1]
        if (row.parentId && preRow) {
          row.stripe = preRow.stripe
        } else {
          row.defRowIndex = defRowIndex++
          if (index === 0) {
            row.stripe = false // 初始为白色
          } else if (preRow) {
            row.stripe = !preRow.stripe
          }
        }
      })
      return treeList
    },
    /**
     * 获取责任人列表
     */
    getDutyUser(applyInfoList) {
      if (!applyInfoList) return
      applyInfoList.forEach((user) => {
        if (user.id && this.idUserMaps[user.id] && this.idUserMaps[user.id].nickname) {
          user.nickname = this.idUserMaps[user.id].nickname
        }
      })
      return applyInfoList
    },
    /**
     * 获取所有卫星名
     */
    getSatelliteNames(list) {
      let arr = new Set()
      list.forEach((e) => {
        arr.add(e.satelliteName)
      })
      this.satelliteNames = [...arr].map((e) => {
        return {
          label: e,
          value: e,
        }
      })
    },
  },
  computed: {
    ...mapState({
      idUserMaps: (state) => state.instructionManagement.idUserMaps,
      idGroupMaps: (state) => state.instructionManagement.idGroupMaps,
    }),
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
    getChecKOrApproveDesc() {
      return (type) => {
        switch (type) {
          case 1:
            return '校对'
          case 3:
            return '审批'
          default:
            return ''
        }
      }
    },
  },
  mounted() {
    this.$EventBus.$on('checkOrApproveInstruction', (tableList) => {
      this.outerVisible = true
      this.$nextTick(() => {
        this.getSatelliteNames(tableList)
        this.produceColumns('outerTable')
        const list = this.setRowStripe(tableList)
        this.$refs.outerTable?.reloadData(list)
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
    .el-tag.tag-checking {
      color: #979797;
      background-color: #d8d8d8;
    }
    .has--parent,
    .has--before {
      .vxe-cell--label,
      .font-color-green {
        color: #1da650 !important;
      }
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

    .duty-user {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      height: 48px;
      overflow-y: auto;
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
    .el-tag.tag-checking {
      color: #979797;
      background-color: #d8d8d8;
    }
    .has--parent,
    .has--before {
      .vxe-cell--label,
      .font-color-green {
        color: #1da650 !important;
      }
    }
  }
}
</style>
