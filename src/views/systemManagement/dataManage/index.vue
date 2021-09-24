<template>
  <div class="data-manage-main">
    <page-header>
      <el-card :body-style="{padding:'0px'}" shadow="never">
        <div class="data-chose-container">
          <div class="left-label">
            <p>查询条件:</p>
          </div>
          <div class="data-form">
            <el-form :inline="true" :model="query" ref="queryForm" class="data-form-inline">
              <el-form-item label="查询时间">
                <el-date-picker
                  v-model="query.timeRange"
                  :picker-options="pickerOptions"
                  align="right"
                  end-placeholder="结束日期"
                  range-separator="至"
                  size="small"
                  start-placeholder="开始日期"
                  type="daterange"
                  format="yyyy 年 MM 月 dd 日 HH 时 mm 分 ss 秒"
                  value-format="yyyy-MM-dd HH:mm:ss"
                  unlink-panels>
                </el-date-picker>
              </el-form-item>
              <el-form-item label="数据类型">
                <el-select v-model="query.taskType" clearable placeholder="数据类型" size="small">
                  <el-option v-for="item in typeOpt" :key="item.value" :value="item.value" :label="item.label"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="onSubmit" :loading="loading" size="small">查询</el-button>
                <el-button size="small" @click="resetForm">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </div>
      </el-card>
    </page-header>
    <div class="data-manage-container">
      <div class="data-manage-button">
        <common-header :checkNum="selectLength" :is-show-button="false" :loading="loading" @sonEvent="sonEvent">
          <template #button>
            <el-button :loading="loading" @click="messageInfo" icon="el-icon-plus" type="primary">入库</el-button>
            <el-button @click="messageInfo" icon="el-icon-circle-check">处理</el-button>
            <el-button @click="messageInfo" icon="el-icon-delete">删除</el-button>
          </template>
        </common-header>
      </div>
      <data-table ref="dataTable" :selectLength.sync="selectLength" :total="total" :table='tableData' @sonEvent="sonEvent"></data-table>
    </div>
    <data-dialog :form="form" :visible.sync="visible"/>
  </div>
</template>

<script>
import pageHeader from 'components/pageHeader'
import CommonHeader from 'components/CommonHeader'
import dataTable from './components/dataTable'
import dataDialog from './components/dataDialog'
import { mapGetters } from 'vuex'
import TaskPlanModel from 'api/sat-task/TaskPlanModel'
import { pickerOptions, typeOpt, eventList } from './config'

export default {
  name: 'dataManager',
  components: {
    pageHeader,
    CommonHeader,
    dataTable,
    dataDialog
  },
  computed: {
    ...mapGetters(['satellite'])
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
      selectLength: 0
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
      const { data: { info: { records = [], total = 0 } } } = res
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
    margin-top: 10px;
    padding: 0 20px;
    height: calc(100vh - 103px);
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
