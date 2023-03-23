<template>
  <div class="demand-box-container">
    <!-- show demand box icon -->
    <transition name="show-icon">
      <i
        @click="toggleDemandTableVisible"
        v-if="!isVisible"
        class="el-icon-d-arrow-left show-arrow"
      />
    </transition>

    <!-- hide demand box icon -->
    <i
      @click="toggleDemandTableVisible"
      v-if="isVisible"
      class="el-icon-d-arrow-left hide-arrow"
    />

    <!-- demand content block -->
    <el-collapse-transition>
      <div class="content" v-show="isVisible">
        <u-table
          ref="demandTable"
          :border="false"
          :data="table.data"
          :height="table.height"
          show-body-overflow="tooltip"
          fit beautifyTable size="mini"
          :data-changes-scroll-top="false">
          <u-table-column align="center" type="index" label="序号" width="35"/>
          <u-table-column align="center" prop="name" label="名称" min-width="85"/>
          <u-table-column align="center" prop="priority" label="优先级" width="55"/>
          <u-table-column align="center" label="频次要求" width="60">
            <template v-slot="{ row }">
              {{ `${row.frequency}小时/次` }}
            </template>
          </u-table-column>
          <u-table-column align="center" prop="nickname" label="需求用户" width="65"/>
          <u-table-column align="center" label="操作" width="75">
            <template v-slot="{ row }">
              <el-button
                size="mini"
                type="text"
                @click="addToTarget(row)">
                分析
              </el-button>
              <el-button
                size="mini"
                type="text"
                @click="removeDemands(row)">
                删除
              </el-button>
            </template>
          </u-table-column>
        </u-table>
      </div>
    </el-collapse-transition>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import DemandModel from 'api/platform-demand/DemandModel'

export default {
  name: 'demandBox',
  components: {},
  data () {
    return {
      isVisible: false,
      table: {
        data: [],
        height: 360
      }
    }
  },
  mounted () {
    this.$EventBus.$on('updateAndAddToTarget', async (targetKey, demand) => {
      await this.queryDemand()
      let index = this.targetList.findIndex(e => e.key === targetKey)
      if (index === -1) {
        return
      }
      let findDemand = this.table.data.find(e => e.startTime === demand.startTime && e.endTime === demand.endTime && e.geom && demand.geom)
      if (!findDemand) {
        return
      }
      this.addToTarget(findDemand, index)
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('updateAndAddToTarget')
  },
  methods: {
    toggleDemandTableVisible () {
      this.isVisible = !this.isVisible
    },
    async queryDemand () {
      let queryCondition = { satelliteIds: [this.satellite.id] }
      let promise = await DemandModel.queryDemand(queryCondition)
      this.table.data = promise.data.info
    },
    addToTarget (row, index) {
      this.$EventBus.$emit('addDemandTarget', row, index)
    },
    async removeDemands (row) {
      let promise = await DemandModel.deleteDemand([row.id])
      if (promise.data.status) {
        this.$toastUtil.showSuccessMessage('需求删除成功！')
      } else {
        this.$toastUtil.showErrorMessage(`需求删除失败！原因：${promise.data.msg}}`)
      }
      await this.queryDemand()
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite,
      targetList: state => state.imagingPlanning.targetList
    })
  },
  watch: {
    'satellite.id': {
      immediate: true,
      handler (newVal, oldVal) {
        this.queryDemand()
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
$arrowWidth: 18px;
$tableHeight: 360px;

.demand-box-container {
  position: relative;

  .show-arrow, .hide-arrow {
    position: absolute;
    left: calc(50% - #{$arrowWidth} / 2);
    color: black;
    cursor: pointer;
    font-size: $arrowWidth;
    z-index: 2000;
  }

  .show-arrow {
    transform: rotate(-90deg);
  }

  .hide-arrow {
    top: calc(#{$tableHeight} - #{$arrowWidth}) !important;
    transform: rotate(90deg);
    color: white;
  }

  .content {
    background-color: #4C4C4CBA;

    ::v-deep .plTableBox {
      & * {
        background-color: transparent !important;
        color: whitesmoke;
        border: none;
      }

      .el-button span {
        color: lightblue;
      }

      .cell {
        padding: 0 !important;
      }
    }
  }
}

.show-icon-enter-active, .show-icon-leave-active {
  transition: opacity 0.75s
}

.show-icon-enter, .show-icon-leave-active {
  opacity: 0
}
</style>
