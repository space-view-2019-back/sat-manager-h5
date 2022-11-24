<template>
  <div class="key-device-mode__container">
    <title-box :imgUrl="titleUrl" title="关键设备与工作模式"></title-box>
    <div class="content">
      <div class="device">
        <div class="item" v-for="(item, index) in devices" :key="index">
          <div class="device-name">{{ item.name }}</div>
          <div class="device-info">
            <div class="type">{{ item.type }}</div>
            <div class="desc">
              <span>{{ item.desc }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="mode">
        <div class="title">卫星姿态与控制</div>
        <div class="mode-content">
          <div class="weather">
            <svg class="icon" fill="currentColor" aria-hidden="true">
              <use xlink:href="#iconliangdu_huaban" />
            </svg>
            <span>阳照区</span>
          </div>
          <div class="detail">
            <div class="tip">姿控工作模式</div>
            <div class="work-mode">对地定向模式</div>
            <div class="tip">对日（对目标）指向角</div>
            <div class="to-target">10.325 °</div>
            <div class="tip">GNSS当次轨道数据是否有效</div>
            <div class="gnss">有效</div>
          </div>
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
  data() {
    return {
      titleUrl: require('images/bigScreen/title.png'),
      devices: [
        {
          name: '星载机',
          type: 'A机',
          desc: 'EQUIPMENT',
        },
        {
          name: '动量轮',
          type: 'XYZ',
          desc: 'EQUIPMENT',
        },
        {
          name: '陀螺',
          type: 'A机',
          desc: 'EQUIPMENT',
        },
        {
          name: '测控',
          type: 'B机',
          desc: 'EQUIPMENT',
        },
      ],
    }
  },
  methods: {},
}
</script>

<style lang="scss" scoped>
.key-device-mode__container {
  .content {
    display: flex;
    height: 168px;
    padding-top: 18px;
    .device {
      width: 172px;
      height: 100%;
      .item {
        display: flex;
        width: 100%;
        &:not(:first-child) {
          margin-top: 17px;
        }
        .device-name {
          width: 69px;
          height: 29px;
          background-color: #18d1d4;
          font-family: 'SimHei';
          font-weight: 700;
          text-align: center;
          line-height: 29px;
        }
        .device-info {
          width: 59px;
          height: 29px;
          background: url('~@/assets/images/bigScreen/device-info-bg.png') no-repeat 0;
          background-size: 100% 100%;
          .type {
            color: #fff;
            margin-left: 3px;
            font-size: 12px;
            height: 17px;
          }
          .desc {
            height: 12px;
            font-size: 12px;
            background-color: rgba($color: #63c8eb, $alpha: 0.07);
            span {
              color: #fff;
              height: 12px;
              display: inline-block;
              transform: scale(0.4);
              transform-origin: 10% 50%;
            }
          }
        }
      }
    }
    .mode {
      flex: 1;
      height: 100%;
      .title {
        height: 24px;
        padding-left: 20px;
        color: #808080;
        background-color: rgba($color: #808080, $alpha: 0.07);
      }
      .mode-content {
        margin-top: 10px;
        height: calc(100% - 34px);
        display: flex;
        background-color: rgba($color: #003a3a, $alpha: 0.3);
        .weather {
          display: flex;
          flex-direction: column;
          align-items: center;
          height: calc(100% - 40px);
          width: 92px;
          padding: 20px 0;
          color: #fff;
          background-color: rgba($color: #808080, $alpha: 0.1);
          .icon {
            margin: 0;
            width: 30px;
            height: 30px;
          }
          span {
            font-size: 16px;
            margin-top: 30px;
          }
        }
        .detail {
          flex: 1;
          height: 100%;
          // overflow: auto;
          color: #fff;
          padding-left: 20px;
          .tip {
            color: #808080;
            font-size: 12px;
            transform: scale(0.5);
            transform-origin: 0 0;
            margin-top: 9px;
            height: 12px;
            overflow: auto;
          }
          .work-mode,
          .to-target,
          .gnss {
            font-size: 16px;
            line-height: 20px;
          }
        }
      }
    }
  }
}
</style>
