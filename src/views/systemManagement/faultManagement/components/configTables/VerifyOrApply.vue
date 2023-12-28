<template>
  <div>
    <vxe-table
      ref="tableRef"
      :row-config="{ height: 84 }"
      :height="getHeight"
      :loading="loadings.tableLoading"
      @cell-click="cellClick"
      align="center"
    >
      <vxe-column type="seq" width="90" title="序号"></vxe-column>
      <vxe-column
        field="dataType"
        title="规则分类"
        :filters="[
          { label: '指令', value: 1 },
          { label: '故障', value: 2 },
          { label: '参数', value: 3 },
        ]"
        filter-multiple
      >
        <template #default="{ row }">
          <el-tag size="small">{{ getDataType(row.dataType) }}</el-tag>
        </template>
      </vxe-column>
      <vxe-column title="规则名称" width="180">
        <template #default="{ row }">
          {{ getRuleTitle(row.titleInfo) }}
        </template>
      </vxe-column>
      <vxe-column title="摘要" width="240">
        <template #default="{ row }">
          <div class="abstract">
            <div class="abstract-item">
              规则参数：{{ getTitleInfo(row.titleInfo, 'paramInfo') }}
            </div>
            <div class="abstract-item">
              参数代号：{{ getTitleInfo(row.titleInfo, 'unitInfo') }}
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column title="触发时机">
        <template #default="{ row }">
          {{ row.formulaResult ? '满足' : '不满足' }}
        </template>
      </vxe-column>
      <vxe-column
        title="发起人"
        :filters="[{ data: '' }]"
        :filter-method="filterCommitUser"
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
        <template #default="{ row }">
          {{ getUserNickname(row.commitUserId) }}
        </template>
      </vxe-column>
      <vxe-column
        field="applyStatus"
        title="校审状态"
        :filters="[
          { label: '待提交', value: -1 },
          { label: '校对中', value: 1 },
          { label: '校对失败', value: 2 },
          { label: '审核中', value: 3 },
          { label: '审核失败', value: 4 },
          { label: '审核通过', value: 5 },
        ]"
        filter-multiple
      >
        <template #default="{ row }">
          <el-tag size="small" :type="getStatusType(row.applyStatus)">
            {{ getApplyStatus(row.applyStatus) }}
          </el-tag>
        </template>
      </vxe-column>
      <vxe-column title="校对人" width="220">
        <template #default="{ row }">
          <div class="flex-tag">
            <el-popover
              v-for="item in row.verifyList"
              :key="item.userId"
              placement="bottom"
              width="208"
              trigger="hover"
              popper-class="def-el-popover"
            >
              <template #reference>
                <el-tag class="mx-1" :type="getApplyStatus(item.status)">
                  {{ userIdNicknameMaps[item.userId] }}
                </el-tag>
              </template>
              <div>
                <div class="mb-1">校对时间：{{ item.applyTime }}</div>
                <div>校对描述：{{ item.desc }}</div>
              </div>
            </el-popover>
          </div>
        </template>
      </vxe-column>
      <vxe-column title="审批人" width="220">
        <template #default="{ row }">
          <div class="flex-tag">
            <el-popover
              v-for="item in row.applyList"
              :key="item.userId"
              placement="bottom"
              width="208"
              trigger="hover"
              popper-class="def-el-popover"
            >
              <template #reference>
                <el-tag class="mx-1" :type="getApplyStatus(item.status)">
                  {{ userIdNicknameMaps[item.userId] }}
                </el-tag>
              </template>
              <div>
                <div class="mb-1">校对时间：{{ item.applyTime }}</div>
                <div>校对描述：{{ item.desc }}</div>
              </div>
            </el-popover>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="createTime" title="发起时间" width="160" sortable></vxe-column>
      <vxe-column field="updateTime" title="更新时间" width="160" sortable></vxe-column>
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
import WatchRule from 'api/sat-basic/WatchRuleModel'
import store from 'store/store'
import { nextTick } from 'vue'

