<template>
  <div class="home-container">
    <div class="home-item">
      <el-row :gutter="10">
        <el-col :span="6">
          <vc-viewer></vc-viewer>
          <vue-horizontal-timeline :items="items"></vue-horizontal-timeline>
        </el-col>
        <el-col :span="6">10</el-col>
        <el-col :span="6">
          <information></information>
        </el-col>
        <el-col :span="6">
          <follow-table></follow-table>
        </el-col>
      </el-row>
    </div>
    <div class="home-item">

    </div>
  </div>
</template>

<script>
import { VueHorizontalTimeline } from 'vue-horizontal-timeline'
import Information from './components/Information'
import FollowTable from './components/FollowTable'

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
      title: '起飞', content: '准备起飞了'
    }
    const example2 = {
      title: '起飞完毕', content: '起飞完毕了'
    }
    const items = [example1, example2]
    return {
      items
    }
  },
  mounted () {
  },
  methods: {},
  components: {
    VueHorizontalTimeline,
    Information,
    FollowTable
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.home-container {
  .home-item {
    height: calc((100vh - 64px) / 2);

    .el-row, .el-col {
      height: 100%;

      #cesiumContainer {
        width: 100%;
        height: calc(((100vh - 64px) / 2) - 200);
      }

      .vue-horizontal-timeline {
        background-color: transparent;
        box-shadow: transparent;

        .timeline {
          height: 200px;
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
