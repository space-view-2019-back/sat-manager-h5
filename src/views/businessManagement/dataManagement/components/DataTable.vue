<template>
  <div>
    <vxe-table
      ref="dataTable"
      :data="table.data"
      show-overflow="tooltip"
      :height="getTableHeight"
      :scroll-y="{gt: 20}"
      :row-config="{useKey:true,keyField:'id'}"
      :tree-config="{transform: true,reserve:true}"
      :row-class-name="getRowClass"
      v-loading="table.loading"
      element-loading-text="拼命加载中">
      <vxe-column title="序号" type="seq" width="90" tree-node/>
      <vxe-column title="数据类型" min-width="110">
        <template #default="{ row }">
          <el-tag>{{ dataTypeMap.get(row.type) }}</el-tag>
        </template>
      </vxe-column>
      <vxe-column title="数据名称" min-width="460">
        <template #default="{ row }">
          <span>
            <svg
              v-if="row.childrenData && row.childrenData.length>0"
              t="1652233603035" class="icon" viewBox="0 0 1024 1024" version="1.1"
              xmlns="http://www.w3.org/2000/svg" p-id="11340" width="200" height="200"><path
              d="M771.29 231.043L589.375 64.223h-461.35v776.689H771.29V231.043zM190.863 781.22V123.915h344.91v162.929h172.678V781.22H190.863z"
              fill="#2c2c2c" p-id="11341"></path><path
              d="M833.336 287.209v612.657H253.275v59.692h642.899V287.209zM256.233 371.533h386.849v58.2H256.233z"
              fill="#2c2c2c" p-id="11342"></path><path
              d="M256.233 510.344h386.849v58.2H256.233zM256.233 649.155h386.849v58.2H256.233z" fill="#2c2c2c"
              p-id="11343"></path></svg>
            <svg
              v-else
              t="1652233731385" class="icon" viewBox="0 0 1024 1024" version="1.1"
              xmlns="http://www.w3.org/2000/svg" p-id="12907" width="200" height="200"><path
              d="M842.666667 285.866667l-187.733334-187.733334c-14.933333-14.933333-32-21.333333-53.333333-21.333333H234.666667C194.133333 74.666667 160 108.8 160 149.333333v725.333334c0 40.533333 34.133333 74.666667 74.666667 74.666666h554.666666c40.533333 0 74.666667-34.133333 74.666667-74.666666V337.066667c0-19.2-8.533333-38.4-21.333333-51.2z m-44.8 44.8c-2.133333 2.133333-4.266667 0-8.533334 0h-170.666666c-6.4 0-10.666667-4.266667-10.666667-10.666667V149.333333c0-2.133333 0-6.4-2.133333-8.533333 0 0 2.133333 0 2.133333 2.133333l189.866667 187.733334z m-8.533334 554.666666H234.666667c-6.4 0-10.666667-4.266667-10.666667-10.666666V149.333333c0-6.4 4.266667-10.666667 10.666667-10.666666h311.466666c-2.133333 4.266667-2.133333 6.4-2.133333 10.666666v170.666667c0 40.533333 34.133333 74.666667 74.666667 74.666667h170.666666c4.266667 0 6.4 0 10.666667-2.133334V874.666667c0 6.4-4.266667 10.666667-10.666667 10.666666z"
              p-id="12908" fill="#2c2c2c"></path><path
              d="M640 693.333333H341.333333c-17.066667 0-32 14.933333-32 32s14.933333 32 32 32h298.666667c17.066667 0 32-14.933333 32-32s-14.933333-32-32-32zM640 522.666667H341.333333c-17.066667 0-32 14.933333-32 32s14.933333 32 32 32h298.666667c17.066667 0 32-14.933333 32-32s-14.933333-32-32-32zM341.333333 416h85.333334c17.066667 0 32-14.933333 32-32s-14.933333-32-32-32h-85.333334c-17.066667 0-32 14.933333-32 32s14.933333 32 32 32z"
              p-id="12909" fill="#2c2c2c"></path></svg>
            {{ row.name }}
          </span>
        </template>
      </vxe-column>
      <vxe-column title="数据大小" min-width="125" align="center">
        <template #default="{ row }">
          {{ describeFileSize(row.size) }}
        </template>
      </vxe-column>
      <vxe-column title="处理状态" min-width="125" align="center">
        <template #default="{ row }">
          <span :style="{color:enums.handleStatusColorEnum[enums.handleStatusEnum.getFieldByValue(row.status)].value}">
            {{ `● ${enums.handleStatusEnum.getLabelByValue(row.status)}` }}
          </span>
        </template>
      </vxe-column>
      <vxe-column title="任务类型" min-width="125" align="center">
        <template #default="{ row }">
          {{ enums.taskTypeEnum.getLabelByValue(row.taskType) }}
        </template>
      </vxe-column>
      <vxe-column title="任务代号" min-width="165" align="center">
        <template #default="{ row }">
          <div v-if="!row.parentId && row.taskType===enums.taskTypeEnum.TELEMETRY_PLAN.value">
            <el-button type="text">{{ row.telemetryPlan ? row.telemetryPlan.code : '-' }}</el-button>
          </div>
          <div v-if="!row.parentId && row.taskType===enums.taskTypeEnum.DATA_TRANSMISSION_TASK.value">
            <el-button type="text">{{ row.dataTransmissionTask ? row.dataTransmissionTask.code : '-' }}</el-button>
          </div>
        </template>
      </vxe-column>
      <vxe-column title="入库时间" field="insertTime" min-width="165" align="center"/>
      <vxe-column title="更新时间" field="updateTime" min-width="165" align="center"/>
      <vxe-column title="操作" min-width="125" align="center">
        <template #default="{ row }">
          <el-button type="text" @click="openHandleDialog(row)" v-if="auth('edit', $route, satellite)">处理</el-button>
          <el-button type="text" @click="openDetailDialog(row)">详情</el-button>
        </template>
      </vxe-column>
    </vxe-table>

    <!-- Plan Pagination -->
    <div class="pagination-container">
      <el-pagination
        background
        layout="total,prev, pager, next,jumper"
        :page-size="table.page.size"
        :total="table.page.total"
        :current-page.sync="table.page.current"
        @current-change="getTableData()"/>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import enums from '../enums/enums'
