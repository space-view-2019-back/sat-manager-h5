<template>
  <div class="header">
    <ConstellationHeader></ConstellationHeader>
    <div class="queryCondition">
      <div class="left">
        <p class="titele">
          查询条件:
        </p>
      </div>
      <div class="right">
        <p class="parameter">查询参数:</p>
        <el-button size="small"
                   @click="dialogVisible =true">默认按钮
        </el-button>
        <p class="parameter">查询时间：</p>
        <div class="select">
          <el-select v-model="timeType"
                     placeholder="请选择">
            <el-option v-for="item in options"
                       :key="item.value"
                       :label="item.label"
                       :value="item.value">
            </el-option>
          </el-select>
        </div>
        <el-date-picker v-model="searchTimeRange"
                        type="datetimerange"
                        :picker-options="timePickerOptions"
                        range-separator="至"
                        start-placeholder="开始时间"
                        end-placeholder="结束时间"
                        class="param-chart__time-condition"
                        value-format="yyyy-MM-dd HH:mm:ss">
        </el-date-picker>
        <p class="parameter">遥测类型：</p>
        <el-select v-model="paramType"
                   placeholder="请选择">
          <el-option v-for="item in options2"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value">
          </el-option>
        </el-select>
        <p class="parameter">查询选项</p>

        <el-radio v-model="radio"
                  label="1">源码值
        </el-radio>
        <el-radio v-model="radio"
                  label="2">关联指令信息
        </el-radio>
        <el-button size="small"
                   type="primary"
                   @click="parameterList">参数查询
        </el-button>
        <el-button size="small"
                   type="primary"
                   @click="curveQuery">曲线查询
        </el-button>
        <el-button size="small"
                   @click="reset">重置
        </el-button>
        <!-- 选择参数弹窗 -->
        <HistoryQueryDiglog class="location"
                            :dialogVisible.sync="dialogVisible"></HistoryQueryDiglog>
      </div>
    </div>
    <div class="bottom">
      <el-card class="box-card">

        <div class="operation">

          <div class="cotainer"
               v-show="bomListShow ===1">
            <div>
              <el-button size="medium">批量操作</el-button>
              <el-button size="medium">数据导出</el-button>
              <el-button type="primary"
                         icon="el-icon-plus"
                         size="medium">生成图表
              </el-button>
              <el-button size="medium">...</el-button>
            </div>
            <!-- 列表 -->
            <div class="tableList"
                 v-if="tableShow">
              <div class="title">
                <div class="cotainer">
                  <i class="el-icon-warning-outline"></i>
                  <span class="left">已选择</span>
                  <span class="number">{{ choseNumber }}</span>
                  <span>项</span>
                  <el-button type="text"
                             class="left"
                             @click="choseAllList()">全选
                  </el-button>
                  <el-button type="text"
                             @click="clearChoseList()">清空
                  </el-button>
                </div>
              </div>
              <div class="list">
                <el-table :data="tableData"
                          style="width: 100%"
                          :default-sort="{prop: 'date', order: 'descending'}"
                          height="50vh">
                  <el-table-column prop="date"
                                   label="日期"
                                   sortable
                                   width="180">
                  </el-table-column>
                  <el-table-column prop="name"
                                   label="姓名"
                                   width="180">
                  </el-table-column>
                  <el-table-column prop="address"
                                   label="地址"
                                   :formatter="formatter">
                  </el-table-column>
                  <el-table-column prop="address"
                                   label="地址"
                                   :formatter="formatter">
                  </el-table-column>
                </el-table>
              </div>
            </div>

          </div>
          <div class="cotainer"
               v-show="bomListShow ===2">
            <div class="myChart"
                 style="width:100%;height:100%;min-height:50vh"
                 ref="myChart"></div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>
<script>
import ConstellationHeader from 'components/ConstellationHeader'
import HistoryQueryDiglog from './historyQueryDiglog' // 选择参数弹窗
import * as echarts from 'echarts'
import ParamDataModel from 'api/ParamDataModel'

