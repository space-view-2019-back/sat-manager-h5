<template>
  <div class="instruction-table">
    <vxe-grid ref="xGridRef" v-bind="gridOptions" :height="getTableHeight">
      <!-- 类型 -->
      <template #type="{ row }">
        <span>{{ getInsType(row.type) }}</span>
      </template>
      <!-- 指令状态 -->
      <template #status="{ row }">
        <el-tag :type="getTagType(row.status)" size="small">
          {{ getInsStatus(row.status) }}
        </el-tag>
      </template>
      <!-- 更新时间 -->
      <template #updateTime="{ row }">
        <span>{{ row.updateInfoDTO?.updateTime || '-' }}</span>
      </template>
      <template #operate="{ row }">
        <el-button type="text" @click="editInstruction(row)" :loading="row.editLoading">
          编辑
        </el-button>
        <el-popconfirm
          v-if="[2, 4, 5].includes(row.status)"
          :title="`确认${row.isDisable ? '启用' : '禁用'}吗？`"
          @confirm="changeStatus(row)"
        >
          <el-button
            class="confirm-button"
            slot="reference"
            type="text"
            :loading="row.statusLoading"
          >
            {{ row.isDisable ? '启用' : '禁用' }}
          </el-button>
        </el-popconfirm>
        <span v-else class="text-disable">{{ row.isDisable ? '启用' : '禁用' }}</span>
        <el-button type="text" @click="getInsDetails(row)" :loading="row.loading">
          详情
        </el-button>
      </template>
      <template #empty>
        <img class="empty-table-img" src="~@/assets/images/background/empty_table.png" />
      </template>
    </vxe-grid>
  </div>
</template>

<script>
import InstructionGroupModel from 'api/sat-basic/InstructionGroupModel'
import heightMinix from 'utils/heightMinix'
import insMixins from '../mixins'
import { mapState } from 'vuex'

