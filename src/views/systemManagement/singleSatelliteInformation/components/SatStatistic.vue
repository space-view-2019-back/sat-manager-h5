<template>
  <div class="sat-statistic">
    <title-box :imgUrl="titleUrl" class="title-box__container">
      <span>QX-1</span>
      <el-select class="constellation" v-model="currentConstellation">
        <el-option
          v-for="item in constellationOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        ></el-option>
      </el-select>
      <span class="satellite">01</span>
      <el-select class="satellite-select" v-model="currentSatellite">
        <el-option
          v-for="item in satelliteOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        ></el-option>
      </el-select>
    </title-box>
    <div class="sat-statistic-content">
      <div class="params">
        <div class="item">
          <span>重量：</span>
          <span>15.6Kg</span>
        </div>
        <div class="item">
          <span>轨道高度：</span>
          <span>550km</span>
        </div>
        <div class="item">
          <span>主要载荷：</span>
          <span>GNSS探测仪</span>
        </div>
        <div class="item">
          <span>主要任务：</span>
          <span>大气温度、湿度等持续探测</span>
        </div>
        <div class="item">
          <span>在轨时长：</span>
          <span>129小时29分钟30秒</span>
        </div>
      </div>
      <img :src="satelliteImgUrl" alt="" />
      <div class="border top-left-border"></div>
      <div class="border bottom-right-border"></div>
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
      satelliteImgUrl: require('images/bigScreen/BNU1.png'),
      titleUrl: require('images/bigScreen/title.png'),
      currentConstellation: '商业气象探测星座',
      constellationOptions: [
        {
          label: '商业气象探测星座',
          value: '商业气象探测星座',
        },
      ],
      currentSatellite: '星',
      satelliteOptions: [
        {
          label: '星',
          value: '星',
        },
      ],
    }
  },
  methods: {},
}
</script>

<style lang="scss" scoped>
.sat-statistic {
  .title-box__container {
    span {
      font-family: '站酷高端黑';
      color: #666;
      font-size: 20px;
      font-weight: 700;
      font-style: italic;
      letter-spacing: 2px;
    }
    .satellite {
      margin-left: 0;
      font-family: '站酷高端黑';
      color: #fff;
      font-size: 26px;
      font-weight: 700;
      font-style: unset;
      letter-spacing: 2px;
    }
    ::v-deep .constellation {
      width: 178px;
      .el-input__inner {
        background-color: transparent;
        border: none;
        color: #fff;
        font-family: '站酷酷黑';
        font-size: 16px;
        font-style: italic;
        transform: scaleY(1.2);
        padding-right: 0;
      }
    }
    ::v-deep .satellite-select {
      width: 50px;
      .el-input__inner {
        background-color: transparent;
        border: none;
        color: #fff;
        font-family: '站酷酷黑';
        font-size: 18px;
        transform: scaleY(1.2);
        padding: 4px 0 0 5px;
      }
    }
  }

  .sat-statistic-content {
    display: flex;
    align-items: center;
    position: relative;
    margin-top: 8px;
    width: 409px;
    height: 112px;
    background-color: rgba($color: #18fefe, $alpha: 0.07);
    .params {
      width: 240px;
      height: 80px;
      padding: 16px 20px 16px 40px;
      overflow: auto;
      .item {
        height: 18px;
        display: flex;
        align-items: center;
        font-size: 12px;
        color: #fff;
        span:first-child {
          width: 72px;
          font-weight: 900;
          font-style: italic;
          font-family: '微软雅黑';
        }
        span:nth-child(2) {

        }
      }
    }
    img {
      width: 96px;
      height: 96px;
    }
    .border {
      position: absolute;
      width: 11px;
      height: 11px;
    }
    .top-left-border {
      top: 0;
      left: 0;
      border-top: 5px solid #06f7a1;
      border-left: 5px solid #06f7a1;
    }
    .bottom-right-border {
      right: 0;
      bottom: 0;
      border-bottom: 5px solid #06f7a1;
      border-right: 5px solid #06f7a1;
    }
  }
}
</style>
