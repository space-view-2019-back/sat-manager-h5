<template>
  <div class="container">
    <p class="show">
      <span class="title">星座状态</span>
      <span class="text">Recent Mission plan</span>
    </p>
    <div class="borderContainer">
      <div class="showList">
        <el-progress type="circle"
                     :percentage="90"
                     :format="format">
        </el-progress>
        <div>
          <div class="conBox showItem">
            <el-checkbox v-model="checked1"
                         disabled>
              当前异常警告<span>0</span>条</el-checkbox>
            <el-checkbox v-model="checked1"
                         disabled>
              当前异常预警</el-checkbox>
          </div>
          <div class="conBox">

            <el-checkbox v-model="checked1"
                         disabled>
              当前异常警告<span>0</span>条</el-checkbox>
            <el-checkbox v-model="checked1"
                         disabled>
              当前异常预警</el-checkbox>
          </div>
        </div>
      </div>
      <span class="border row1"></span>
      <span class="border row2"></span>
      <span class="border col1"></span>
      <span class="border col2"></span>
    </div>

    <div class="select">
      <el-select v-model="value"
                 placeholder="请选择">
        <el-option v-for="item in options"
                   :key="item.value"
                   :label="item.label"
                   :value="item.value">
        </el-option>
      </el-select>

    </div>
    <div>
      <p class="show">
        <span class="title">星座状态</span>
        <span class="text">Recent Mission plan</span>
      </p>
      <div class="borderContainer">
        <p>最近过境情况</p>
        <ul class="allList">
          <li v-for="(item,index) in transitList"
              :key="index"
              class="showMaker">
            <p>{{item.time}}</p>
            <p>{{item.groungStation}}</p>
            <p>{{item.currentState}}</p>
          </li>
        </ul>
        <span class="border row1"></span>
        <span class="border row2"></span>
        <span class="border col1"></span>
        <span class="border col2"></span>
      </div>
    </div>
    <!-- 图标 -->
    <div class="trList">
      <div class="borderContainer row">
        <span class="border row1"></span>
        <span class="border row2"></span>
        <span class="border col1"></span>
        <span class="border col2"></span>
        <div id="chartLineBoxLeft"
             style="width: 200px;height: 200px;"> </div>
      </div>
      <div class="borderContainer row">
        <span class="border row1"></span>
        <span class="border row2"></span>
        <span class="border col1"></span>
        <span class="border col2"></span>
        <div id="chartLineBoxRifht"
             style="width: 200px;height: 200px;"> </div>
      </div>
    </div>
    <div class="borderContainer ">
      <span class="border row1"></span>
      <span class="border row2"></span>
      <span class="border col1"></span>
      <span class="border col2"></span>
      <div>
        <div id="chartLineBoxBottom"
             style="width: 400px;height: 260px;"> </div>
      </div>
    </div>
  </div>
