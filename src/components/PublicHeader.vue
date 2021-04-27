<template>
  <div>
    <div class="constellation">
      <div class="left">
        <p>星座:</p>
      </div>
      <div class="right">
        <div class="content">
          <div :class="{active:constellationList ==1}"
               @click="constellationList=1">
            微景星座
          </div>
          <div :class="{active:constellationList ==2}"
               @click="constellationList=2">
            气象星座</div>
          <div :class="{active:constellationList ==3}"
               @click="constellationList=3">
            微厘星座</div>
        </div>
      </div>
    </div>
    <div class="top">
      <div class="left">
        <p>卫星:</p>
      </div>
      <div class="right">
        <div class="content">
          <div :class="{active:satellite ==1}"
               @click="satellite=1">
            京师一号 (BNU-1)
          </div>
          <div :class="{active:satellite ==2}"
               @click="satellite=2">
            苏丹一号 (Susat-1)</div>
          <div :class="{active:satellite ==3}"
               @click="satellite=3">
            开拓一号 (KT-1)</div>
          <div :class="{active:satellite ==4}"
               @click="satellite=4">
            鸿雁一号 (HY-1)</div>
        </div>

      </div>
    </div>
  </div>
</template>
<script>
import RealtelemetryModel from 'api/RealtelemetryModel'
export default {
  data () {
    return {
      constellationList: 1,
      satellite: 1,
    }
  },
  methods: {
    async RealtelemetryModel () {
      try {
        let res = await RealtelemetryModel.getQueryInfo()
        console.log(res);
      } catch (error) {
        console.log(error, "错误信息");
      }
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