<template>
  <div>
    <vxe-table
      show-overflow
      ref="tableRef"
      :row-config="{ height: 48 }"
      :height="getHeight"
      align="center"
    >
      <vxe-column type="seq" width="90" title="序号"></vxe-column>
      <vxe-column field="code" title="故障编号"></vxe-column>
      <vxe-column field="name" title="故障名称" width="160" show-overflow></vxe-column>
      <vxe-column
        field="description"
        title="故障描述"
        width="160"
        show-overflow
      ></vxe-column>
      <vxe-column
        field="level"
        title="故障等级"
        :filters="[
          { label: 'Ⅰ', value: 1 },
          { label: 'Ⅱ', value: 2 },
          { label: 'Ⅲ', value: 3 },
          { label: 'Ⅳ', value: 4 },
        ]"
        filter-multiple
      >
        <template #default="{ row }">
          {{ getLevel(row.level) }}
        </template>
      </vxe-column>
      <vxe-column
        field="dutySubsystem"
        title="责任分系统"
        :filters="[{ data: '' }]"
        :filter-method="filterDutySubsystem"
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
        field="relatedSubsystems"
        title="相关分系统"
        :filters="[{ data: '' }]"
        :filter-method="filterRelatedSubsystems"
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
      <vxe-column field="assoComponent" title="关联部件"></vxe-column>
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
          <el-popconfirm title="是否确认禁用？" @confirm="changeStatus(row)">
            <el-button slot="reference" type="text">禁用</el-button>
          </el-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
    <vxe-pager
      align="center"
      :loading="loading"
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
      loading: false,
      tablePage: {
        current: 1,
        size: 20,
        total: 0,
        pageSizes: [10, 20, 30],
      },
      tableData: [],
      timer: null,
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
    this.handlePageChange({ currentPage: 1, pageSize: 20 })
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
    handlePageChange({ currentPage, pageSize }) {
      this.tableData = Array.from({ length: 30 }).map((e, index) => {
        return {
          id: 10001 + index,
          code: 'E101',
          name: '模拟数据！！！',
          assoComponent: '关联部件',
          description: '请输入故障描述',
          level: Math.floor(Math.random() * 4) + 1,
          dutySubsystem: Math.random() > 0.5 ? '总体' : '控制',
          relatedSubsystems: Math.random() > 0.5 ? '星载机' : '星载机/电源',
          status: Math.floor(Math.random() * 4) + 1,
          verify: ['1001', '1002'],
          apply: ['1001'],
          updateTime: '2023-10-26 22:10:56',
        }
      })

      this.tablePage.current = currentPage
      this.tablePage.size = pageSize
      this.tablePage.total = this.tableData.length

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
    getLevel(status) {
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
    changeStatus(row) {
      console.log(row)
    },
    getUserNickname(userId) {
      return userId === '1001' ? '王华' : '王晓明'
    },
    filterDutySubsystem({ option, row }) {
      return String(row.param).toLowerCase().includes(String(option.data).toLowerCase())
    },
    filterRelatedSubsystems({ option, row }) {
      return String(row.param).toLowerCase().includes(String(option.data).toLowerCase())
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
