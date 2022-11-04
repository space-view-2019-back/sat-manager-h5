<template>
  <div>
    <div class="right-container">
      <div class="sat-transit-information">
        <div class="title">卫星测控圈次过境信息</div>
        <div class="sub-title">
          <span>[SAT]</span>
          <span>Satellite List of Constellation</span>
        </div>
        <div class="transit-informations">
          <transit-information
            v-for="(item, index) in transitDetailsArr"
            :key="index"
            :transitDetails="item"
          />
          <transit-statistics
            class="transit-statistics"
            :statistics="statistics"
            :overview="overview"
          />
        </div>
        <duty-staff :persons="dutyPersons" />
      </div>
    </div>
    <div class="mask"></div>
  </div>
</template>

<script>
import TransitInformation from 'components/TransitInformation.vue'
import TransitStatistics from './TransitStatistics.vue'
import DutyStaff from './DutyStaff.vue'
export default {
  components: { TransitInformation, TransitStatistics, DutyStaff },
  data() {
    return {
      transitDetailsArr: Array.from({ length: 12 }).map((_, index) => {
        return {
          serial: index + 1,
          satName: 'YT-1 02星',
          time: 18 + Math.floor(Math.random() * 10),
          progress: 10 + Math.floor(Math.random() * 50),
          status: 0,
        }
      }),
      // 过境统计
      statistics: [
        {
          title: '过境中',
          value: 5,
        },
        {
          title: '即将过境',
          value: 10,
        },
      ],
      // 总览
      overview: [
        {
          title: '正常',
          value: 20,
        },
        {
          title: '警告',
          value: '00',
        },
        {
          title: '异常',
          value: 1,
        },
        {
          title: '故障',
          value: 2,
        },
      ],
      //值班人员
      dutyPersons: [
        {
          imgUrl: require('images/bigScreen/zcy.jpg'),
          date: '周一、三',
          name: '庄春阳',
          mobile: '18866668888',
          remark: '',
        },
        {
          imgUrl: require('images/bigScreen/yrz.jpg'),
          date: '周二、四',
          name: '姚镕臻',
          mobile: '18866668888',
          remark: '',
        },
        {
          imgUrl: require('images/bigScreen/yrz.jpg'),
          date: '周二、四',
          name: '姚镕臻',
          mobile: '18866668888',
          remark: '',
        },
      ],
    }
  },
  methods: {},
}
</script>

<style lang="scss" scoped>
$green-color: #18fefe;

.right-container {
  position: absolute;
  right: 0px;
  top: 0px;
  width: 260px;
  height: calc(100vh - 97px);
  padding: 97px 18px 0;
  z-index: 8;
  background-color: rgba(0, 0, 0, 0.27);
  backdrop-filter: blur(20px);
  .sat-transit-information {
    .title {
      color: #fff;
      font-size: 24px;
      line-height: 30px;
    }
    .sub-title {
      color: #808080;
      font-size: 12px;
      span:nth-child(1) {
        color: $green-color;
        margin-right: 2px;
      }
    }
    .transit-informations {
      position: relative;
      width: 260px;
      height: calc(100vh - 430px);
      overflow: auto;
      .transit-statistics {
        position: absolute;
        right: 0;
        top: 0;
      }
    }
  }
}
.mask {
  position: absolute;
  top: 0;
  right: 0;
  width: 296px;
  height: 100vh;
  background: url('~@/assets/images/bigScreen/background-right.png') no-repeat 0;
  background-size: 100% 100%;
  z-index: 3;
}
</style>