</template>
<script>
import * as echarts from 'echarts';
import axios from 'utils/http'
export default {
  data () {
    return {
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
      value: '',
      transitList: [
        { time: "2021-01-23 16:00:40", groungStation: '热河站', currentState: "跟踪正常" },
        { time: "2021-01-23 16:00:41", groungStation: '热河站', currentState: "跟踪正常" },
        { time: "2021-01-23 16:00:42", groungStation: '热河站', currentState: "跟踪异常" },
        { time: "2021-01-23 16:00:42", groungStation: '热河站', currentState: "跟踪正常" },
        { time: "2021-01-23 16:00:42", groungStation: '热河站', currentState: "跟踪正常" },
        { time: "2021-01-23 16:00:42", groungStation: '热河站', currentState: "跟踪正常" },
      ],
      midPower: require("../../assets/images/navigationRightIcon/midPower.png"),
      satellites: 76,
      checked1: false,
      echartsList1: [],
      echartsList2: [],
      echartsList3: [],
      echartsList4: [],
    }
  },
  methods: {
    format (percentage) {
      return percentage === 100 ? '正常' : '正常' + '\n' + `${percentage}` + "颗"
    },
    echarts1 () {
      var myChart = echarts.init(document.getElementById('chartLineBoxLeft'));
      myChart.setOption({
        xAxis: {
          type: 'category',
          data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          axisLabel: {
            color: "#ffffffad" //刻度线标签颜色
          },

        },
        yAxis: {
          type: 'value',
          axisLabel: {
            color: "#ffffffad" //刻度线标签颜色
          },
        },

        series: [{
          data: this.echartsList1,
          type: 'line',
          smooth: true,
          symbol: "none",
          lineStyle: {
            color: 'rgb(140, 197, 255)'
          }
        },
        {
          data: this.echartsList2,
          type: 'line',
          smooth: true,
          symbol: "none",
          lineStyle: {
            color: 'rgb(198, 226, 255)'
          }
        },]
      });
    },
    echarts2 () {
      var myChart = echarts.init(document.getElementById('chartLineBoxRifht'));
      myChart.setOption({
        xAxis: {
          type: 'category',
          data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          axisLabel: {
            color: "#ffffffad" //刻度线标签颜色
          }
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            color: "#ffffffad" //刻度线标签颜色
          },
          min: 10,
          max: 40,
        },
        series: [{
          data: this.echartsList3,
          type: 'line',
          smooth: true,
          symbol: "none",
          lineStyle: {
            color: 'rgb(140, 197, 255)'
          }
        },]
      });
    },
    echarts3 () {
      var myChart = echarts.init(document.getElementById('chartLineBoxBottom'));
      myChart.setOption({
        xAxis: {
          type: 'category',
          data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          axisLabel: {
            color: "#ffffffad" //刻度线标签颜色
          }
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            color: "#ffffffad" //刻度线标签颜色
          },
          min: 0,
          max: 255
        },
        series: [{
          data: this.echartsList4,
          type: 'bar',
          showBackground: true,
          itemStyle: {
            normal: {
              color: 'rgb(140, 197, 255)'
            }
          },

        }]
      })
    },
    echartsListleft0 (num) {
      axios.get("http://139.159.156.190:3000/mock/17/satmanager/paramQuery", {
        paramId: num
      })
        .then(res => {
          let arr = res.data.records[0].NS001
          this.echartsList1 = arr.map(function (item) {
            return item.paraValue
          });
        })
    },
    echartsListleft1 (num) {
      axios.get("http://139.159.156.190:3000/mock/17/satmanager/paramQuery", {
        paramId: num
      })
        .then(res => {
          let arr = res.data.records[0].NS021
          this.echartsList2 = arr.map(function (item) {
            return item.paraValue
          });
          this.echarts1();
        })
    },
    echartsListleft2 (num) {
      axios.get("http://139.159.156.190:3000/mock/17/satmanager/paramQuery", {
        paramId: num
      })
        .then(res => {

          let arr = res.data.records[0].WA001
          this.echartsList3 = arr.map(function (item) {
            return item.paraValue
          });

          this.echarts2();
        })
    },
    echartsListleft3 (num) {
      axios.get("http://139.159.156.190:3000/mock/17/satmanager/paramQuery", {
        paramId: num
      })
        .then(res => {
          console.log(res)
          let arr = res.data.records[0].XS010
          this.echartsList4 = arr.map(function (item) {
            return item.paraValue
          });

          this.echarts3();
        })
    }
  },
  mounted () {
    //this.echarts1();
    //this.echarts2();
    //this.echarts3();

  },
  created () {
    this.echartsListleft0("NS001")
    this.echartsListleft1("NS021")
    this.echartsListleft2("WA001")
    this.echartsListleft3("XS010")
  }
}
</script>
<style lang="less" scoped>
.container {
  width: 45%;
  font-size: 14px;
  color: #ffffffad;
  font-weight: 600;
  padding: 20px;
  .show {
    margin-bottom: 10px;

    .title {
      font-size: 20px;
      font-weight: 600;
      margin-right: 10px;
      color: white;
    }
    .text {
      font-size: 14px;
      font-weight: 500;
    }
  }
  .allList {
    max-height: 48px;
    overflow-y: auto;
    .showMaker {
      display: flex;
      justify-content: space-around;
      align-items: center;
      max-height: 50px;
      overflow-y: auto;
    }
  }

  .borderContainer {
    position: relative;
    border: 1px solid #244c75c9;
    //  display: flex;
    padding: 10px;
    margin-bottom: 20px;
    .showList {
      display: flex;
      align-items: center;
      .showItem {
        margin-bottom: 20px;
      }
    }
    .border {
      position: absolute;
      padding: 5px;
      border-style: solid;
      border-color: #167ce4e0;
    }
    .row1 {
      border-width: 5px 0 0 5px;
      top: -5px;
      left: -5px;
    }
    .row2 {
      border-width: 5px 5px 0 0;
      top: -5px;
      right: -5px;
    }
    .col1 {
      border-width: 0 0 5px 5px;
      bottom: -5px;
      left: -5px;
    }
    .col2 {
      border-width: 0 5px 5px 0;
      bottom: -5px;
      right: -5px;
    }
  }

  /deep/.container.el-select .el-input__inner {
    width: 200px;
  }
  /deep/.el-select .el-input__inner {
    background-color: black;
    color: #ffffffad;
    font-size: 18px;
    border: 1px solid black;
  }
}
.trList {
  display: flex;
  justify-content: space-between;
  .row {
    width: 40%;
    min-height: 200px;
  }
}
/deep/.el-progress--circle .el-progress__text {
  white-space: pre-wrap;
}
</style>