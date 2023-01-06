<template>
  <div class="sat-statistic">
    <title-box :imgUrl="titleUrl" title="卫星统计" />
    <div class="sat-statistic-content">
      <div class="carousel-chart">
        <el-carousel indicator-position="none">
          <el-carousel-item v-for="(item, index) in totalInfo.satelliteList" :key="index">
            <img :src="item.avatar" alt />
            <div class="photo-name">{{ item.cnName }}</div>
            <div class="satellite-background"></div>
          </el-carousel-item>
        </el-carousel>
        <div class="left-top-border"></div>
        <div class="right-bottom-border"></div>
      </div>
      <div class="sat-statistic-detail">
        <div class="sat-duration">
          <div class="orbit">
            <div class="orbit-date">{{ totalInfo.runTime0 }}</div>
            <div class="orbit-time">{{ totalInfo.runTime1 }}</div>
            <div class="orbit-desc">
              <img :src="batteryGreenUrl" alt="" />
              <div>
                <p>在轨卫星时</p>
                <p>Manage Time</p>
              </div>
            </div>
          </div>
          <div class="divide"></div>
          <div class="manage">
            <div class="manage-date">{{ totalInfo.totalTime0 }}</div>
            <div class="manage-time">{{ totalInfo.totalTime1 }}</div>
            <div class="manage-desc">
              <img :src="batteryWhiteUrl" alt="" />
              <div>
                <p>累积卫星时</p>
                <p>Total Time</p>
              </div>
            </div>
          </div>
        </div>
        <div class="development-sat-sum">
          在轨运管卫星数量：
          <span>{{ totalInfo.runCount }}</span>
        </div>
        <div class="orbit-sat-sum">
          累积研制卫星数量：
          <span>{{ totalInfo.totalCount + 8 }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import TitleBox from 'components/TitleBox.vue'

export default {
  components: {
    TitleBox,
  },
  props: {
    totalInfo: {
      type: Object,
      default: () => {
        return {
          runCount: 0,
          runTime0: '-',
          runTime1: '-',
          satelliteList: [],
          totalCount: 0,
          totalTime0: '-',
          totalTime1: '-',
        }
      },
    },
  },
  data() {
    return {
      batteryGreenUrl: require('images/bigScreen/battery-green.png'),
      batteryWhiteUrl: require('images/bigScreen/battery-white.png'),
      titleUrl: require('images/bigScreen/title.png'),
    }
  },
  methods: {},
}
</script>

<style lang="scss" scoped>
.sat-statistic {
  .sat-statistic-content {
    display: flex;
    align-items: center;
    margin-top: 8px;
    width: 409px;
    height: 209px;
    .carousel-chart {
      position: relative;
      width: 180px;
      height: 180px;
      overflow: hidden;
      img {
        width: 180px;
        height: 180px;
      }
      .photo-name {
        position: absolute;
        font-size: 12px;
        width: 180px;
        top: 160px;
        text-align: center;
        color: #999;
      }
      .satellite-background {
        position: absolute;
        width: 180px;
        height: 180px;
        top: 0;
        left: 0;
        background-color: rgba($color: #18fefe, $alpha: 0.07);
        z-index: -1;
      }
      .left-top-border {
        position: absolute;
        top: 0;
        left: 0;
        width: 15px;
        height: 15px;
        border-top: 5px solid #06f7a1;
        border-left: 5px solid #06f7a1;
      }
      .right-bottom-border {
        position: absolute;
        bottom: 0;
        right: 0;
        width: 15px;
        height: 15px;
        border-bottom: 5px solid #06f7a1;
        border-right: 5px solid #06f7a1;
      }
    }
    .sat-statistic-detail {
      height: 180px;
      width: 207px;
      margin-left: 10px;
      .sat-duration {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-top: 1px solid #6a8b9d;
        border-bottom: 1px solid #6a8b9d;
        .orbit,
        .manage {
          width: 100px;
          height: 88px;
          color: #fff;
          &-date {
            width: 100%;
            font-size: 12px;
            line-height: 16px;
            text-align: center;
            margin-top: 8px;
            letter-spacing: 1px;
          }
          &-time {
            width: 100%;
            font-size: 14px;
            font-weight: 600;
            margin: 2px 0;
            text-align: center;
          }
          &-desc {
            display: flex;
            height: 28px;
            justify-content: center;
            align-items: center;
            margin-top: 2px;
            img {
              width: 6px;
              height: 24px;
              margin-right: 5px;
            }
            p:nth-of-type(1) {
              font-size: 12px;
              letter-spacing: 1px;
              line-height: 14px;
            }
            p:nth-of-type(2) {
              margin-top: 4px;
              font-size: 10px;
              line-height: 10px;
            }
          }
        }
        .divide {
          height: 50px;
          width: 1px;
          margin-right: 10px;
          background-color: rgba($color: #fff, $alpha: 0.4);
        }
      }
      .development-sat-sum,
      .orbit-sat-sum {
        margin-top: 10px;
        width: 197px;
        height: 36px;
        line-height: 36px;
        background-color: rgba($color: #000, $alpha: 0.4);
        padding-left: 10px;
        color: #fff;
        span {
          display: inline-block;
          font-family: '站酷酷黑';
          transform: scaleY(1.5);
          transform-origin: 0 50%;
          letter-spacing: 2px;
          margin-left: 8px;
          color: #18fefe;
          font-size: 18px;
        }
      }
      .orbit-sat-sum {
        margin-top: 10px;
        span {
          // margin-left: 10px;
        }
      }
    }
  }
}
</style>
