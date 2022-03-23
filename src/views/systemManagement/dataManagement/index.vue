<template>
  <div class="data-manage-main">
    <page-header @onPageHeaderHeightChange="onPageHeaderHeightChange">
      <template #extend>
        <el-card :body-style="{padding:'0px'}" shadow="never">
          <div class="data-chose-container">
            <div class="left-label">
              <p>查询条件:</p>
            </div>
            <div class="data-form">
              <el-form ref="queryForm" :inline="true" :model="query" class="data-form-inline">
                <el-form-item label="查询时间">
                  <el-date-picker
                    v-model="query.timeRange"
                    :picker-options="pickerOptions"
                    align="right"
                    end-placeholder="结束日期"
                    format="yyyy 年 MM 月 dd 日 HH 时 mm 分 ss 秒"
                    range-separator="至"
                    size="small"
                    start-placeholder="开始日期"
                    type="daterange"
                    unlink-panels
                    value-format="yyyy-MM-dd HH:mm:ss">
                  </el-date-picker>
                </el-form-item>
                <el-form-item label="数据类型">
                  <el-select v-model="query.taskType" clearable placeholder="数据类型" size="small">
                    <el-option v-for="item in typeOpt" :key="item.value" :label="item.label"
                               :value="item.value"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item>
                  <el-button :loading="loading" size="small" type="primary" @click="onSubmit">查询</el-button>
                  <el-button size="small" @click="resetForm">重置</el-button>
                </el-form-item>
              </el-form>
            </div>
          </div>
        </el-card>
      </template>
    </page-header>
    <div class="data-manage-container" :style="checkStyle">
      <div class="data-manage-button">
        <common-header :checkNum="selectLength" :is-show-button="false" :loading="loading" @sonEvent="sonEvent">
          <template #button>
            <el-button :loading="loading" icon="el-icon-plus" type="primary" @click="messageInfo">入库</el-button>
            <el-button icon="el-icon-circle-check" @click="messageInfo">处理</el-button>
            <el-button icon="el-icon-delete" @click="messageInfo">删除</el-button>
          </template>
        </common-header>
      </div>
      <data-table ref="dataTable" :default-page-height="defaultPageHeight" :selectLength.sync="selectLength"
                  :table='tableData' :total="total"
                  @sonEvent="sonEvent"></data-table>
    </div>
    <data-dialog :form="form" :visible.sync="visible"/>
  </div>
</template>

<script>
import PageHeader from 'components/ConstellationPageHeader'
import CommonHeader from 'components/CommonHeader'
import dataTable from './components/DataTable'
import dataDialog from './components/DataDialog'
import { mapGetters } from 'vuex'
import TaskPlanModel from 'api/sat-task/TaskPlanModel'
import { eventList, pickerOptions, typeOpt } from './config'

export default {
  name: 'dataManager',
  components: {
    PageHeader,
    CommonHeader,
    dataTable,
    dataDialog
  },
  computed: {
    ...mapGetters(['satellite']),
    checkStyle () {
      return {
        '--page-header-height': this.pageHeight + 'px'
      }
    }
  },
  data () {
    return {
      pickerOptions,
      checkNum: 0,
      // 查询参数
      query: {},
      loading: false,
      // 事件汇总
      eventList,
      page: {
        size: 20,
        total: 0,
        current: 1
      },
      typeOpt,
      tableData: [],
      total: 0,
      form: {},
      visible: false,
      // 选中table长度
      selectLength: 0,
      pageHeight: 98,
      defaultPageHeight: 280
    }
  },
  methods: {
    // 获取数据
    async getData () {
      this.loading = true
      const res = await TaskPlanModel.getPlansByConditionPaging(this.satellite.id, this.query.taskType
        , this.query.timeRange ? this.query.timeRange[0] : null
        , this.query.timeRange ? this.query.timeRange[1] : null
        , null, null, this.page)
      const {
        data: {
          info: {
            records = [],
            total = 0
          }
        }
      } = res
      this.tableData = records
      this.total = total
      this.loading = false
    },
    onSubmit () {
      this.getData()
      console.log('提交请求')
    },
    // 子组件事件管理
    sonEvent (event, params) {
      // 触发对应事件
      try {
        this[this.eventList[event]](params)
      } catch (err) {
        console.error('该事件不存在或执行出错')
      }
    },
    cancelCurrentFun () {
      this.$refs.dataTable.setCurrent()
    },
    // 分页
    handleCurrent (e) {
      this.page.current = e
      this.getData()
    },
    // 查看单条数据
    viewFun (row) {
      this.form = row
      this.visible = true
    },
    // 重置表单
    resetForm () {
      this.query = {}
      this.page.current = 1
      this.getData()
    },
    messageInfo () {
      this.$message.info('后续开发中')
    },
    // 获取pager-header的高度
    onPageHeaderHeightChange (height) {
      this.defaultPageHeight = height + 280
      if (height === 0) {
        this.pageHeight = 98
      } else {
        this.pageHeight = 98 + height
      }
    }
  }
}
</script>

<style lang="scss">
.data-manage-main {
  //background-color: #FFFFFF;
  height: 100%;
  width: 100%;

  .data-manage-button {
    margin-top: 5px;
  }

  .data-manage-container {
    margin-top: 5px;
    padding: 0 20px;
    height: calc(100vh - var(--page-header-height));
    background-color: #ffffff;
  }
}

.data-chose-container {
  display: flex;

  .data-form {
    display: flex;
    align-items: center;

    .el-form-item {
      margin: 10px 5px !important;
    }
  }

  .left-label {
    background-color: #f8f8f8;
    width: 5vw;
    min-width: 60px;

    p {
      color: #515a6e;
      margin-left: 10%;
      margin-top: 8%;
      vertical-align: middle;
      font-size: 13px;
      font-weight: 600;
    }
  }
}
</style>
