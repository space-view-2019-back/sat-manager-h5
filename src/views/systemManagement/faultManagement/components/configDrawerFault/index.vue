<template>
  <div>
    <el-drawer
      ref="drawer"
      :visible.sync="drawerVisible"
      :show-close="false"
      destroy-on-close
      :modal="false"
      :before-close="closeDrawer"
    >
      <template #title>
        <div class="title">
          <div class="title-left">
            <el-button
              icon="el-icon-back"
              type="text"
              size="small"
              @click="closeDrawer"
            ></el-button>
            <span class="title-text">编辑</span>
          </div>
          <div class="title-right">
            <el-button type="primary" size="small" :loading="loading" @click="saveConfig">
              保存
            </el-button>
          </div>
        </div>
      </template>
      <div class="drawer-body">
        <div class="drawer-body-left">
          <TimeLine @jumpStep="jumpStep" :currentStep="currentStep" :data="data" />
        </div>
        <div class="drawer-body-right">
          <BasicInfo :data="data" v-show="isShowBasicInfo" />
          <ConditionSetting
            :conditionData="data"
            label="pre"
            :key="2"
            v-show="isShowPreCondition"
          />
          <ConditionSetting
            :conditionData="data"
            label="post"
            :key="3"
            v-show="currentStep === 3"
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
import BasicInfo from './BasicInfo.vue'
import ConditionSetting from './ConditionSetting.vue'
import { cloneDeep } from 'lodash'

export default {
  components: { TimeLine, BasicInfo, ConditionSetting },
  data() {
    return {
      /* 一个卡片下所有数据 */
      data: {},
      drawerVisible: false,
      currentStep: 1,
      stepCount: 3,
      dataBackup: null,
      loading: false,
    }
  },
  computed: {
    isShowBasicInfo() {
      if (this.data.type === 'instruction' && this.currentStep === 1) {
        return true
      }
    },
    isShowPreCondition() {
      if (this.data.type === 'instruction' && this.currentStep === 2) {
        return true
      } else if (this.data.type === 'group') {
        return true
      } else {
        return false
      }
    },
  },
  mounted() {
    this.$EventBus.$on('showApplicationFault', (data) => {
      this.currentStep = 1
      if (data.type === 'group') {
        this.stepCount = 1
      }
      this.data = data
      // 确认保存时，用data的数据，不保存时，还原数据为dataBackup
      this.dataBackup = cloneDeep(data)

      this.drawerVisible = true
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('showApplicationFault')
  },
  methods: {
    sonEvent(event) {
      try {
        this[event]()
      } catch (error) {
        console.error('不存在事件')
      }
    },
    cancelForm() {
      this.drawerVisible = false
    },
    handleConfirm() {
      this.$refs.drawerRef.closeDrawer()
    },
    jumpStep(currentStep) {
      this.currentStep = currentStep
    },
    backStep() {
      if (this.currentStep > 1) {
        this.currentStep--
      }
    },
    nextStep() {
      if (this.currentStep < this.stepCount) {
        this.currentStep++
      }
    },
    closeDrawer() {
      this.$confirm('确认关闭？').then(() => {
        Object.assign(this.data, cloneDeep(this.dataBackup))
        this.drawerVisible = false
      })
    },
    async saveConfig() {
      this.loading = true
      await this.$threadUtil.sleep(500)

      this.setFormula()
      this.loading = false
      this.dataBackup = cloneDeep(this.data)
      this.drawerVisible = false
    },
    setFormula() {
      if (this.data.type === 'instruction') {
        this.data.preFormula = Math.random()
        this.data.postFormula = Math.random()
      } else if (this.data.type === 'group') {
        this.data.preFormula = Math.random()
      }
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
