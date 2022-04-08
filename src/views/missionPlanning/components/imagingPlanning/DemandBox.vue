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
          <u-table-column align="center" prop="priority" label="优先级" min-width="55"/>
          <u-table-column align="center" label="频次要求" width="min-width">
            <template v-slot="{ row }">
              {{ `${row.frequency}小时/次` }}
            </template>
          </u-table-column>
          <u-table-column align="center" prop="nickname" label="需求用户" min-width="65"/>
          <u-table-column align="center" label="操作" min-width="65">
            <template v-slot="{ row }">
              <el-button
                size="mini"
                type="text"
                @click="addToTarget(row)">
                添加目标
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
        height: 400
      }
    }
  },
  mounted () {

  },
  beforeDestroy () {
  },
  methods: {
    toggleDemandTableVisible () {
      this.isVisible = !this.isVisible
    },
    async queryDemandList (satelliteId) {
      let queryCondition = { satelliteId: satelliteId }
      let promise = await DemandModel.queryDemandList(queryCondition)
      this.table.data = promise.data.info
    },
    addToTarget (row) {
      this.$EventBus.$emit('addDemandTarget', row)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite
    })
  },
  watch: {
    'satellite.id': {
      immediate: true,
      handler (newVal, oldVal) {
        this.queryDemandList(newVal)
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
$arrowWidth: 18px;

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
    bottom: 0;
    transform: rotate(90deg);
    color: white;
  }

  .content {
    background-color: #4C4C4CBA;

    /deep/ .plTableBox {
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
