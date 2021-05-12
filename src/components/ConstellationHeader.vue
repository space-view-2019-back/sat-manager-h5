<template>
  <div>
    <div class="constellation">
      <div class="left">
        <p>星座:</p>
      </div>
      <div class="right">
        <div class="content">
          <div :class="{active:constellationItem === index}" v-for="(item,index) in Object.keys(constellationList)"
               :key="index"
               @click="constellation(item,index)">
            {{ item }}
          </div>
        </div>
      </div>
    </div>
    <div class="top">
      <div class="left">
        <p>卫星:</p>
      </div>
      <div class="right">
        <div class="content">
          <div v-for="(item,index) in satelliteList" :key="index" :class="{active:satellite === index}"
               @click="getCurrentIns(item,index)">
            {{ item.cnName }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import SatelliteModel from 'api/sat_satellite/SatelliteModel'

export default {
  props: {
    satelliteId: {
      type: Number,
      default: 1
    }
  },
  data () {
    return {
      constellationItem: 0,
      constellationList: [],
      satellite: 0,
      satelliteList: [],
      refuseList: []
    }
  },
  methods: {
    async RealtelemetryModel () {
      try {
        let res = await SatelliteModel.getConstellationAndSatellite()
        this.constellationList = res.data.info[0]
        this.refuseList = Object.values(res.data.info[0])
        this.satelliteList = this.refuseList[0]
      } catch (error) {
        console.log(error, '错误信息')
      }
    },
    getCurrentIns (item, index) {
      this.satellite = index
      this.$emit('sendSatelliteId', Number(item.id))
    },
    constellation (item, index) {
      this.satellite = 0
      this.constellationItem = index
      this.satelliteList = this.refuseList[index]
    }
  },
  created () {
    this.RealtelemetryModel()
  }
}
</script>
<style lang="less" scoped>
.top {
  width: 100%;
  border: 1px solid #eaeaea;
  display: flex;
  height: 60px;
  border-top: none;

  .left {
    min-width: 100px;
    min-height: 40px;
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
    flex: 1;

    .content {
      display: flex;
      width: 60%;
      justify-content: space-around;
      align-items: center;
      height: 100%;
      font-size: 13px;

      div {
        min-width: 120px;
        height: 30px;
        line-height: 30px;
        text-align: center;
        cursor: pointer;
        border-radius: 5px;
      }

      .active {
        background-color: #409eff;
        color: #fff;
      }
    }
  }
}

.constellation {
  width: 100%;
  border: 1px solid #eaeaea;
  display: flex;
  height: 60px;

  .left {
    min-width: 100px;
    min-height: 40px;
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
    flex: 1;

    .content {
      display: flex;
      width: 60%;
      justify-content: space-around;
      align-items: center;
      height: 100%;
      font-size: 13px;

      div {
        min-width: 120px;
        height: 30px;
        line-height: 30px;
        text-align: center;
        cursor: pointer;
        border-radius: 5px;
      }

      .active {
        background-color: #409eff;
        color: #fff;
      }
    }
  }
}
</style>
