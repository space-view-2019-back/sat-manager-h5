<template>
  <div>
    <el-drawer
      ref="drawer"
      :before-close="handleClose"
      :visible.sync="drawerVisible"
      destroy-on-close
      :modal="false"
      :show-close="false"
    >
      <template #title>
        <div class="title">
          <div class="title-left">
            <el-button
              icon="el-icon-back"
              type="text"
              size="small"
              @click="drawerBefore"
            ></el-button>
            <span class="title-text">参数配置规则</span>
          </div>
          <div class="title-right">
            <el-button type="primary" size="small" @click="saveConfig" :loading="loading">
              保存
            </el-button>
          </div>
        </div>
      </template>
      <div class="drawer-body">
        <div class="drawer-body-left">
          <TimeLineInstruction :mockData="mockData" v-if="activeTab === '指令规则'" />
          <TimeLine :mockData="mockData" v-else />
        </div>
        <div class="drawer-body-right">
          <BasicInfoParam
            :mockData="mockData"
            v-if="currentStep === 1 && activeTab === '参数规则'"
          />
          <BasicInfoFault
            :mockData="mockData"
            v-if="currentStep === 1 && activeTab === '故障预案'"
          />
          <BasicInfoInstruction
            :mockData="mockData"
            v-if="currentStep === 1 && activeTab === '指令规则'"
          />
          <!-- 触发条件 | 前判条件 -->
          <ConditionSetting
            :mockData="mockData"
            label="pre"
            :key="2"
            v-if="currentStep === 2"
          />
          <HandleOperate
            :mockData="mockData"
            label="pre"
            :key="3"
            v-if="currentStep === 3"
          />
          <!-- 后判条件 -->
          <ConditionSetting
            :mockData="mockData"
            label="post"
            :key="4"
            v-if="currentStep === 4"
          />
          <HandleOperate
            :mockData="mockData"
            label="post"
            :key="5"
            v-if="currentStep === 5"
          />
        </div>
      </div>
      <div class="drawer-footer">
        <el-button size="small" :disabled="currentStep === 1" @click="backStep">
          上一步
        </el-button>
        <el-button
          type="primary"
          size="small"
          :disabled="currentStep === stepCount"
          @click="nextStep"
        >
          下一步
        </el-button>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import TimeLine from './TimeLine.vue'
import TimeLineInstruction from './TimeLineInstruction.vue'
import BasicInfoParam from './BasicInfoParam'
import BasicInfoFault from './BasicInfoFault'
import BasicInfoInstruction from './BasicInfoInstruction.vue'
import ConditionSetting from './ConditionSetting.vue'
import HandleOperate from './HandleOperate.vue'
import store from 'store/store'
import { mapState } from 'vuex'

export default {
  components: {
    TimeLine,
    TimeLineInstruction,
    BasicInfoParam,
    BasicInfoFault,
    BasicInfoInstruction,
    ConditionSetting,
    HandleOperate,
  },
  data() {
    return {
      drawerVisible: false,
      loading: false,
    }
  },
  computed: {
    ...mapState({
      activeTab: (state) => state.faultManagement.activeTab,
      stepCount: (state) => state.faultManagement.stepCount,
      currentStep: (state) => state.faultManagement.currentStep,
      mockData: (state) => state.faultManagement.mockData,
      satellite: (state) => state.commonState.satellite,
    }),
  },
  mounted() {
    this.$EventBus.$on('showApplication', () => {
      this.drawerVisible = true
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('showApplication')
  },
  methods: {
    backStep() {
      if (this.currentStep > 1) {
        store.commit('faultManagement/SET_CURRENT_STEP', this.currentStep - 1)
      }
    },
    nextStep() {
      if (this.currentStep < this.stepCount) {
        store.commit('faultManagement/SET_CURRENT_STEP', this.currentStep + 1)
      }
    },
    handleClose(done) {
      this.$confirm('确认关闭？').then(() => {
        done()
      })
    },
    drawerBefore() {
      this.$confirm('确认关闭？').then(() => {
        this.drawerVisible = false
      })
    },
    saveConfig() {
      this.loading = true
      this.mockData.satelliteId = this.satellite.id
      console.log(this.mockData)
      this.loading = false
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
::v-deep .el-drawer {
  width: 1100px !important;
}
::v-deep .el-drawer__header {
  font-size: 14px;
  font-weight: 700;
  color: #626262;
  .title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 8px;
    border-bottom: 1px solid #e4e7ed;
    .title-left {
      display: flex;
      align-items: center;
      .el-button {
        width: 24px;
        height: 24px;
        margin-bottom: 2px;
        border-radius: 50%;
        box-shadow: 0px 1px 1px #999;
        .el-icon-back {
          position: relative;
          top: -3px;
        }
      }
      .title-text {
        margin-left: 12px;
        height: 24px;
      }
    }
    .title-right .el-button {
      width: 62px;
    }
  }
}
::v-deep .el-drawer__body {
  position: relative;
  overflow: hidden;
  .drawer-body {
    padding: 0 20px;
    display: flex;
    justify-content: space-between;
    height: 100%;
    .drawer-body-left {
      height: calc(100% - 10px);
      width: 460px;
      overflow: auto;
    }
    .drawer-body-right {
      height: calc(100% - 60px);
      padding-bottom: 50px;
      width: 568px;
      overflow: auto;
    }
  }
  .drawer-footer {
    position: absolute;
    right: 30px;
    bottom: 20px;
  }
}
</style>