export default {
  components: {
    ConstellationHeader,
    HistoryQueryDiglog
  },
  data () {
    return {
      options: [{
        value: '1',
        label: '星上时间'
      }, {
        value: '2',
        label: '插入时间'
      }],
      options2: [{
        value: '1',
        label: '全部类型'
      }, {
        value: '2',
        label: '实时遥测参数'
      }, {
        value: '3',
        label: '延时遥测参数'
      }],
      paramType: '', // 参数类型
      timeType: '', // 查询时间类型
      searchTimeRange: '', // 查询时间范围
      timePickerOptions: {
        shortcuts: [
          this.$fun.generateShortcut('近3时', 'hour', 3),
          this.$fun.generateShortcut('近6时', 'hour', 6),
          this.$fun.generateShortcut('近12时', 'hour', 12),
          this.$fun.generateShortcut('近1天', 'day', 1),
          this.$fun.generateShortcut('近2天', 'day', 2),
          this.$fun.generateShortcut('近3天', 'day', 3),
          this.$fun.generateShortcut('近1周', 'day', 7),
          this.$fun.generateShortcut('近1月', 'month', 1)
        ]
      },
      radio: '0', // 查询选项选择
      dialogVisible: false,
      tableData: [
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        },
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        },
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        },
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        },
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        },
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        },
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        },
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        },
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        },
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        },
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        },
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        },
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        },
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        },
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄'
        }
      ],
      bomListShow: 1,
      tableShow: true,
      choseNumber: 2,
      paramIds: [1352055720840925184, 1352055707314294784], // 参数id数组
      isShowInstructionInfo: false
    }
  },
  methods: {
    formatter (row) {
      return row.address
    },
    // 曲线查询图表
    setChart () {
      // eslint-disable-next-line camelcase
      let bar_dv = this.$refs.myChart

      // eslint-disable-next-line camelcase
      if (bar_dv) {
        let myChart = echarts.init(bar_dv)
        myChart.setOption({
          title: {
            text: 'Step Line'
          },
          tooltip: {
            trigger: 'axis'
          },
          legend: {
            data: ['Step Start', 'Step Middle', 'Step End']
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
          },
          toolbox: {
            feature: {
              saveAsImage: {}
            }
          },
          xAxis: {
            type: 'category',
            data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
          },
          yAxis: {
            type: 'value'
          },
          series: [
            {
              name: 'Step Start',
              type: 'line',
              step: 'start',
              data: [120, 132, 101, 134, 90, 230, 210]
            },
            {
              name: 'Step Middle',
              type: 'line',
              step: 'middle',
              data: [220, 282, 201, 234, 290, 430, 410]
            },
            {
              name: 'Step End',
              type: 'line',
              step: 'end',
              data: [450, 432, 401, 454, 590, 530, 510]
            }
          ]
        })
      }
    },
    // 顶部参数查询按钮
    parameterList () {
      this.bomListShow = 1
      this.historyQueryData()
    },
    // echart图表
    curveQuery () {
      this.bomListShow = 2
      this.$nextTick(() => {
        this.setChart()
      })
    },
    // 重置
    reset () {
      this.bomListShow = 1
      this.tableShow = false
    },
    // 清空已选择
    clearChoseList () {
      this.choseNumber = 0
    },
    // 全选
    choseAllList () {
      this.choseNumber = this.tableData.length
    },
    /*
    *   参数查询
    * */
    async historyQueryData () {
      let res = await ParamDataModel.paramData(this.paramIds, this.paramType, this.value, this.searchTimeRange, this.isShowInstructionInfo)
      console.log(res.data.info)
    }
  },
  created () {

  }
}
</script>
<style lang="less" scoped>
.header {
  font-size: 12px;

  .queryCondition {
    width: 100%;
    min-height: 110px;
    border: 1px solid #eaeaea;
    border-top: none;
    display: flex;

    .left {
      width: 100px;
      background-color: #f0f3f6;
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      min-height: 110px;

      .titele {
        width: 80%;
        font-weight: 600;
      }
    }

    .right {
      flex: 1;
      display: flex;
      align-items: center;
      height: 110px;
      font-size: 14px;

      .parameter {
        margin-right: 8px;
        margin-left: 10px;
      }

      /deep/ .el-radio {
        margin-right: 20px;
      }

      .select {
        margin-right: 8px;
      }

      /deep/ .el-input__inner {
        width: 140px;
      }

      /deep/ .el-date-editor--datetimerange.el-input__inner {
        width: 360px !important;
      }
    }
  }

  .bottom {
    width: 100%;
    height: 100%;

    .box-card {
      width: 100%;
      min-height: 65vh;
      margin-top: 10px;
      position: relative;

      .operation {
        width: 100%;
        // display: flex;

        .tableList {
          width: 100%;

          .title {
            width: 100%;
            height: 40px;
            background: #ecf5ff;
            border-color: #b3d8ff;
            margin-top: 8px;
            display: flex;
            justify-content: flex-start;
            align-items: center;
            font-size: 14px;

            .cotainer {
              margin-left: 4%;
            }

            .left {
              margin-left: 15px;
            }

            .number {
              color: #409eff;
              margin: 0 5px;
            }
          }
        }
      }
    }
  }
}
</style>
