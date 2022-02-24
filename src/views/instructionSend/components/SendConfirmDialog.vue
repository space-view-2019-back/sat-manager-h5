<template>
  <el-dialog
    class="main-dialog"
    title="指令发送确认"
    :visible.sync="visible"
    width="40%">
    <el-form>
      <el-form-item label="任务类型:">
        <u-table
          :data="insList"
          :height="400"
          :border="false" size="small"
          show-body-overflow="tooltip"
          fit stripe beautifyTable>
          <u-table-column align="center" type="index" label="序号" width="55"/>
          <u-table-column align="center" label="指令名称" prop="name" min-width="80"/>
          <u-table-column align="center" label="指令内容" prop="contentBlock" min-width="80"/>
        </u-table>
      </el-form-item>

      <el-form-item label="是否切换地面站:" style="margin-top: 50px">
        <el-radio-group v-model="isChangeStation">
          <el-radio :label="true">切换</el-radio>
          <el-radio :label="false">不切换</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item v-if="isChangeStation" label="地面站:">
        <PlanStationSelect
          ref="planStationSelect"
          :plan-id="this.currentPlan.id"
          :satellite-id="this.satellite.id"/>
      </el-form-item>
    </el-form>

    <span slot="footer" class="dialog-footer">
      <el-button @click="visible = false" size="small">取 消</el-button>
      <el-button type="primary" @click="onSendConfirm" size="small">确定发送</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import PlanStationSelect from './PlanStationSelect'
import InstructionModel from 'api/sat-instruction/InstructionModel'

export default {
  components: { PlanStationSelect },
  data () {
    return {
      visible: false,
      type: null, // 1-盲发 2-添加序列
      insList: [],
      isChangeStation: false
    }
  },
  methods: {
    async showDialog (type, insList) {
      this.type = type
      this.insList = this.$objectUtil.deepClone(insList)
      this.isChangeStation = false
      await this.showInsContent()
      this.visible = true
    },
    async showInsContent () {
      let filterList = this.insList.filter(item => [1, 2].indexOf(item.type) !== -1)
      let idContentMap = {}
      if (this.$arrayUtil.isNotEmpty(filterList)) {
        let insIdList = filterList.map(item => item.id)
        let promise = await InstructionModel.showInsContent(insIdList)
        let contentList = promise.data.info
        contentList.forEach(item => {
          idContentMap[item.id] = item.contentBlock
        })
      }

      for (let ins of this.insList) {
        switch (ins.type) {
          case 1:
          case 2: {
            ins.contentBlock = idContentMap[ins.id]
            break
          }
          default: {
            ins.contentBlock = ins.content
          }
        }
      }
    },
    onSendConfirm () {
      let newStationId = this.$refs.planStationSelect ? this.$refs.planStationSelect.getNewStationId() : null
      switch (this.type) {
        case 1: {
          /* 指令盲发 */
          const current = this.insList[0]
          const type = current.type
          if ([1, 2].includes(type)) {
            this.$parent.sendInsDirectly(newStationId, current)
          } else if ([3, 4].includes(type)) {
            this.$parent.sendBlockDirectly(newStationId, current)
          }
        }
          break
        case 2:
          /* 添加序列 */
          this.$parent.insertInsList(newStationId)
          break
        default:
      }
      this.visible = false
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.instructionSend.satellite,
      currentPlan: state => state.instructionSend.currentPlan
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.main-dialog {
  /deep/ > .el-dialog__body {
    height: 800px;
  }
}
</style>
