<template>
  <div>
    <div class="header">
      <PublicHeader></PublicHeader>
      <div class="realTimeTelemetry">
        <div class="left">
          <p>实时遥测速览</p>
        </div>
        <div class="right">
          <u-table :data="tableData"
                   beautifyTable
                   highlight-current-row
                   inverse-current-row
                   header-drag-style
                   :border="true">
            <u-table-column prop="name"
                            :borderLine="false"
                            label="名字">
            </u-table-column>
            <u-table-column prop="sex"
                            :borderLine="false"
                            label="性别">
            </u-table-column>
            <u-table-column prop="age"
                            :borderLine="false"
                            :resizable="false"
                            label="年龄">
            </u-table-column>
            <u-table-column prop="age"
                            :borderLine="false"
                            :resizable="false"
                            label="年龄">
            </u-table-column>
            <u-table-column prop="age"
                            :borderLine="false"
                            :resizable="false"
                            label="年龄">
            </u-table-column>
            <u-table-column prop="age"
                            :borderLine="false"
                            :resizable="false"
                            label="年龄">
            </u-table-column>
            <u-table-column prop="age"
                            :borderLine="false"
                            :resizable="false"
                            label="操作">
              <el-button type="text">订阅</el-button>
              <el-button type="text">编辑</el-button>
            </u-table-column>
          </u-table>
        </div>
        <div class="progress">
          <p>
            实时遥测进度及帧质量</p>

        </div>
        <div class="right">
          <div id="myChartSheet"
               ref="myChartSheet"
               style="width:600px;height:190px"></div>
        </div>
      </div>
      <div class="putItAway">
        <div class="icon">
          <i class="el-icon-arrow-up"
             :class="isTurn?'el-icon-arrow-down':'el-icon-arrow-up'"
             @click="isTurn = !isTurn"></i>
        </div>
      </div>
    </div>
    <!-- 底部三列表格 -->
    <div class="bottom">
      <!-- 左侧指令选择 -->
      <div class="insChose">
        <el-card class="box-card">
          <div class="container">
            <div class="leftList">
              <ul>
                <li v-for="(item,index) in parameterList"
                    :key="index"
                    @click="activeTrue = index"
                    :class="{active:activeTrue==index}">
                  <p>{{ item.name }}</p>
                </li>
              </ul>
            </div>
            <div class="line"></div>
            <div class="rightList">
              <div class="rightHeader">
                <span>指令查询:</span>
                <el-input placeholder="请输入"></el-input>
                <el-button size="small"
                           type="primary">搜索
                </el-button>
              </div>
              <el-divider></el-divider>
              <div class="rightBottom">
                <el-table :data="insList"
                          @row-click="handleClick">
                  <el-table-column prop="date"
                                   label="指令代号"
                                   width="80">
                  </el-table-column>
                  <el-table-column prop="name"
                                   label="指令名称"
                                   width="80">
                  </el-table-column>
                  <el-table-column prop="address"
                                   label="指令数据">
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </div>
        </el-card>
      </div>
      <!-- 快速指令序列 -->
      <div class="fastCommand">
        <el-card class="box-card">
          <div class="card_header">
            <span>快速指令序列</span>
            <el-select v-model="value"
                       placeholder="请选择">
              <el-option-group v-for="group in options"
                               :key="group.label"
                               :label="group.label">
                <el-option v-for="item in group.options"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-option-group>
            </el-select>
          </div>
          <div class="card_bottom">
            <u-table :data="tableData"
                     beautifyTable
                     highlight-current-row
                     inverse-current-row
                     header-drag-style
                     :border="true">
              <u-table-column prop="name"
                              label="名字"
                              :borderLine="false"
                              width="180">
              </u-table-column>
              <u-table-column prop="sex"
                              :borderLine="false"
                              label="性别"
                              width="180">
              </u-table-column>
              <u-table-column prop="age"
                              :borderLine="false"
                              :resizable="false"
                              label="年龄">
              </u-table-column>
            </u-table>
          </div>
          <div class="card_queue">
            <span class="option">队列选项:</span>
            <el-radio v-model="radio"
                      label="1">插入队列当前位置
            </el-radio>
            <el-radio v-model="radio"
                      label="2">追加至当前队列
            </el-radio>
          </div>
          <div class="operation">
            <el-button size="mini">保存为快速序列</el-button>
            <el-button size="mini"
                       type="primary"
                       @click="openFullScreen1()"
                       v-loading.fullscreen.lock="fullscreenLoading">发送
            </el-button>
          </div>
        </el-card>

      </div>
      <!-- 指令队列进度 -->
      <div class="queueInstruction">
        <el-card class="box-card">
          <div style="height: 490px;overflow:auto">
            <div class="head">
              <p>指令队列进度</p>
              <div>
                <el-button size="mini"
                           v-if="isShow"
                           @click="isShow = !isShow">暂停
                </el-button>
                <el-button size="mini"
                           v-else
                           @click="isShow = !isShow">开始
                </el-button>
                <el-button size="mini">终止</el-button>
              </div>
            </div>
            <div>
              <SendTimeLine></SendTimeLine>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>