import TaskDataModel from '@/api/sat-basic/TaskDataModel'
import { cloneDeep } from 'lodash'
import threadUtil from '@/utils/threadUtil'
import authMixin from '@/mixins/authMixin'

export default {
  mixins: [authMixin],
  props: {
    headerHeight: {
      type: Number,
      default: 0
    }
  },
  data () {
    return {
      enums: enums,
      table: {
        loading: false,
        data: [],
        page: {
          size: 50,
          total: 0,
          current: 0
        }
      },
      handleConfigs: [],
      destroyed: false
    }
  },
  async mounted () {
    await this.initData()
    await threadUtil.sleep(5000)
    await this.updateTableDataRegularly()
  },
  beforeDestroy () {
    this.destroyed = true
  },
  methods: {
    /**
     * 获取表格数据
     * @param current 需要跳转到的页
     * @param scrollToTop 更新数据时是否需要跳转到table顶部
     * @param needLoading 更新数据时是否需要loading效果
     */
    async getTableData (current = null, scrollToTop = true, needLoading = true) {
      if (current !== null) {
        this.table.page.current = current
      }
      this.table.loading = needLoading
      let condition = {
        taskDataType: Number(this.condition.dataType),
        taskDataStatus: Number(this.condition.status),
        timeRange: this.condition.timeRange,
        satelliteId: this.satellite.id,
        page: this.table.page
      }
      let promise = await TaskDataModel.listPaging(condition)
      if (promise.data.status) {
        const result = promise.data.info
        this.table.page.total = result.total
        this.table.data = result.records
        if (scrollToTop) {
          await threadUtil.sleep(100)
          this.$refs.dataTable.scrollTo(0, 0)
        }
      }
      this.table.loading = false
    },
    /**
     * 获取文件处理配置
     */
    async getHandleConfig () {
      let promise = await TaskDataModel.getHandleConfig(this.satellite.id)
      if (promise.data.status) {
        this.handleConfigs = JSON.parse(promise.data.info)
      } else {
        this.$toastUtil.showErrorMessage('任务数据处理配置信息获取失败！')
      }
    },
    /**
     * 打开数据处理详情Dialog
     */
    openDetailDialog (taskData) {
      this.$EventBus.$emit('openTaskDataDetailDialog', taskData)
    },
    /**
     * 打开数据处理配置页
     */
    openHandleDialog (row) {
      let handleConfigs = cloneDeep(this.handleConfigs.filter(config => config.handleType.toString() === row.type.toString()))

      if (!handleConfigs.length) {
        this.$toastUtil.showErrorMessage('该数据文件无对应处理方式！')
        return
      }

      /* 兼容后端有时候给的解析配置不对，少了selected:[]的情况 */
      let isValid = true
      handleConfigs.forEach(config => {
        if (!config.selected) {
          isValid = false
          config.selected = []
        }
        config.options && config.options.forEach(option => {
          if (!option.selected) {
            isValid = false
            option.selected = []
          }
        })
      })
      if (!isValid) {
        this.$toastUtil.showErrorMessage('数据解析配置存在问题！')
      }
      this.$EventBus.$emit('openHandleConfigDialog', row, handleConfigs)
    },
    initData () {
      this.getTableData(0)
      this.getHandleConfig()
    },
    /**
     * 获取行样式
     */
    getRowClass ({ row }) {
      let classNames = []
      if (row.parentId) {
        classNames.push('child-row')
      }
      return classNames.join(' ')
    },
    /**
     * 定时更新表格数据
     */
    async updateTableDataRegularly () {
      while (true) {
        await this.getTableData(null, false, false)
        await threadUtil.sleep(5000)
        if (this.destroyed) {
          break
        }
      }
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.commonState.satellite,
      condition: state => state.dataManagement.condition,
      dataTypeMap: state => state.dataManagement.dataTypeMap
    }),
    getTableHeight () {
      const elMainHeight = document.getElementsByClassName('app__main')[0].offsetHeight
      return elMainHeight - this.headerHeight - 50
    },
    describeFileSize () {
      return (byte) => {
        return this.$fun.convertFileSize(byte)
      }
    }
  },
  watch: {
    condition: {
      immediate: true,
      deep: true,
      handler (newVal, oldVal) {
        this.getTableData()
      }
    },
    'satellite.id': {
      handler () {
        this.initData()
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.vxe-table {
  svg {
    margin-right: 5px;
  }

  ::v-deep .child-row {
    background-color: antiquewhite;
  }
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 10px;
}
</style>
