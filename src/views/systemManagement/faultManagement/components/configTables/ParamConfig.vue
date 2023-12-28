<template>
  <div>
    <vxe-table
      ref="tableRef"
      :height="getHeight"
      :loading="loadings.tableLoading"
      align="center"
      :row-class-name="getRowClassName"
    >
      <vxe-column type="seq" width="90" title="序号"></vxe-column>
      <vxe-column field="name" title="规则名称" width="160">
        <template #default="{ row }">
          {{ getName(row) }}
        </template>
      </vxe-column>
      <vxe-column field="description" title="规则描述" width="160">
        <template #default="{ row }">
          {{ getDesc(row) }}
        </template>
      </vxe-column>
      <vxe-column title="规则参数">
        <template #default="{ row }">
          {{ getParam(row) }}
        </template>
      </vxe-column>
      <vxe-column title="触发时机">
        <template #default="{ row }">
          {{ row.formulaResult ? '满足' : '不满足' }}
        </template>
      </vxe-column>
      <vxe-column field="unitId" title="关联部件">
        <template #default="{ row }">
          {{ getUnitId(row.unitId) }}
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
        :filter-method="filterApplyStatus"
        filter-multiple
      >
        <template #default="{ row }">
          <el-tag size="small" :type="getStatusType(row)">
            {{ getApplyStatus(row) }}
          </el-tag>
        </template>
      </vxe-column>
      <vxe-column title="校对人" width="220">
        <template #default="{ row }">
          <div class="flex-tag">
            <el-popover
              v-for="item in getVerifyList(row)"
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
              v-for="item in getApplyList(row)"
              :key="item.userId"
              placement="bottom"
              width="208"
              trigger="hover"
              popper-class="def-el-popover"
            >
              <template #reference>
                <el-tag class="mx-1" :type="getApplyStatus(item.status)">
                  {{ userIdNicknameMaps && userIdNicknameMaps[item.userId] }}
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
      <vxe-column field="updateTime" title="更新时间" sortable width="150"></vxe-column>
      <vxe-column title="操作" width="150">
        <template #default="{ row }">
          <el-button type="text" @click="editFlow(row)" :loading="row.loading">
            编辑
          </el-button>
          <el-popconfirm title="是否确认删除？" @confirm="deleteConfig(row)">
            <el-button
              slot="reference"
              type="text"
              class="del-btn"
              :disabled="getDisabled(row)"
            >
              删除
            </el-button>
          </el-popconfirm>
          <el-popconfirm
            :title="`确认${row.disable ? '禁用' : '启用'}吗？`"
            @confirm="changeStatus(row)"
          >
            <el-button
              class="confirm-button"
              slot="reference"
              type="text"
              :disabled="getDisabled(row)"
            >
              {{ row.disable ? '启用' : '禁用' }}
            </el-button>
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
import WatchRule from 'api/sat-basic/WatchRuleModel'
import { mapState } from 'vuex'
import { nextTick } from 'vue'
import { cloneDeep } from 'lodash'
import store from 'store/store'

