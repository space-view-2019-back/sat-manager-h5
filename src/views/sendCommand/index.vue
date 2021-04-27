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
      <div class="selectCommand">
        <!-- 左侧指令选择 -->
        <div class="left">
          <el-tabs :tab-position="tabPosition"
                   style="height: 57vh;"
                   type="border-card"
                   @tab-click="handleClick">
            <el-tab-pane label="常用指令">
              <SelectCommand></SelectCommand>
            </el-tab-pane>
            <el-tab-pane label="电源指令">
              <SelectCommand></SelectCommand>
            </el-tab-pane>
            <el-tab-pane label="时间指令">
              <SelectCommand></SelectCommand>
            </el-tab-pane>
            <el-tab-pane label="星务指令">
              <SelectCommand></SelectCommand>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
      <!-- 快速指令序列 -->
      <div class="fastCommand">
        <el-card class="box-card">
          <div class="card_header">
            <span>快速指令序列</span>
            <el-select v-model="value"
                       placeholder="请选择">
              <el-option v-for="item in options"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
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
                      label="1">插入队列当前位置</el-radio>
            <el-radio v-model="radio"
                      label="2">追加至当前队列</el-radio>
          </div>
          <div class="operation">
            <el-button size="mini">保存为快速序列</el-button>
            <el-button size="mini"
                       type="primary"
                       @click="openFullScreen1()"
                       v-loading.fullscreen.lock="fullscreenLoading">发送</el-button>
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
                           @click="isShow = !isShow">暂停</el-button>
                <el-button size="mini"
                           v-else
                           @click="isShow = !isShow">开始</el-button>
                <el-button size="mini">终止</el-button>
              </div>
            </div>
            <div>
              <TimeLine></TimeLine>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>
<script>
import * as echarts from 'echarts'
import SelectCommand from './selectCommand'
import PublicHeader from 'components/PublicHeader'
import SendCommand from 'api/sendCommand'
import TimeLine from './timeLine'
const cityOptions = ['AI_AIS遥测', 'BD_北斗遥测', 'GX_内存下卸', 'GX_内存下卸2', 'GX_内存下卸3',]
export default {
  components: {
    SelectCommand,
    PublicHeader,
    TimeLine
  },
  data () {
    return {
      isTurn: false,
      checkAll: false,
      checkedCities: [],
      cities: cityOptions,
      isIndeterminate: true,
      tabPosition: 'left',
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
      }],
      value: '',
      options: [{
        value: '选项1',
        label: '黄金糕'
      }, {
        value: '选项2',
        label: '双皮奶'
      }, {
        value: '选项3',
        label: '蚵仔煎'
      }, {
        value: '选项4',
        label: '龙须面'
      }, {
        value: '选项5',
        label: '北京烤鸭'
      }],
      radio: '1',
      activities: [{
        content: '支持使用图标',
        timestamp: '2018-04-12 20:46',
        size: 'large',
        type: 'primary',
        icon: 'el-icon-more'
      }, {
        content: '支持自定义颜色',
        timestamp: '2018-04-03 20:46',
        color: '#0bbd87'
      }, {
        content: '支持自定义尺寸',
        timestamp: '2018-04-03 20:46',
        size: 'large'
      }, {
        content: '默认样式的节点',
        timestamp: '2018-04-03 20:46'
      }],
      isShow: true,
      fullscreenLoading: false
    }
  },
  methods: {
    handleCheckAllChange (val) {
      this.checkedCities = val ? cityOptions : [];
      this.isIndeterminate = false;
    },
    handleCheckedCitiesChange (value) {
      let checkedCount = value.length;
      this.checkAll = checkedCount === this.cities.length;
      this.isIndeterminate = checkedCount > 0 && checkedCount < this.cities.length;
    },
    //实时遥测进度柱状图
    drawLine () {
      let myChart = echarts.init(document.getElementById("myChartSheet"));
      myChart.setOption({
        color: ['#1890FF'],
        tooltip: {
          trigger: 'axis',
          axisPointer: {            // 坐标轴指示器，坐标轴触发有效
            type: 'shadow'        // 默认为直线，可选为：'line' | 'shadow'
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
    //左侧列表点击
    handleClick (tab, event) {
      console.log(tab);
    },
    //获取卫星指令
    async queryInstruction () {
      let res = await SendCommand.queryInstruction()
    },
    //发送指令
    openFullScreen1 () {
      this.fullscreenLoading = true;
      setTimeout(() => {
        this.fullscreenLoading = false;
      }, 2000);
    }
  },
  mounted () {
    this.drawLine()
  },
  created () {
    this.queryInstruction()
  },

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
  .selectCommand {
    display: flex;
    width: 36.8%;
    .left {
      width: 100%;
    }
  }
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
        /deep/.el-input__inner {
          height: 32px;
          line-height: 32px;
        }
        /deep/.el-select .el-input .el-select__caret {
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