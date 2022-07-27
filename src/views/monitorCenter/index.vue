<template>
  <div id="monitor-center">
    <div class="background-svg">
      <svg id="left-line" width="5px" height="100px"></svg>
    </div>
    <div id="logo" v-if="userInfo.id !== targetUserId['23']">
      <el-image
        v-if="userInfo.id === targetUserId.xmu"
        style="width: 90px; height: 72px"
        :src="xmuLogoUrl"
        fit="scale-down">
      </el-image>
      <el-image
        v-if="userInfo.id !== targetUserId.xmu"
        style="width: 90px; height: 72px"
        :src="logoUrl"
        fit="scale-down"></el-image>
    </div>
    <div v-if="userInfo.id !== targetUserId['23']" id="main-title" :style="{ background: 'url(' + titleBackground + ')', backgroundRepeat: 'no-repeat', backgroundSize: 'contain'
 }">{{ userInfo.id === targetUserId.xmu ? '海丝星座运管监视大屏' : '卫星运管监视大屏' }}
    </div>
    <div id="earth-view">
      <EarthView v-bind:subscribeSatelliteIds="subscribeSatelliteIds"></EarthView>
    </div>
    <div class="col-container">
      <div class="left-col">
        <MissionPlanCard v-bind:subscribeSatelliteIds="subscribeSatelliteIds"></MissionPlanCard>
        <ImportantMsgCard v-if="userInfo.id !== targetUserId.xmu"></ImportantMsgCard>
        <DataInfoSummary v-if="userInfo.id !== targetUserId.xmu" :subscribeSatelliteIds="subscribeSatelliteIds"></DataInfoSummary>
        <ImgSlider v-if="userInfo.id === targetUserId.xmu" :image-list="imageListLeft" :height-rate="0.55"></ImgSlider>
      </div>
      <div class="right-col">
        <ConstellationState v-bind:subscribeSatelliteIds="subscribeSatelliteIds"></ConstellationState>
        <SatelliteState v-if="userInfo.id !== targetUserId.xmu"></SatelliteState>
        <ImgSlider v-if="userInfo.id === targetUserId.xmu" :image-list="imageListRight" :height-rate="0.65"></ImgSlider>
      </div>
    </div>
  </div>
</template>

<script>
import Snap from 'snapsvg-cjs'

import EarthView from './components/EarthView'
import MissionPlanCard from './components/MissionPlanCard'
import ImportantMsgCard from './components/ImportantMsgCard'
import DataInfoSummary from './components/DataInfoSummary'
import ConstellationState from './components/ConstellationState'
import SatelliteState from './components/SatelliteState'
import ImgSlider from 'views/monitorCenter/components/ImgSlider'

import SubscribeModel from 'api/sat-basic/SubscribeModel'
import UserModel from 'api/sat-basic/UserModel'

