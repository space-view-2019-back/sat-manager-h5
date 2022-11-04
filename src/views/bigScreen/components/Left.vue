<template>
  <div>
    <div class="left-container">
      <sat-statistic :imgUrls="imgUrls" :satNames="satNames" />
      <title-box :imgUrl="titleUrl" title="关键信息" />
      <div class="key-information">
        <div class="key-information-btns">
          <rectangle-button
            class="rectangle-button"
            v-for="(item, index) in keyInfoOptions"
            :active="index === 0"
            :key="index"
            :text="item.text"
            :iconName="item.iconName"
          />
        </div>
        <div class="key-information-content">
          <message-box
            v-for="(item, index) in keyInformations"
            :key="index"
            :keyInformation="item"
          />
        </div>
      </div>
    </div>
    <div class="mask"></div>
  </div>
</template>

<script>
import RectangleButton from 'components/RectangleButton.vue'
import MessageBox from './MessageBox.vue'
import { createKeyInformations } from './mockData.js'
import SatStatistic from './SatStatistic.vue'
import TitleBox from 'components/TitleBox.vue'

export default {
  components: {
    RectangleButton,
    MessageBox,
    SatStatistic,
    TitleBox,
  },
  data() {
    const imgUrls = Array.from({ length: 7 }).map((_, index) => {
      return require(`images/bigScreen/carousel${index}.png`)
    })
    return {
      keyInfoOptions: [
        {
          text: '出入境提醒',
          iconName: '#icona-9fanggecaidan',
        },
        {
          text: '异常报警',
          iconName: '#icona-9fanggecaidan',
        },
        {
          text: '圈次指令',
          iconName: '#icona-9fanggecaidan',
        },
      ],
      keyInformations: createKeyInformations(),
      imgUrls: imgUrls,
      satNames: [
        '大气密度试验卫星',
        '海南一号01星',
        '海南一号02星',
        '海丝二号',
        '京师一号',
        '苏丹一号',
        '仰望一号',
      ],
      titleUrl: require('images/bigScreen/title.png'),
    }
  },
  methods: {},
}
</script>

<style lang="scss" scoped>
.left-container {
  position: absolute;
  left: 0px;
  top: 0px;
  padding: 97px 0 0 28px;
  width: 420px;
  height: calc(100vh - 97px);
  z-index: 8;
  background-color: rgba(0, 0, 0, 0.27);
  backdrop-filter: blur(20px);
  .key-information {
    width: 409px;
    height: 500px;
    overflow: auto;
    .key-information-btns {
      margin-top: 16px;
      display: flex;
      justify-content: space-between;
    }
  }
}
.mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 448px;
  height: 100vh;
  background: url('~@/assets/images/bigScreen/background-left.png') no-repeat 0;
  background-size: 100% 100%;
  z-index: 3;
}
</style>
