<template>
  <div>
    <vxe-table
      show-overflow
      ref="tableRef"
      :row-config="{ height: 48 }"
      :height="getHeight"
      :loading="loadings.tableLoading"
      align="center"
    >
      <vxe-column type="seq" width="90" title="序号"></vxe-column>
      <vxe-column
        field="ruleType"
        title="规则类型"
        :filters="[
          { label: '公有', value: 1 },
          { label: '私有', value: 2 },
        ]"
        filter-multiple
      >
        <template #default="{ row }">
          {{ row.ruleType === 1 ? '公有' : '私有' }}
        </template>
      </vxe-column>
      <vxe-column
        field="type"
        title="指令分类"
        :filters="[
          { label: '直接指令', value: 1 },
          { label: '间接指令', value: 2 },
          { label: '程控指令块', value: 3 },
          { label: '程控数据块', value: 4 },
        ]"
        filter-multiple
      >
        <template #default="{ row }">
          {{ getInstruction(row.type) }}
        </template>
      </vxe-column>
      <vxe-column
        field="associativeIns"
        title="关联指令"
        :filters="[{ data: '' }]"
        :filter-method="filterAssociativeIns"
      >
        <template #filter="{ $panel, column }">
          <input
            type="type"
            v-for="(option, index) in column.filters"
            :key="index"
            v-model="option.data"
            @input="$panel.changeOption($event, !!option.data, option)"
          />
        </template>
      </vxe-column>
      <vxe-column
        field="name"
        title="规则名称"
        min-width="120"
        show-overflow
      ></vxe-column>
      <vxe-column
        field="description"
        title="规则描述"
        min-width="120"
        show-overflow
      ></vxe-column>
      <vxe-column
        field="status"
        title="校审状态"
        :filters="[
          { label: '审核通过', value: 1 },
          { label: '校对中', value: 2 },
          { label: '审批中', value: 3 },
          { label: '校对失败', value: 4 },
        ]"
        filter-multiple
      >
        <template #default="{ row }">
          <el-tag size="small" :type="getSatusType(row.status)">
            {{ getLabel(row.status) }}
          </el-tag>
        </template>
      </vxe-column>
      <vxe-column title="校对人" width="220">
        <template #default="{ row }">
          <div class="flex-tag">
            <el-tag
              size="small"
              v-for="item in row.verify || []"
              :key="item"
              type="success"
            >
              {{ getUserNickname(item) }}
            </el-tag>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="apply" title="审批人">
        <template #default="{ row }">
          <div class="flex-tag">
            <el-tag
              size="small"
              v-for="item in row.apply || []"
              :key="item"
              type="success"
            >
              {{ getUserNickname(item) }}
            </el-tag>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="updateTime" title="更新时间" sortable></vxe-column>
      <vxe-column title="操作" width="140">
        <template #default="{ row }">
          <el-popconfirm title="是否确认删除？" @confirm="delRow(row)">
            <el-button slot="reference" type="text" class="del-btn">删除</el-button>
          </el-popconfirm>
          <el-popconfirm title="是否确认删除？" @confirm="changeStatus(row)">
            <el-button slot="reference" type="text">禁用</el-button>
          </el-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
    <vxe-pager
      align="center"
      :loading="loadings.pageLoading"
      :current-page="tablePage.current"
      :page-size="tablePage.size"
      :total="tablePage.total"
      :page-sizes="tablePage.pageSizes"
      :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']"
      @page-change="handlePageChange"
    ></vxe-pager>
  </div>
</template>

<script>
import { mapState } from 'vuex'

export default {
  props: {
    flexHeight: {
      type: Number,
      default: 0,
    },
  },
  data() {
    return {
      loadings: {
        tableLoading: false,
        pageLoading: false,
      },
      tablePage: {
        current: 1,
        size: 10,
        total: 0,
        pageSizes: [10, 20, 30],
      },
      tableData: [],
    }
  },
  computed: {
    ...mapState({
      filterText: (state) => state.faultManagement.filterText,
    }),
    getHeight() {
      return document.body.offsetHeight - 208 - this.flexHeight
    },
  },
  mounted() {
    this.handlePageChange({ currentPage: 1, pageSize: 10 })
  },
  watch: {
    filterText(value) {
      this.timer && clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        console.log(value)
      }, 500)
    },
  },
  methods: {
    async handlePageChange({ currentPage, pageSize }) {
      this.loadings.pageLoading = true
      this.tableData = Array.from({ length: 30 }).map((e, index) => {
        return {
          id: 10001 + index,
          ruleType: Math.random() > 0.5 ? 1 : 2,
          type: Math.floor(Math.random() * 4) + 1,
          associativeIns: 'A001-OBC主开备关',
          name: '动量轮X的故障判读规则',
          description: '规则描述',
          status: Math.floor(Math.random() * 4) + 1,
          verify: ['1001', '1002'],
          apply: ['1001'],
          updateTime: '2023-10-26 22:10:56',
        }
      })

      this.tablePage.current = currentPage
      this.tablePage.size = pageSize
      this.tablePage.total = this.tableData.length
      this.loadings.pageLoading = false

      this.$refs.tableRef.reloadData(
        this.tableData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
      )
    },
    delRow(row) {
      console.log(row)
    },
    getSatusType(status) {
      switch (status) {
        case 1:
          return 'success'
        case 2:
          return ''
        case 3:
          return ''
        case 4:
          return 'danger'
      }
    },
    getLabel(status) {
      switch (status) {
        case 1:
          return '审核通过'
        case 2:
          return '校对中'
        case 3:
          return '审批中'
        case 4:
          return '校对失败'
      }
    },
    getInstruction(type) {
      switch (type) {
        case 1:
          return '直接指令'
        case 2:
          return '间接指令'
        case 3:
          return '程控指令块'
        case 4:
          return '程控数据块'
      }
    },
    changeStatus(row) {
      console.log(row)
    },
    getUserNickname(userId) {
      return userId === '1001' ? '王华' : '王晓明'
    },
    filterAssociativeIns({ option, row }) {
      return String(row.associativeIns)
        .toLowerCase()
        .includes(String(option.data).toLowerCase())
    },
  },
}
</script>

<style lang="scss" scoped>
::v-deep .vxe-table {
  .del-btn {
    margin-right: 8px;
  }
  .flex-tag {
    display: flex;
    flex-wrap: wrap;
    height: 40px;
    align-items: center;
    justify-content: center;
    overflow: auto;
    padding: 4px;
    .el-tag {
      margin: 2px 2px 0px 2px;
    }
  }
}
</style>