export default {
  components: {
    EarthView,
    MissionPlanCard,
    ImportantMsgCard,
    DataInfoSummary,
    ConstellationState,
    SatelliteState,
    ImgSlider
  },
  data () {
    return {
      card: {
        title: 'test',
        desc: 'desc'
      },
      logoUrl: require('../../assets/images/logo/qxsj-white-logo.png'),
      xmuLogoUrl: require('../../assets/images/logo/xmu-logo.png'),
      // xmuLogoUrl: '',
      titleBackground: require('../../assets/images/background/title_border.png'),
      subscribeSatelliteIds: [],
      subscribeInfoList: [],
      userInfo: {
        id: ''
      },
      targetUserId: {
        xmu: '31',
        23: '1422081044151099393'
      },
      imageListLeft: [
        {
          name: '苏伊士运河堵船事件',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/苏伊士运河堵船事件.jpg'
        },
        {
          name: '苏伊士运河舰船识别',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/苏伊士运河舰船识别.png'
        },
        {
          name: '渤海海冰被困舰船识别',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/渤海海冰被困舰船识别.png'
        },
        {
          name: '厦门岛',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/厦门岛.jpg'
        },
        {
          name: '厦门西溪',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/厦门西溪.jpg'
        },
        {
          name: '福建湄洲岛',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/福建湄洲岛.jpg'
        },
        {
          name: '福建宁德穆阳溪、交溪',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/福建宁德穆阳溪、交溪.jpg'
        },
        {
          name: '福建省湄洲岛红树林',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/福建省湄洲岛红树林.jpg'
        },
        {
          name: '福建漳江口',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/福建漳江口.jpg'
        },
        {
          name: '福建漳州东山鲍鱼养殖区',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/福建漳州东山鲍鱼养殖区.jpg'
        },
        {
          name: '福建漳州东山湾',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/福建漳州东山湾.jpg'
        }
      ],
      imageListRight: [
        {
          name: '大嶝岛水域',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/3_厦门市大嶝岛附近水域_RGB.png'
        },
        {
          name: '墨西哥海湾',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/3_墨西哥海湾_RGB.png'
        },
        {
          name: '海丝二号首图',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/海丝二号_首图.jpg'
        },
        {
          name: '福建晋江附近海域',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/4_福建省晋江市附近海域_B05.png'
        },
        {
          name: '福建漳州六鳌半岛',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/4_福建省漳州市六鳌半岛附近海域_B05.png'
        },
        {
          name: '台湾台东县海域',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/4_中国台湾地区台东县海域_B05.png'
        },
        {
          name: '台湾花莲附近海域_B05',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/4_中国台湾地区花莲县附近海域_B05.png'
        },
        {
          name: '美国温纳贝戈湖',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/3_美国温纳贝戈湖_RGB.png'
        },
        {
          name: '美国苏必利尔湖',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/3_美国苏必利尔湖_B05.png'
        },
        {
          name: '迪拜棕榈岛',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/3_阿拉伯湾（迪拜棕榈岛）_B05.png'
        },
        {
          name: '霍尔木兹海峡',
          url: 'https://common-assets.obs.cn-south-1.myhuaweicloud.com/xmu-image-for-slider/3_霍尔木兹海峡_B05.png'
        }
      ]
    }
  },
  async created () {
    await this.getUserSubscribeList()
    // await this.initBackgroundLine()
    await this.getUserInfo()
  },
  methods: {
    // 查询用户订阅的卫星
    async getUserSubscribeList () {
      let subscribeSatelliteIds = []
      // let queryType = 2
      // let promise = await SubscribeModel.querySubscribeInfo(queryType)]
      let res = await SubscribeModel.subscribableSatList()
      const { data: { info, status } } = res
      if (status && info) {
        if (info.length > 0) {
          info.forEach(v => {
            subscribeSatelliteIds.push(v.id)
          })
        }
      }
      // for (let i in res) {
      //   if (Object.prototype.hasOwnProperty.call(res, i)) {
      //     subscribeInfoList = res[i]
      //   }
      // }
      // 卫星ID
      this.subscribeInfoList = info
      this.subscribeSatelliteIds = subscribeSatelliteIds
    },
    async getUserInfo () {
      let res = await UserModel.getInfo()
      this.userInfo = res.data.info
    },
    // TODO 待更新全局的背景框线图生成
    async initBackgroundLine () {
      let s = Snap('#left-line')
      let line = s.path({ d: 'M0,0 V100' })
      line.attr({
        fill: 'none',
        stroke: '#eee',
        strokeWidth: 5
      })
      s.add(line)
    }
  }
}
</script>

<style scoped>
#logo {
  position: absolute;
  z-index: 1000;
  width: 90px;
  left: 20px;
}

.background-svg {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1100;
}

#earth-view, #monitor-center {
  height: 100vh;
  width: 100%;
  position: absolute;
  z-index: 2;
  top: 0;
  left: 0;
  background: black;
}

#main-title {
  position: relative;
  padding-bottom: 20px;
  display: block;
  top: 5px;
  width: 600px;
  margin: 0 auto;
  line-height: 38px;
  font-size: 28px;
  font-weight: bold;
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  z-index: 1000;
}

.col-container {
  color: white;
}

.left-col, .right-col {
  position: absolute;
  height: 80%;
  padding: 0 20px;
  top: 10%;
  z-index: 2;
}

.left-col {
  left: 0;
}

.right-col {
  right: 0;
}
</style>
