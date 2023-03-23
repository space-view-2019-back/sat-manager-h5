<template>
  <el-steps
    align-center
    :active="currentActive"
    finish-status="success"
    :process-status="processStatus">
    <el-step
      v-for="step in stepInfos"
      :key="step.title"
      :title="step.title"
      :description="step.description"/>
  </el-steps>
</template>

<script>
import enums from '../../enums/enums'

export default {
  props: {
    instruction: {
      type: Object
    }
  },
  data () {
    return {
      enums: enums,
      currentActive: 0,
      processStatus: 'success',
      stepInfos: [{
        title: '等待处理',
        description: '',
        initDescription: '指令等待上注中'
      }, {
        title: '指令前判',
        description: '',
        initDescription: '判断指令是否符合上注条件'
      }, {
        title: '指令发送',
        description: '',
        initDescription: '发送指令到地面站'
      }, {
        title: '指令后判',
        description: '',
        initDescription: '判断指令星上是否反应正确'
      }, {
        title: '上注成功',
        description: '',
        initDescription: ''
      }]
    }
  },
  mounted () {
    this.updateStepInfos()
  },
  methods: {
    updateStepInfos () {
      let sendStatus = this.instruction.sendStatus
      let currentActive = Number(sendStatus.toString().substr(0, 1))
      let currentStatus = Number(sendStatus.toString().substr(1, 2))

      let statusMap = {
        1: 'wait',
        2: 'process',
        3: 'success',
        4: 'error'
      }
      this.processStatus = statusMap[currentStatus]

      /* 对41 51 52 53发送状态特殊处理 */
      if (sendStatus === 41) {
        this.processStatus = 'success'
      }
      if ([51, 52, 53].includes(sendStatus)) {
        currentActive = currentActive - 1
        this.stepInfos[currentActive].title = '上注失败'
        this.processStatus = 'error'
      }
      this.currentActive = currentActive
      this.stepInfos[currentActive].description = this.instruction.sendDesc

      /* 当前进行到哪一步这一步之前的所有步骤都设置为成功 */
      for (let i = 0; i < this.currentActive; i++) {
        this.stepInfos[i].description = this.stepInfos[i].initDescription
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-step__icon {
  width: 24px;
  height: 24px;
}

::v-deep .el-step__title {
  font-size: 13px;
}

::v-deep .el-step__description {
  font-size: 10px;
}
</style>
