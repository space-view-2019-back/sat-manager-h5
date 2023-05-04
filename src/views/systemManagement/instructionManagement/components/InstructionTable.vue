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
        <el-button type="text" @click="getInsDetails(row)" :loading="row.loading">
          详情
        </el-button>
        <el-button type="text" @click="editInstruction(row)">编辑</el-button>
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
      idBackup: '',
      options: null,
      gridOptions: {
        loading: false,
        stripe: true,
        showOverflow: true,
        align: 'center',
        rowConfig: { isHover: true, height: 40 },
        rowClassName: ({ row }) => {
          return row.isDisable ? 'ins-disable' : ''
        },
        columns: [
          { type: 'seq', width: 60, title: '序号' },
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
            width: 120,
          },
          {
            field: 'type',
            title: '指令类型',
            showOverflow: true,
            sortable: true,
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
            showOverflow: true,
            sortable: true,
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
            showOverflow: true,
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
        let logList = promise.data.info
        this.$EventBus.$emit('showInstructionDetails', row, logList)
      }
      this.$set(row, 'loading', false)
    },
    /**
     * 编辑指令
     */
    editInstruction(row) {
      this.$EventBus.$emit('editInstruction', row)
    },
    /**
     * 根据分组获取指令列表
     */
    async getInsListByGroupId(id, options) {
      this.gridOptions.loading = true
      const promise = await InstructionGroupModel.getInsList({
        groupIdList: [id],
        ...options,
      })
      if (promise.data.status) {
        this.tableList = promise.data.info
        this.filterTableList()
      }
      this.gridOptions.loading = false
    },
    /**
     * 过滤表格
     */
    filterTableList() {
      if (this.keyWords) {
        const keys = ['code', 'fileCode', 'name', 'content']
        let filterTableList = this.tableList.filter((e) => {
          return keys.find((k) => {
            if (typeof e[k] === 'string' && e[k].includes(this.keyWords)) {
              return true
            }
          })
        })
        this.$refs.xGridRef.reloadData(filterTableList)
      } else {
        this.$refs.xGridRef.reloadData(this.tableList)
      }
    },
  },
  computed: {
    getTableHeight() {
      let routerViewContainer = this.innerHeight
      return routerViewContainer - this.defaultPageHeight
    },
    // 获取指令类别
  },
  mounted() {
    this.$EventBus.$on('updateInsTable', async (id, flag, options) => {
      if (flag === 'keepGroupId') {
        // 如果标记groupId不变，则不修改GroupId
        id = this.idBackup
      }
      if (!id) return
      options && (this.options = options)
      await this.getInsListByGroupId(id, options || this.options)
      this.idBackup = id
    })
    this.$EventBus.$on('filterInsTable', async (keyWords) => {
      this.keyWords = keyWords.trim()
      if (!this.tableList.length) return
      this.filterTableList()
    })
  },
  beforeDestroy() {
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
  }
}
</style>
