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
            <div class="orbit-num">{{ totalInfo.runTime }}</div>
            <div class="orbit-desc">
              <img :src="batteryGreenUrl" alt="" />
              <p>在轨卫星时</p>
              <p>On-orbit Hour</p>
            </div>
          </div>
          <div class="divide"></div>
          <div class="manage">
            <div class="manage-num">{{ totalInfo.totalTime }}</div>
            <div class="manage-desc">
              <img :src="batteryWhiteUrl" alt="" />
              <p>在管卫星时</p>

              <p>Manage Hour</p>
            </div>
          </div>
        </div>
        <div class="development-sat-sum">
          累计研制卫星数量：
          <span>{{ totalInfo.totalCount }}</span>
        </div>
        <div class="orbit-sat-sum">
          在轨运管卫星总数量：
          <span>{{ totalInfo.runCount }}</span>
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
          runTime: '0',
          satelliteList: [],
          totalCount: 0,
          totalTime: '0',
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
        background: url('~@/assets/images/bigScreen/carousel-background.png') no-repeat 0;
        background-size: 100% 100%;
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
          height: 68px;
          color: #fff;
          &-num {
            width: 100%;
            font-size: 22px;
            line-height: 36px;
            font-family: '站酷酷黑';
            letter-spacing: 1px;
            transform: scaleY(1.5);
          }
          &-desc {
            position: relative;
            height: 28px;
            margin-left: 12px;
            img {
              position: absolute;
              width: 6px;
              height: 24px;
              left: -12px;
              top: 50%;
              transform: translateY(-50%);
            }
            p:nth-of-type(1) {
              font-size: 14px;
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
        margin-top: 28px;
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
          transform-origin: 0 60%;
          letter-spacing: 2px;
          margin-left: 24px;
          color: #18fefe;
          font-size: 18px;
        }
      }
      .orbit-sat-sum {
        margin-top: 10px;
        span {
          margin-left: 10px;
        }
      }
    }
  }
}
</style>
