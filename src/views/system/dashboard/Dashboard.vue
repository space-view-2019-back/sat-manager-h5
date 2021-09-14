<template>
  <div class="home-container">
    <div class="home-item">
      <el-row :gutter="10">
        <el-col :span="9">
          <vc-viewer></vc-viewer>
          <vue-horizontal-timeline :items="items"></vue-horizontal-timeline>
        </el-col>
        <el-col :span="5">
          <real-time-data></real-time-data>
        </el-col>
        <el-col :span="5">
          <information></information>
        </el-col>
        <el-col :span="5">
          <follow-table @getItem="getItem"></follow-table>
        </el-col>
      </el-row>
    </div>
    <div class="home-item last-home-item">
      <real-table ref="positionTable" ></real-table>
    </div>
  </div>
</template>

<script>
import { VueHorizontalTimeline } from 'vue-horizontal-timeline'
import Information from './components/Information'
import FollowTable from './components/FollowTable'
import RealTable from './components/RealTable'
import RealTimeData from './components/RealTimeData'

export default {
  props: {
    menu: {
      type: Object
    },
    permissions: {
      type: Array
    }
  },
  data () {
    const example1 = {
      content: '准备起飞了'
    }
    const example2 = {
      content: '起飞完毕了'
    }
    const example3 = {
      content: '降落了'
    }
    const items = [example1, example2, example3]
    return {
      items
    }
  },
  mounted () {
  },
  methods: {
    getItem (row) {
      this.$refs.positionTable?.setCurrent(row)
    }
  },
  components: {
    VueHorizontalTimeline,
    Information,
    FollowTable,
    RealTable,
    RealTimeData
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.home-container {
  .last-home-item {
    margin-top: 6px;
  }
  .home-item {
    height: calc(((100vh - 64px) / 2) - 2px);

    .el-row, .el-col {
      height: 100%;
      overflow: hidden;
      //background-color: #FFFFFF;

      #cesiumContainer {
        width: 100%;
        height: calc(((100vh - 64px) / 2) - 120px) !important;
      }

      .vue-horizontal-timeline {
        background-color: transparent;
        box-shadow: transparent;

        .timeline {
          height: 120px;
          padding: 5px !important;

          ol {
            padding: 100px 0 !important;
          }
        }
      }
    }
  }
}
</style>
