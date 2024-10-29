<template>
  <el-dialog v-if="satellite" title="任务指令添加" :visible.sync="isVisible">
    <el-form ref="form" label-width="80px">
      <el-form-item label="圈次选择">
        <el-button type="text" @click="openPlanSelectPage">
          {{ selectedPlan ? selectedPlan.code : '圈次选择' }}
        </el-button>
      </el-form-item>
      <el-form-item label="指令内容">
        <u-table
          :data="planInstructions"
          stripe
          empty-text="暂无数据..."
          size="small"
          beautifyTable
          :border="false"
          show-body-overflow="tooltip"
          style="width: 100%"
        >
          <u-table-column label="序号" align="center" type="index" width="50" />
          <u-table-column
            label="指令类型"
            align="center"
            prop="instructionTypeDesc"
            width="85"
          />
          <u-table-column
            label="指令描述"
            align="center"
            prop="description"
            min-width="100"
          />
          <u-table-column
            label="指令内容"
            align="center"
            prop="content"
            min-width="180"
          />
        </u-table>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSaveConfirmed">确认添加</el-button>
        <el-button @click="closeDialog">取消</el-button>
      </el-form-item>
    </el-form>

    <plan-select-page
      ref="planSelectPage"
      :satelliteId="String(satellite.id)"
      :missionType="1"
      :can-select-passed="false"
      @onPlanSelected="onPlanSelected"
    />
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import PlanSelectPage from '@/components/PlanSelectPage'
import TelemetryPlanModel from '../../../api/sat-basic/TelemetryPlanModel'
import store from 'store/store'

export default {
  components: { PlanSelectPage },
  data() {
    return {
      isVisible: false,
      selectedPlan: null,
      planInstructions: null,
    }
  },
  methods: {
    openDialog(planInstructions) {
      this.isVisible = true
      this.selectedPlan = null
      this.planInstructions = planInstructions
    },
    closeDialog() {
      this.isVisible = false
      this.planInstructions = null
    },
    openPlanSelectPage() {
      this.$refs.planSelectPage.openPlanSelectPage()
    },
    onPlanSelected(plan) {
      this.selectedPlan = plan
      this.$toastUtil.showSuccessMessage('测控圈次选择成功！')
    },
    async onSaveConfirmed() {
      if (!this.selectedPlan) {
        return this.$toastUtil.showErrorMessage('请先选择测控圈次！')
      }

      /* 设置圈次id */
      for (let planIns of this.planInstructions) {
        planIns.telemetryPlanId = this.selectedPlan.id
      }
      await TelemetryPlanModel.saveOrUpdateBatchPlanIns({
        telemetryPlanId: this.selectedPlan.id,
        instructionList: this.planInstructions,
      })
      this.$toastUtil.showSuccessMessage('圈次指令添加成功！！')
      store.commit('instructionGenerator/SET_IS_CHECK', false)
      store.commit('instructionGenerator/SET_IS_REJECT', false)
      this.closeDialog()
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.instructionGenerator.satellite,
    }),
  },
}
</script>

<style rel="stylesheet/scss" lang="scss"></style>