export default {
  props: {
    flexHeight: {
      type: Number,
      default: 0,
    },
    activeValue: Number,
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
      // tableData: [],
      timer1: null,
    }
  },
  computed: {
    ...mapState({
      filterText: (state) => state.faultManagement.filterText,
      packageIdNameMaps: (state) => state.faultManagement.packageIdNameMaps,
      userIdNicknameMaps: (state) => state.faultManagement.userIdNicknameMaps,
    }),
    getHeight() {
      return document.body.offsetHeight - 208 - this.flexHeight
    },
  },

  mounted() {
    this.queryRuleList()
    this.$EventBus.$on('updateRuleList', this.queryRuleList)
  },
  beforeDestroy() {
    this.$EventBus.$off('updateRuleList')
  },
  watch: {
    filterText(value) {
      this.timer1 && clearTimeout(this.timer1)
      this.timer1 = setTimeout(() => {
        this.filterTable(value)
      }, 300)
    },
    activeValue() {
      store.commit('faultManagement/SET_FILTER_TEXT', '')
      this.timer2 && clearTimeout(this.timer2)
      this.timer2 = setTimeout(async () => {
        this.tablePage.current = 1
        this.tablePage.size = 10
        await this.queryRuleList()
      }, 300)
    },
  },
  methods: {
    async queryRuleList() {
      this.tableData = []
      this.loadings.tableLoading = true
      const promise = await WatchRule.getApplyCenter(
        this.activeValue,
        this.tablePage.size,
        this.tablePage.current
      )
      if (promise.data.status) {
        const { total, records } = promise.data.info
        this.tableData = this.processTableData(records)
        this.filterTable(this.filterText)
        this.tablePage.total = total
      }
      this.loadings.tableLoading = false
    },
    /**
     * 预处理表格数据
     */
    processTableData(records) {
      records.forEach((e) => {
        e.queryType = this.activeValue
      })
      return records
    },
    /**
     * 表格筛选（前端）
     */
    filterTable(filterText) {
      let tableData = []
      if (filterText === '') {
        tableData = this.tableData
      } else {
        try {
          tableData = this.tableData.filter((e) => {
            const { ruleTitle, paramInfo, unitInfo } = JSON.parse(e.titleInfo)
            const ruleTitleUpperCase = ruleTitle?.toUpperCase()
            const paramInfoUpperCase = paramInfo?.toUpperCase()
            const unitInfoUpperCase = unitInfo?.toUpperCase()
            const filterTextUpperCase = filterText.toUpperCase()
            return (
              ruleTitleUpperCase?.includes(filterTextUpperCase) ||
              paramInfoUpperCase?.includes(filterTextUpperCase) ||
              unitInfoUpperCase?.includes(filterTextUpperCase)
            )
          })
        } catch (error) {
          console.log(error)
        }
      }
      nextTick(() => {
        this.$refs.tableRef.reloadData(tableData)
      })
    },
    async handlePageChange({ currentPage, pageSize }) {
      this.loadings.pageLoading = true
      this.tablePage.current = currentPage
      this.tablePage.size = pageSize
      await this.queryRuleList()
      this.loadings.pageLoading = false
    },
    delRow(row) {
      console.log(row)
    },
    getStatusType(applyStatus) {
      switch (applyStatus) {
        case -1:
          return 'info'
        case 1:
          return ''
        case 2:
          return 'danger'
        case 3:
          return ''
        case 4:
          return 'danger'
        case 5:
          return 'success'
      }
    },
    getApplyStatus(applyStatus) {
      switch (applyStatus) {
        case -1:
          return '待提交'
        case 1:
          return '校对中'
        case 2:
          return '校对失败'
        case 3:
          return '审核中'
        case 4:
          return '审核失败'
        case 5:
          return '审核通过'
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
    getDataType(dataType) {
      switch (dataType) {
        case 1:
          return '指令'
        case 2:
          return '故障'
        case 3:
          return '参数'
      }
    },
    getRuleTitle(titleInfo) {
      if (titleInfo) {
        const { ruleTitle } = JSON.parse(titleInfo)
        return ruleTitle
      }
    },
    changeStatus(row) {
      console.log(row)
    },
    getUserNickname(userId) {
      if (this.userIdNicknameMaps) {
        return this.userIdNicknameMaps[userId]
      }
    },
    filterAssociativeIns({ option, row }) {
      return String(row.associativeIns)
        .toLowerCase()
        .includes(String(option.data).toLowerCase())
    },
    getTitleInfo(titleInfo, key) {
      try {
        if (titleInfo) {
          const obj = JSON.parse(titleInfo)
          return obj[key]
        }
      } catch (error) {
        console.log(error)
      }
    },
    filterCommitUser({ option, row }) {
      const nickname = this.getUserNickname(row.commitUserId)
      return nickname.includes(option.data)
    },
    cellClick(params) {
      this.loadings.tableLoading = true
      const { row } = params
      clearTimeout(this.timer)
      this.timer = setTimeout(async () => {
        try {
          await this.editFlow(row)
        } catch (error) {
          console.log(error)
        } finally {
          this.loadings.tableLoading = false
        }
      }, 200)
    },
    async editFlow(row) {
      this.loadings.tableLoading = true
      try {
        let detailInfoList = JSON.parse(row.detailInfo)
        const watchMap = {}
        detailInfoList.forEach((item) => {
          watchMap[item.type] = item
        })
        let promiseList = []
        detailInfoList.forEach((item) => {
          if (item.failHandleConfig) {
            item.failHandleConfig = JSON.parse(item.failHandleConfig)
          }
          if (item.successHandleConfig) {
            item.successHandleConfig = JSON.parse(item.successHandleConfig)
          }
          if (item.formula) {
            promiseList.push(
              WatchRule.analysisExp({
                exp: item.formula,
                satelliteId: item.satelliteId,
              })
            )
          }
        })
        const promise = await Promise.all(promiseList)
        let isAllValid = promise.every((e, index) => {
          Object.values(watchMap)[index]['formulaInfo'] = e.data?.info
          return e.data.status
        })
        /* 只有所有的公式转JSON成功之后，才进行后续操作 */
        if (!isAllValid) {
          this.$toastUtil.showErrorMessage('存在转换失败的公式，请重试！')
          return
        }
        const flag = detailInfoList.every((item) => {
          if (item.formulaResult) {
            item.handleConfig = item.successHandleConfig
          } else {
            item.handleConfig = item.failHandleConfig
          }
          if (!item.handleConfig) {
            this.$message.error('规则配置参数不存在！')
            return false
          }
          return true
        })
        if (!flag) return

        detailInfoList[0].verifyList = detailInfoList[0].verifyList.map((e) => e.userId)
        detailInfoList[0].applyList = detailInfoList[0].applyList.map((e) => e.userId)

        // 校审日志
        detailInfoList[0].showLogList = true

        detailInfoList[0].queryType = row.queryType
        detailInfoList[0].versionId = row.versionId
        detailInfoList[0].applyStatus = row.applyStatus
        store.commit('faultManagement/SET_READONLY', true)
        store.commit('faultManagement/SET_READONLY', true)
        store.dispatch('faultManagement/initData')
        store.commit('faultManagement/SET_FLOW_MAIN_DATA', watchMap)
        this.$EventBus.$emit('showApplication', true)
      } catch (error) {
        console.error(error)
      } finally {
        this.loadings.tableLoading = false
      }
    },
  },
}
</script>

<style lang="scss" scoped>
::v-deep .vxe-table {
  .vxe-body--row {
    cursor: pointer;
  }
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
  .abstract {
    max-height: 84px;
    overflow-y: auto !important;
    .abstract-item {
      text-align: left;
      word-wrap: break-word !important;
    }
  }
}
</style>
