<template>
  <div>
    <el-drawer
      ref="drawer"
      :before-close="handleClose"
      :visible.sync="drawerVisible"
      :destroy-on-close="true"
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
            <el-button
              type="primary"
              v-if="!readonly"
              size="small"
              @click="saveConfig"
              :loading="loading"
            >
              保存
            </el-button>
          </div>
        </div>
      </template>
      <div class="drawer-body">
        <div class="drawer-body-left">
          <TimeLineInstruction :flowMainData="flowMainData" v-if="getInsTab" />
          <TimeLine v-else :preJudge="getPreJudge" :unitIdOptions="unitIdOptions" />
        </div>
        <div class="drawer-body-right">
          <BasicInfoParam
            :preJudge="getPreJudge"
            :unitIdOptions="unitIdOptions"
            v-if="currentStep === 1 && getParamTab"
          />
          <BasicInfoFault
            :preJudge="getPreJudge"
            v-if="currentStep === 1 && getFaultTab"
          />
          <BasicInfoInstruction
            :preJudge="getPreJudge"
            v-if="currentStep === 1 && getInsTab"
          />
          <ConditionSetting
            :judge="getPreCondition"
            label="pre"
            :key="2"
            v-if="currentStep === 2"
          />
          <HandleOperate
            :judge="getPreCondition"
            label="pre"
            :key="3"
            v-if="currentStep === 3"
          />
          <ConditionSetting
            :judge="getPostCondition"
            label="post"
            :key="4"
            v-if="currentStep === 4"
          />
          <HandleOperate
            :judge="getPostCondition"
            label="post"
            :key="5"
            v-if="currentStep === 5"
          />
        </div>
      </div>
      <div class="drawer-footer">
        <VerifyApplyForm
          v-if="showVerifyApplyForm"
          :queryType="queryType"
          class="verify-apply-form"
        />
        <div v-else class="drawer-footer-btns">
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
      </div>
    </el-drawer>
  </div>
</template>

<script>
import TimeLine from './TimeLine'
import TimeLineInstruction from './TimeLineInstruction'
import BasicInfoParam from './BasicInfoParam'
import BasicInfoFault from './BasicInfoFault'
import BasicInfoInstruction from './BasicInfoInstruction.vue'
import ConditionSetting from './ConditionSetting.vue'
import HandleOperate from './HandleOperate'
import store from 'store/store'
import { mapState } from 'vuex'
import WatchRule from 'api/sat-basic/WatchRuleModel'
import VerifyApplyForm from './VerifyApplyForm'
import SatelliteUnit from 'api/sat-basic/SatelliteUnit'

