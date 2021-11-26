<template>
  <!--  指令模板管理-->
  <div class="instruction-manage-container">
    <pageHeader />
    <div class="instruction-manage-table">
      <common-table
        :is-show-selection="true"
        :table-column="instructionColumn"
        :table-config="tableConfig"
        :table-data="tableTable"
        :height="getTableHeight"
      ></common-table>
    </div>

    <instruction-tem-dialog />
    <instruction-block-dialog />
  </div>
</template>

<script>
import pageHeader from './components/PageHeader'
import CommonTable from 'views/missionPlanning/components/imagingPlanning/CommonTable'
import InstructionTemDialog from './components/InstructionTemDialog'
import InstructionBlockDialog from './components/InstructionBlockDialog'
import heightMinix from 'utils/heightMinix'

export default {
  name: 'index',
  mixins: [heightMinix],
  data () {
    return {
      tableConfig: [
        {
          label: '删除目标',
          type: 'text',
          event: 'delTargetFun'
        }, {
          label: '添加需求',
          type: 'text',
          event: 'addTargetFun'
        }],
      tableTable: [],
      tableColumn: [
        {
          label: '模板名称',
          prop: 'targetArea',
          width: 120
        }, {
          label: '模板描述',
          prop: 'type'
        }],
      instructionColumn: [
        {
          label: '任务类型',
          prop: 'targetArea',
          width: 120
        }, {
          label: '模板名称',
          prop: 'type'
        }, {
          label: '模板描述',
          prop: 'type'
        }, {
          label: '创建人',
          prop: 'type'
        }, {
          label: '创建时间',
          prop: 'type'
        }, {
          label: '修改人',
          prop: 'type'
        }, {
          label: '修改时间',
          prop: 'type'
        }]
    }
  },
  computed: {
    getTableHeight () {
      console.log(this.innerHeight)
      return this.innerHeight - 140
    }
  },
  components: {
    pageHeader,
    CommonTable,
    InstructionTemDialog,
    InstructionBlockDialog
  }
}
</script>

<style lang="scss" scoped>
.instruction-manage-container {
  .instruction-manage-table {
    background-color: #FFFFFF;
    padding: 5px;
  }
}
</style>
