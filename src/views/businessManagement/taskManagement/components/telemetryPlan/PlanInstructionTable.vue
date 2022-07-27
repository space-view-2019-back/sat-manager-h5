<template>
  <vxe-table
    ref="dataTable"
    :data="data"
    stripe
    show-overflow="tooltip"
    :height="600"
    :scroll-y="{gt: 30}"
    :row-config="{height:130}"
    empty-text="暂无数据...">
    <vxe-column title="序号" type="seq" width="60"/>
    <vxe-column title="指令名称" field="description" width="300" align="center"/>
    <vxe-column title="指令内容" field="content" width="340" align="center"/>
    <vxe-column title="发送进度" min-width="600" align="center">
      <template #default="{ row }">
        <InstructionSteps
          :key="row.id"
          :instruction="row"
        />
      </template>
    </vxe-column>
    <vxe-column title="操作" width="80" align="center">
      <template #default="{ row }">
        <el-button type="text" @click="removePlanIns(row.id)">删除</el-button>
      </template>
    </vxe-column>
  </vxe-table>
</template>

<script>
import TelemetryPlanModel from '@/api/sat-basic/TelemetryPlanModel'
import InstructionSteps from './InstructionSteps'

export default {
  components: {
    InstructionSteps
  },
  props: {
    data: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  methods: {
    /**
     * 删除圈次指令
     */
    async removePlanIns (id) {
      let promise = await TelemetryPlanModel.removePlanIns(id)
      if (promise.data.status) {
        this.$toastUtil.showSuccessMessage('圈次指令删除成功!')
        this.$emit('refreshData')
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>

</style>