export default {
  props: {
    flexHeight: {
      type: Number,
      default: 0,
    },
    unitIdOptions: {
      type: Array,
      default: () => [],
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
      // tableData: [],
      timer: null,
    }
  },
  computed: {
    ...mapState({
      filterText: (state) => state.faultManagement.filterText,
      satellite: (state) => state.commonState.satellite,
      userIdNicknameMaps: (state) => state.faultManagement.userIdNicknameMaps,
      packageIdNameMaps: (state) => state.faultManagement.packageIdNameMaps,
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
    filterText() {
      this.timer && clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        // this.filterTable(value)
        this.tablePage.current = 1
        this.queryRuleList()
      }, 300)
    },
    satellite() {
      this.tablePage = this.$options.data().tablePage
      this.queryRuleList()
    },
  },
  methods: {
    /**
     * 获取判读配置列表
     */
    async queryRuleList() {
      if (!this.satellite?.id) {
        return
      }
      const type = 10
      this.loadings.tableLoading = true
      const promise = await WatchRule.queryRuleList({
        type,
        queryInfo: this.filterText,
        satelliteId: this.satellite.id,
        size: this.tablePage.size,
        current: this.tablePage.current,
      })
      if (promise.data.status) {
        this.tableData = promise.data.info.records
        // this.filterTable(this.filterText)
        this.tablePage.total = promise.data.info.total
        nextTick(() => {
          this.$refs.tableRef.reloadData(this.tableData)
        })
      }
      this.loadings.tableLoading = false
    },
    /**
     * 表格筛选（前端）
     */
    filterTable(filterText) {
      // let tableData = []
      // if (filterText === '') {
      //   tableData = this.tableData
      // } else {
      //   tableData = this.tableData.filter((e) => {
      //     const { ruleTitle, typeId } = e.watchMap['101']
      //     const filterTextUpperCase = filterText.toUpperCase()
      //     const typeNameUpperCase = this.packageIdNameMaps[typeId]
      //     if (ruleTitle.toUpperCase().includes(filterTextUpperCase)) {
      //       return true
      //     } else {
      //       return typeNameUpperCase.includes(filterTextUpperCase)
      //     }
      //   })
      // }
      // nextTick(() => {
      //   this.$refs.tableRef.reloadData(tableData)
      // })
    },
    async handlePageChange({ currentPage, pageSize }) {
      this.loadings.pageLoading = true
      this.tablePage.current = currentPage
      this.tablePage.size = pageSize
      await this.queryRuleList()
      this.loadings.pageLoading = false
    },
    /**
     * 校对中喝审批中禁止状态修改
     */
    getDisabled(row) {
      const applyStatus = row.applyCache.applyStatus
      if (applyStatus === 1 || applyStatus === 3) {
        return true
      }
    },
    /**
     * 删除配置
     */
    async deleteConfig(row) {
      const applyStatus = row.applyCache.applyStatus
      if (applyStatus === 1 || applyStatus === 3) {
        return
      }
      let promise = await WatchRule.removeRuleByIds(row.dataId)
      if (promise.data.status) {
        this.$message.success('删除成功')
        await this.queryRuleList()
      }
    },
    /**
     * 修改状态
     */
    async changeStatus(row) {
      const applyStatus = row.applyCache.applyStatus
      if (applyStatus === 1 || applyStatus === 3) {
        return
      }
      const versionId = Object.values(row.watchMap)[0].versionId
      const disable = row.disable

      let promise = await WatchRule.changeStatus(versionId, disable)
      if (promise.data.status) {
        const msg = row.disable ? '启用' : '禁用'
        this.$message.success(msg)
        await this.queryRuleList()
      }
    },
    getUserNickname(userId) {
      return userId === '1001' ? '王华' : '王晓明'
    },
    getName(row) {
      return Object.values(row.watchMap)[0].ruleTitle
    },
    getDesc(row) {
      return Object.values(row.watchMap)[0].ruleDesc
    },
    getParam(row) {
      const typeId = Object.values(row.watchMap)[0].typeId
      if (!typeId || !this.packageIdNameMaps) return ''
      return this.packageIdNameMaps[typeId]
    },
    getStatusType(row) {
      const applyStatus = row.applyCache.applyStatus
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
    getApplyStatus(row) {
      let applyStatus = ''
      if (typeof row === 'object') {
        applyStatus = row.applyCache.applyStatus
      } else {
        applyStatus = row
      }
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
    /**
     * 筛选校审状态
     */
    filterApplyStatus({ value, row }) {
      const applyStatus = row.applyCache.applyStatus
      return applyStatus === Number(value)
    },
    getVerifyList(row) {
      return row.applyCache.verifyList
    },
    getApplyList(row) {
      return row.applyCache.applyList
    },
    async editFlow(row) {
      console.log(row, 'row')
      this.$set(row, 'loading', true)
      let watchMap = cloneDeep(row.watchMap)
      let promiseList = []
      let preJudge = Object.values(watchMap)[0]
      Object.values(watchMap).forEach((item) => {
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
        this.$set(row, 'loading', false)
        return
      }
      if (preJudge.formulaResult) {
        preJudge.handleConfig = preJudge.successHandleConfig
      } else {
        preJudge.handleConfig = preJudge.failHandleConfig
      }
      if (!preJudge.handleConfig) {
        this.$message.error('规则配置参数不存在！')
        this.$set(row, 'loading', false)
        return
      }
      preJudge.verifyList = row.applyCache.verifyList.map((e) => e.userId)
      preJudge.applyList = row.applyCache.applyList.map((e) => e.userId)

      const applyStatus = row.applyCache.applyStatus
      if (applyStatus === 1 || applyStatus === 3) {
        store.commit('faultManagement/SET_READONLY', true)
      } else {
        store.commit('faultManagement/SET_READONLY', false)
      }

      store.dispatch('faultManagement/initData')
      store.commit('faultManagement/SET_FLOW_MAIN_DATA', watchMap)
      this.$EventBus.$emit('showApplication', true)
      this.$set(row, 'loading', false)
    },
    /**
     * 设置禁用行样式
     */
    getRowClassName({ row }) {
      if (row.disable) {
        return '--def-disabled'
      }
    },
    getUnitId(unitId) {
      let unitLabel = ''
      this.unitIdOptions.find((v) => {
        return v.children.find((e) => {
          if (e.id === unitId) {
            unitLabel = `${v.label}/${e.label}`
            return true
          }
        })
      }) || '-'
      return unitLabel
    },
  },
}
</script>

<style lang="scss" scoped>
::v-deep .vxe-table {
  .del-btn {
    margin: 0 8px;
  }
  .flex-tag {
    display: flex;
    flex-wrap: wrap;
    max-height: 56px;
    align-items: center;
    justify-content: center;
    overflow: auto;
    .el-tag {
      margin: 2px 2px 0px 2px;
    }
  }
  .--def-disabled {
    background-color: #fde2e2;
  }
}
</style>
