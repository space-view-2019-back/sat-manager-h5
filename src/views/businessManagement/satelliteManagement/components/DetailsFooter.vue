<template>
  <div class="details-footer" >
    <div class="title">
      <div class="title-text">
        <div class="icon-container">
          <svg class="icon" aria-hidden="true">
            <use xlink:href="#iconmn_paiming_fill" />
          </svg>
        </div>
        <span v-show="type === 'beta'">年周Beta角曲线</span>
        <span v-show="type === 'satellite'">年周星食曲线</span>
      </div>
      <el-radio-group size="small" v-model="type" @input="changeType">
        <el-radio-button label="beta">年周Beta角曲线</el-radio-button>
        <el-radio-button label="satellite">年周星食曲线</el-radio-button>
      </el-radio-group>
    </div>
    <div v-if="!option" id="annual-beta-angle-curve" ref="chart"></div>
    <div v-else style="text-align: center">无</div>
  </div>
</template>

<script>
import * as echarts from 'echarts'

export default {
  props: {
    option: {
      type: Boolean,
      default: false, // true为新增，false为编辑
    },
    satelliteId: {
      type: String,
      default: '',
    },
    isAddOrEdit: {
      type: Boolean,
      default: false,
    },
  },
  watch: {
    // isAddOrEdit: {
    //   handler(val) {
    //     // val && this.satelliteId
    //     if (val && !this.option) {
    //       this.$nextTick(() => {
    //         this.initEChart()
    //       })
    //     }
    //   },
    // },
  },
  data() {
    return {
      type: 'beta',
    }
  },
  methods: {
    initEChart() {
      if (this.myChart) return
      let chartDom = document.getElementById('annual-beta-angle-curve')
      this.myChart = echarts.init(chartDom)
      let option = {
        xAxis: {
          type: 'category',
          data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        },
        yAxis: {
          type: 'value',
        },
        series: [
          {
            data: [150, 230, 224, 218, 135, 147, 260],
            type: 'line',
            itemStyle: {
              normal: {
                lineStyle: {
                  color: '#1890ff',
                },
                color: '#1890ff', // 拐点填充颜色
                borderColor: '#ffffff', // 拐点边框颜色
                borderWidth: 2, // 拐点边框宽度
              },
            },
            // echarts折线图，拐点的颜色设置
            symbol: 'circle',
            symbolSize: 14,
            // 设置symbol的颜色
            // itemStyle: {
            //   // 设置拐点的样式
            //   color: '#FF0000', // 拐点填充颜色
            //   borderColor: '#000', // 拐点边框颜色
            //   borderWidth: 2, // 拐点边框宽度
            // },
          },
        ],
      }
      this.myChart.setOption(option)
    },
    changeType(type) {
      let data
      if (type === 'beta') {
        data = [150, 230, 224, 218, 135, 147, 260]
      } else if (type === 'satellite') {
        data = [50, 30, 24, 18, 135, 147, 60]
      }
      this.myChart?.setOption({
        series: [
          {
            data,
          },
        ],
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.details-footer {
  margin: 10px 0;
  height: 568px;
  border: 1px solid #f0f0f0;
  box-shadow: 0 -1px 2px #ddd;
  .title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px;
    .title-text {
      display: flex;
      align-items: center;
      font-size: 20px;
      font-weight: 600;
      color: #000;
      .icon-container {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background-color: #e6f7ff;
        margin-right: 12px;
        .icon {
          position: relative;
          left: 50%;
          transform: translateX(-50%);
          font-size: 14px;
          color: #1890ff;
        }
      }
    }
    ::v-deep .el-radio-button__inner {
      font-size: 14px;
    }
    ::v-deep .is-active {
      .el-radio-button__inner {
        font-weight: 600;
        color: #1890ff;
        background-color: #fff;
        border-color: #1890ff;
      }
    }
  }
  #annual-beta-angle-curve {
    height: 500px;
  }
}
</style>