export default {
  mixins: [heightMinix, insMixins],
  props: {
    defaultPageHeight: {
      type: Number,
      default: () => {
        return 0
      },
    },
  },
  data() {
    return {
      options: {},
      gridOptions: {
        loading: false,
        stripe: true,
        showOverflow: true,
        scrollY: { enabled: true },
        scrollX: { enabled: true },
        align: 'center',
        checkboxConfig: {
          checkMethod: ({ row }) => {
            return [2, 4, 5].includes(row.status) && !row.isDisable
          },
        },
        rowConfig: { isHover: true, height: 40 },
        rowClassName: ({ row }) => {
          return row.isDisable ? 'ins-disable' : ''
        },
        columns: [
          { type: 'checkbox', width: 40 },
          { type: 'seq', width: 60, title: '序号' },
          {
            field: 'code',
            title: '指令代号',
            width: 100,
            sortable: true,
          },
          {
            field: 'fileCode',
            title: '星上代号',
            showHeaderOverflow: true,
            sortable: true,
            width: 100,
          },
          {
            field: 'type',
            title: '指令类型',
            showOverflow: true,
            width: 100,
            filters: [
              { label: '直接指令', value: 1 },
              { label: '间接指令', value: 2 },
              { label: '程控指令块', value: 3 },
              { label: '程控数据块', value: 4 },
            ],
            slots: {
              default: 'type',
            },
          },
          { field: 'name', title: '指令名称', showOverflow: true },
          {
            field: 'content',
            title: '指令数据',
            showOverflow: true,
            minWidth: 150,
          },
          {
            field: 'status',
            title: '指令状态',
            showOverflow: false,
            filters: [
              { label: '校对中', value: 1 },
              { label: '校对失败', value: 2 },
              { label: '审批中', value: 3 },
              { label: '审批失败', value: 4 },
              { label: '审批通过', value: 5 },
            ],
            slots: {
              default: 'status',
            },
          },
          {
            field: 'updateTime',
            title: '更新时间',
            showOverflow: true,
            sortType: 'string',
            sortable: true,
          },
          {
            field: 'operate',
            title: '操作',
            width: 150,
            slots: {
              default: 'operate',
            },
          },
        ],
      },
      tableList: [],
      loading: false,
    }
  },

  methods: {
    /**
     * 获取指令详情
     */
    async getInsDetails(row) {
      this.$set(row, 'loading', true)
      row.loading = true
      const promise = await InstructionGroupModel.getInsLogList(row.id)
      if (promise.data.status) {
        let logList = promise.data.info || []
        this.$EventBus.$emit('showInstructionDetails', row, logList)
      }
      this.$set(row, 'loading', false)
    },
    /**
     * 编辑指令
     */
    async editInstruction(row) {
      this.$set(row, 'editLoading', true)
      const promise = await InstructionGroupModel.getOperateUser({
        dataId: row.id,
        satelliteId: this.satellite.id,
        operateType: 2, // 修改
      })
      this.$set(row, 'editLoading', false)
      if (promise.data.status) {
        this.$EventBus.$emit('editInstruction', row, promise.data.info)
      }
    },
    /**
     * 修改状态
     */
    async changeStatus(row) {
      this.$set(row, 'statusLoading', true)
      const promise = await InstructionGroupModel.changeStatus(row.id, row.isDisable)
      this.$set(row, 'statusLoading', false)
      if (promise.data.status) {
        this.$message.success(`${row.isDisable ? '启用' : '禁用'}成功`)
        await this.getInsListByGroupId(this.activeGroupId, this.options)
        this.$EventBus.$emit('updateCheckOrApproveCount')
      }
    },
    /**
     * 根据分组获取指令列表
     */
    async getInsListByGroupId(id, options) {
      this.gridOptions.loading = true
      let params
      if (options?.isCrossGroup) {
        // 后端查询
        params = {
          type: options.type,
          insData: options.insData,
          satelliteId: this.satellite.id,
        }
      } else {
        params = {
          type: options?.type,
          groupIdList: [id],
          satelliteId: this.satellite.id,
        }
      }
      const promise = await InstructionGroupModel.getInsList(params)
      if (promise.data.status) {
        this.tableList = promise.data.info
        if (options?.isCrossGroup) {
          this.$refs.xGridRef.reloadData(this.tableList)
        } else {
          this.filterTableList()
        }
      }
      this.gridOptions.loading = false
    },
    /**
     * 过滤表格
     */
    filterTableList() {
      const { insData, type } = this.options
      let filterTableList = []
      if (insData && insData.trim()) {
        const keys = ['code', 'fileCode', 'name', 'content']
        filterTableList = this.tableList.filter((e) => {
          return keys.find((k) => {
            if (typeof e[k] === 'string' && e[k].includes(insData)) {
              return true
            }
          })
        })
      } else {
        filterTableList = this.tableList
      }
      if (type) {
        this.$refs.xGridRef?.reloadData(filterTableList.filter((e) => e.type === type))
      } else {
        this.$refs.xGridRef?.reloadData(filterTableList)
      }
      this.$refs.xGridRef?.scrollTo(0, 0)
    },
  },
  computed: {
    getTableHeight() {
      let routerViewContainer = this.innerHeight
      return routerViewContainer - this.defaultPageHeight
    },
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      activeGroupId: (state) => state.instructionManagement.activeGroupId,
    }),
  },
  mounted() {
    this.$EventBus.$on('batchDeleteInstruction', async () => {
      const checkboxRecords = this.$refs.xGridRef?.getCheckboxRecords(true)
      if (!checkboxRecords || checkboxRecords.length == 0) {
        this.$message.error('请选择要删除的指令')
        return
      }
      const dataList = checkboxRecords.map((e) => e.id)
      const satelliteId = this.satellite.id
      this.$EventBus.$emit('setLoading', 'delInsLoading', true)
      const promise = await InstructionGroupModel.removeIns(satelliteId, dataList)
      this.$EventBus.$emit('setLoading', 'delInsLoading', false)
      if (promise.data.status) {
        this.$message.success('删除成功')
        await this.getInsListByGroupId(this.activeGroupId, this.options)
        this.$EventBus.$emit('updateCheckOrApproveCount')
      }
    })
    this.$EventBus.$on('updateInsTable', async (id, options) => {
      // 跨组查询
      if (options?.isCrossGroup) {
        await this.getInsListByGroupId(id, options)
        this.options = options
        return
      }
      if (!this.activeGroupId) {
        this.$refs.xGridRef?.reloadData([])
        return
      }
      options && (this.options = options)
      await this.getInsListByGroupId(id || this.activeGroupId, options || this.options)
    })
    this.$EventBus.$on('filterInsTable', async (options) => {
      options && (this.options = options)
      if (!this.tableList.length) return
      this.filterTableList()
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('batchDeleteInstruction')
    this.$EventBus.$off('updateInsTable')
  },
}
</script>

<style lang="scss" scoped>
.instruction-table {
  .vxe-grid {
    ::v-deep .vxe-cell {
      font-size: 12px;
    }

    .el-button--text {
      font-size: 12px;
    }

    .el-tag {
      width: 72px;
    }

    ::v-deep .ins-disable {
      background-color: #ff000024 !important;
    }
    .empty-table-img {
      width: 50%;
    }
    .confirm-button {
      margin: 0 8px;
    }
    .text-disable {
      color: #a8abb2;
      margin: 0 8px;
      cursor: not-allowed;
    }
    ::v-deep .vxe-sort--asc-btn,
    ::v-deep .vxe-sort--desc-btn,
    ::v-deep .vxe-filter--btn {
      font-size: 12px !important;
    }
  }
}
</style>
