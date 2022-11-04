<template>
  <div class="sat-statistic">
    <title-box :imgUrl="titleUrl" title="卫星统计" />
    <div class="sat-statistic-content">
      <div class="carousel-chart">
        <el-carousel indicator-position="none">
          <el-carousel-item v-for="(item, index) in imgUrls" :key="index">
            <img :src="item" alt />
            <div class="photo-name">{{ satNames[index] }}</div>
          </el-carousel-item>
        </el-carousel>
      </div>
      <div class="sat-statistic-detail">
        <div class="sat-duration">
          <div class="orbit">
            <div class="orbit-num">37,000</div>
            <div class="orbit-desc">
              <img :src="batteryGreenUrl" alt="" />
              <p>在轨卫星时</p>
              <p>On-orbit Hour</p>
            </div>
          </div>
          <div class="divide"></div>
          <div class="manage">
            <div class="manage-num">22,000</div>
            <div class="manage-desc">
              <img :src="batteryWhiteUrl" alt="" />
              <p>在管卫星时</p>
              <p>Manage Hour</p>
            </div>
          </div>
        </div>
        <div class="development-sat-sum">
          累计研制卫星数量：
          <span>200</span>
        </div>
        <div class="orbit-sat-sum">
          在轨运管卫星总数量：
          <span>199</span>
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
    imgUrls: {
      type: Array,
      default: () => {
        return []
      },
    },
    satNames: {
      type: Array,
      default: () => {
        return []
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
@font-face {
  font-family: ZKuHei;
  src: url('~@/assets/fonts/ZCOOL_KuHei_Regular.ttf');
}

.sat-statistic {
  .sat-statistic-content {
    display: flex;
    align-items: center;
    padding-left: 12px;
    margin-top: 4px;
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
    }
    .sat-statistic-detail {
      height: 200px;
      width: 207px;
      margin-left: 6px;
      .sat-duration {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 6px;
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
            font-family: 'ZKuHei';
            font-stretch: extra-condensed;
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
      .development-sat-sum {
        margin-top: 20px;
        width: 197px;
        height: 36px;
        line-height: 36px;
        background-color: rgba($color: #000, $alpha: 0.4);
        padding-left: 10px;
        color: #fff;
        span {
          margin-left: 15px;
          color: #18fefe;
        }
      }
      .orbit-sat-sum {
        margin-top: 6px;
        width: 197px;
        height: 36px;
        line-height: 36px;
        background-color: rgba($color: #000, $alpha: 0.4);
        padding-left: 10px;
        color: #fff;
        span {
          color: #18fefe;
        }
      }
    }
  }
}
</style>