export default {
  components: {
    TimeLine,
    TimeLineInstruction,
    BasicInfoParam,
    BasicInfoFault,
    BasicInfoInstruction,
    ConditionSetting,
    HandleOperate,
    VerifyApplyForm,
  },
  data() {
    return {
      drawerVisible: false,
      loading: false,
      description: '',
      unitIdOptions: [],
    }
  },
  computed: {
    ...mapState({
      activeTab: (state) => state.faultManagement.activeTab,
      currentStep: (state) => state.faultManagement.currentStep,
      flowMainData: (state) => state.faultManagement.flowMainData,
      readonly: (state) => state.faultManagement.readonly,
    }),
    queryType() {
      return Object.values(this.flowMainData)[0]['queryType']
    },
    showVerifyApplyForm() {
      const { applyStatus, queryType } = Object.values(this.flowMainData)[0] || {}
      // 处于校对中和审核中，且tab属于待处理和我发起的，显示form
      return [1, 3].includes(applyStatus) && [1, 3].includes(queryType)
    },
    stepCount() {
      if (Object.values(this.flowMainData).length === 2) {
        return 5
      } else {
        return 3
      }
    },
    getPreJudge() {
      return Object.values(this.flowMainData)[0]
    },
    getPreCondition() {
      return Object.values(this.flowMainData)[0]
    },
    getPostCondition() {
      return Object.values(this.flowMainData)[1]
    },
    // 指令私有/公共判
    getInsTab() {
      return ['21', '31', '41', '51'].includes(Object.keys(this.flowMainData)[0])
    },
    // 参数规则
    getParamTab() {
      return ['101'].includes(Object.keys(this.flowMainData)[0])
    },
    // 故障预案
    getFaultTab() {
      return ['201'].includes(Object.keys(this.flowMainData)[0])
    },
  },
  // created() {},
  mounted() {
    this.$EventBus.$on('showApplication', (isOpen) => {
      // 获取规则列表
      this.getRuleTypeList()
      // 获取卫星部件列表
      this.getUnitQueryList()
      this.drawerVisible = isOpen
      store.commit('faultManagement/SET_DRAWER_VISIBLE', isOpen)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('showApplication')
  },
  methods: {
    async getUnitQueryList() {
      if (Object.values(this.flowMainData)[0]) {
        const { satelliteId } = Object.values(this.flowMainData)[0]
        const res = await SatelliteUnit.getUnitQueryList(satelliteId)
        if (res.data.status) {
          this.unitIdOptions = this.processTree(res.data.info)
        }
      }
    },
    processTree(tree) {
      function addParentIds(tree, parentIds = []) {
        for (const node of tree) {
          node.parentIds = [...parentIds, node.id]

          if (node.children && node.children.length > 0) {
            addParentIds(node.children, node.parentIds)
          }
        }
      }
      addParentIds(tree)
      return tree
    },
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
      if (this.readonly) {
        this.drawerVisible = false
        store.commit('faultManagement/SET_DRAWER_VISIBLE', false)
        return
      }
      this.$confirm('确认关闭？').then(() => {
        done()
        store.commit('faultManagement/SET_DRAWER_VISIBLE', false)
      })
    },
    drawerBefore() {
      if (this.readonly) {
        this.drawerVisible = false
        store.commit('faultManagement/SET_DRAWER_VISIBLE', false)
        return
      }
      this.$confirm('确认关闭？').then(() => {
        this.drawerVisible = false
        store.commit('faultManagement/SET_DRAWER_VISIBLE', false)
      })
    },
    async saveConfig() {
      this.loading = true
      let flow = Object.values(this.flowMainData)
      let promise = await WatchRule.saveOrUpdateList(flow)
      if (promise.data.status) {
        this.$message.success('提交成功')
        this.drawerVisible = false
        this.$EventBus.$emit('updateRuleList')
      }
      this.loading = false
    },
    /**
     * 获取规则列表
     */
    async getRuleTypeList() {
      let promise = await WatchRule.getRuleTypeList()
      if (promise.data.status) {
        let info = Object.freeze(promise.data.info)
        store.commit('faultManagement/SET_RULE_TYPE_LIST', info)

        // SET_CATEGORY_OPTIONS
        const categoryOptions = []
        Object.keys(info).forEach((e) => {
          let item = {
            label: e,
            value: e,
            children: [],
          }
          item.children = info[e].map((e) => {
            return {
              value: e.code,
              label: e.desc,
            }
          })
          categoryOptions.push(item)
        })
        store.commit(
          'faultManagement/SET_CATEGORY_OPTIONS',
          Object.freeze(categoryOptions)
        )

        // SET_CODE_PARAMSIZE_MAPS
        let codeParamSizeMaps = {}
        Object.values(info).forEach((e) => {
          e.forEach((item) => {
            codeParamSizeMaps[item.code] = item.components?.length || 0
          })
        })
        store.commit(
          'faultManagement/SET_CODE_PARAMSIZE_MAPS',
          Object.freeze(codeParamSizeMaps)
        )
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
      overflow-x: hidden;
      overflow-y: auto;
    }
    .drawer-body-right {
      height: calc(100% - 68px);
      padding-bottom: 56px;
      width: 568px;
      overflow: auto;
    }
  }
  .drawer-footer {
    position: absolute;
    width: 100%;
    height: 64px;
    bottom: 0px;
    .drawer-footer-btns {
      padding: 0 16px;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: flex-end;
    }
    .verify-apply-form {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 -2px 2px #eee;
      background-color: #fff;
    }
  }
}
</style>
