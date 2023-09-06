<template>
  <div>
    <vxe-table align="center" :data="tableData" :height="600">
      <vxe-column title="序号" type="seq" width="60"></vxe-column>
      <vxe-column title="专业组" field="name">
        <template #default="{ row }">
          <div>
            {{ getCycleType(row.roleGroup) }}
          </div>
        </template>
      </vxe-column>
      <vxe-column title="报表名称" field="reportName" sortable></vxe-column>
      <vxe-column title="统计时段" sortable width="200">
        <template #default="{ row }">
          <div>
            {{ getTotalTime(row.reportCondition) }}
          </div>
        </template>
      </vxe-column>
      <vxe-column title="创建人" field="age">
        <template #default="{ row }">
          <div>
            {{ userList.find((e) => e.value === row.createUserId).label }}
          </div>
        </template>
      </vxe-column>
      <vxe-column title="创建时间" field="createTime" sortable></vxe-column>
      <vxe-column title="可见范围" field="age" sortable>
        <template #default="{ row }">
          <div v-for="item in visibleRanges" :key="item.value">
            <el-tag :type="item.type" v-if="row.permissionType === item.value">
              {{ item.label }}
            </el-tag>
          </div>
        </template>
      </vxe-column>
      <vxe-column title="操作" field="age">
        <template #default="{ row }">
          <div>
            <el-button
              type="text"
              v-if="row.createUserId == store.state.user.id"
              @click="showEdit(row)"
            >
              编辑
            </el-button>
            <el-button type="text" @click="showTableInfo(row)" style="margin-right: 10px">
              详情
            </el-button>

            <el-popconfirm
              confirm-button-text="确定"
              cancel-button-text="取消"
              icon="el-icon-info"
              icon-color="red"
              title="确定删除?"
              @confirm="removeParamReport(row)"
              v-if="row.createUserId == store.state.user.id"
            >
              <el-button slot="reference" type="text">
                <span style="color: red">删除</span>
              </el-button>
            </el-popconfirm>
          </div>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import monitor from 'api/sat-basic/monitor'
import { visibleRanges } from './config'
import store from 'store/store'

export default {
  props: {
    isReportOverview: {
      type: Boolean,
      default: false,
    },
    paramIdMapping: {
      type: Object,
      default: () => ({}),
    },
    userList: {
      type: Array,
      default: () => [],
    },
    professionalGroup: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      visibleRanges,
      tableData: [],
      store,
    }
  },
  methods: {
    /* 删除报表 */
    async removeParamReport(row) {
      const res = await monitor.removeParamReport({ reportId: row.id })
      if (res.data.status) {
        this.$message.success('删除成功!')
        this.getReportList()
      }
    },
    async getReportList() {
      const res = await monitor.getReportList(this.satellite.id)
      if (res.data.status) {
        this.tableData = res.data.info
      }
    },
    getName(id) {
      return this.paramIdMapping[id] || '-'
    },
    getTotalTime(reportCondition) {
      // 转换JSON为对象
      const params = JSON.parse(reportCondition)
      const endTime = params.endTime.split(' ')[0]
      const startTime = params.startTime.split(' ')[0]
      return `${startTime} ~ ${endTime}`
    },
    getCycleType(roleGroup) {
      return this.professionalGroup.find((e) => e.value == roleGroup)?.label
    },
    showTableInfo(row) {
      this.$EventBus.$emit('showTableInfo', row)
      this.$emit('close')
    },
    showEdit(row) {
      this.$EventBus.$emit('showEdit', row)
    },
  },
  mounted() {
    this.getReportList()
    this.$EventBus.$on('renovate', (query) => {
      this.getReportList()
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('renovate')
  },
  computed: {
    ...mapState({
      satellite: (state) => state.paramQuery.satellite,
    }),
  },
  watch: {
    isReportOverview() {
      if (this.isReportOverview) {
        this.getReportList()
      }
    },
  },
}
</script>

<style></style>