<script>
/**
 * 指令发送页面
 */
import * as echarts from 'echarts'
import PublicHeader from 'components/PublicHeader'
import SendCommand from 'api/sendCommand'
import SendTimeLine from './sendTimeLine'

export default {
  components: {
    PublicHeader,
    SendTimeLine
  },
  data () {
    return {
      isTurn: false, // 头部显示
      tableData: [{
        sex: '男',
        name: '王小虎',
        age: '15'
      }, {
        sex: '女',
        name: '王小明',
        age: '15'
      }, {
        sex: '女',
        name: '王小丽',
        age: '15'
      }, {
        sex: '未知',
        name: '王小狗',
        age: '15'
      }, {
        sex: '未知',
        name: '王小狗',
        age: '15'
      }, {
        sex: '未知',
        name: '王小狗',
        age: '15'
      }, {
        sex: '未知',
        name: '王小狗',
        age: '15'
      }], // 快速指令列表
      value: '', // 快速队列序列选择
      options: [{
        label: '热门城市',
        options: [{
          value: 'Shanghai',
          label: '上海'
        }, {
          value: 'Beijing',
          label: '北京'
        }]
      }, {
        label: '城市名',
        options: [{
          value: 'Chengdu',
          label: '成都'
        }, {
          value: 'Shenzhen',
          label: '深圳'
        }, {
          value: 'Guangzhou',
          label: '广州'
        }, {
          value: 'Dalian',
          label: '大连'
        }]
      }], // 快速队列列表
      radio: '1', // 队列选项
      isShow: true, // 指令队列进度暂停或开始
      fullscreenLoading: false, // 点击发送快速指令遮罩层
      parameterList: [
        { name: '常用指令' },
        { name: '电源指令' },
        { name: '时间指令' },
        { name: '星务指令' }
      ], // 底部选择指令
      activeTrue: 0, // 指令选项
      insList: [
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        },
        {
          date: 'x126',
          name: '王小虎',
          address: '0x5x5xx56xaxaadafafaz1'
        }
      ] // 已选择指令列表
    }
  },
  methods: {
    // 实时遥测进度柱状图
    drawLine () {
      let myChart = echarts.init(document.getElementById('myChartSheet'))
      myChart.setOption({
        color: ['#1890FF'],
        tooltip: {
          trigger: 'axis',
          axisPointer: { // 坐标轴指示器，坐标轴触发有效
            type: 'shadow' // 默认为直线，可选为：'line' | 'shadow'
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: [
          {
            type: 'category',
            data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            axisTick: {
              alignWithLabel: true
            }
          }
        ],
        yAxis: [
          {
            type: 'value'
          }
        ],
        series: [
          {
            name: '直接访问',
            type: 'bar',
            barWidth: '60%',
            data: [10, 52, 200, 334, 390, 330, 220]
          }
        ]
      })
    },
    // 左侧列表点击
    handleClick (tab, event) {
      console.log(tab)
    },
    // 获取卫星指令
    async queryInstruction () {
      let res = await SendCommand.queryInstruction()
      console.log(res)
    },
    // 发送指令
    openFullScreen1 () {
      this.fullscreenLoading = true
      setTimeout(() => {
        this.fullscreenLoading = false
      }, 2000)
    },
    // 获取指令
    async queryInsGroupBySatId () {
      let res = await SendCommand.queryInsGroupBySatId()
      console.log(res)
    },
    // 遥感参数查询
    async paramData () {
      let res = await SendCommand.paramData()
      console.log(res)
    }
  },
  mounted () {
    this.drawLine()
  },
  created () {
    this.queryInstruction()
    this.queryInsGroupBySatId()
    this.paramData()
  }

}
</script>
<style lang="less" scoped>
.header {
  width: 100%;
  height: 313px;

  .realTimeTelemetry {
    width: 100%;
    border: 1px solid #eaeaea;
    display: flex;
    height: 190px;
    border-top: none;

    .left {
      min-width: 100px;
      min-height: 190px;
      background-color: rgb(240, 243, 246);
      display: flex;
      align-items: center;
      justify-content: center;

      p {
        width: 80%;
        font-weight: 600;
      }
    }

    .right {
      height: 190px;
      overflow-y: auto;
      width: 50%;
    }

    .progress {
      min-width: 160px;
      min-height: 190px;
      background-color: rgb(240, 243, 246);
      display: flex;
      align-items: center;
      justify-content: center;

      p {
        width: 90%;
        font-weight: 600;
      }

      .right {
        width: auto;
      }
    }
  }
}

.bottom {
  width: 100%;
  height: 100%;
  display: flex;
  margin-top: 10px;
  //左侧指令选择列表
  .insChose {
    width: 36.8%;

    .box-card {
      min-height: 57vh;

      /deep/ .el-card__body {
        padding: 0;
      }

      .container {
        display: flex;

        .leftList {
          li {
            min-width: 120px;
            height: 50px;
            text-align: center;
            line-height: 50px;
            color: rgb(46, 45, 45);
            border-bottom: 1px solid #2e2d2d17;
          }

          .active {
            color: #409eff;
            background: #ecf5ff;
            border-left: 3px solid #3a8ee6;
          }
        }

        .rightList {
          flex: 1;

          .rightHeader {
            display: flex;
            justify-content: space-around;
            width: 100%;
            height: 60px;
            align-items: center;

            /deep/ .el-input {
              width: 220px;
              height: 32px;
              line-height: 32px;
            }

            /deep/ .el-input__inner {
              height: 32px;
              line-height: 32px;
            }
          }

          /deep/ .el-divider--horizontal {
            margin: 0;
          }

          .rightBottom {
            margin-top: 7px;
            height: auto;
            overflow-y: auto;
            max-height: 50vh;
          }
        }

        .line {
          width: 2px;
          background-color: #d6d6d6;
          height: 57vh;
        }
      }
    }
  }

  //快速指令序列
  .fastCommand {
    width: 38%;

    .box-card {
      width: 100%;
      min-height: 57vh;
      margin-left: 7px;

      .card_header {
        span {
          margin-right: 10px;
        }

        /deep/ .el-input__inner {
          height: 32px;
          line-height: 32px;
        }

        /deep/ .el-select .el-input .el-select__caret {
          line-height: 32px;
        }
      }

      .card_bottom {
        margin-top: 10px;
        height: 40vh;
        overflow-y: auto;
      }

      .card_queue {
        margin-top: 15px;
        margin-bottom: 20px;

        .option {
          margin-right: 20px;
        }
      }

      .operation {
        float: right;
      }
    }
  }

  //指令队列进度
  .queueInstruction {
    width: 25%;
    margin-left: 10px;

    .box-card {
      width: 100%;
      min-height: 57vh;

      .head {
        width: 100%;
        height: 60px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
    }
  }
}
</style>
