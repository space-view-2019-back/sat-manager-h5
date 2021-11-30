<template>
  <!--  指令模板管理-->
  <div class="instruction-manage-container">
    <pageHeader @changeType="changeType"/>
    <div class="instruction-manage-table">
      <common-table
        :height="getTableHeight"
        :is-show-selection="true"
        :table-column="tableColumn"
        :table-config="tableConfig"
        :table-data="tableTable"
      ></common-table>
    </div>

    <instruction-tem-dialog/>
    <instruction-block-dialog/>
  </div>
</template>

<script>
import pageHeader from './components/PageHeader'
import CommonTable from 'views/missionPlanning/components/imagingPlanning/CommonTable'
import InstructionTemDialog from './components/InstructionTemDialog'
import InstructionBlockDialog from './components/InstructionBlockDialog'
import heightMinix from 'utils/heightMinix'
import instructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'

const instructionColumn = [
  {
    label: '任务类型',
    width: 120,
    render (row) {
      if (row?.type === 1) {
        return '数传'
      } else if (row?.type === 2) {
        return '成像'
      } else {
        return '其它'
      }
    }
  }, {
    label: '模板名称',
    prop: 'name'
  }, {
    label: '模板描述',
    prop: 'description'
  }, {
    label: '创建人',
    render (row) {
      return row.createUser?.nickname || '无'
    }
  }, {
    label: '创建时间',
    prop: 'createTime'
  }, {
    label: '修改人',
    render (row) {
      return row.updateUser?.nickname || '无'
    }
  }, {
    label: '修改时间',
    prop: 'updateTime'
  }]
const dataBlockColumn = [
  {
    label: '任务类型',
    width: 120,
    render (row) {
      if (row?.type === 1) {
        return '数传'
      } else if (row?.type === 2) {
        return '成像'
      } else {
        return '其它'
      }
    }
  }, {
    label: '模板名称',
    prop: 'name'
  }, {
    label: '模板描述',
    prop: 'description'
  }]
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
      tableColumn: instructionColumn
    }
  },
  computed: {
    getTableHeight () {
      console.log(this.innerHeight)
      return this.innerHeight - 140
    }
  },
  methods: {
    changeType ({
      value,
      form
    }) {
      switch (value) {
        case 0:
          this.tableColumn = instructionColumn
          this.getInstructionTem(form)
          break
        case 1:
          this.tableColumn = dataBlockColumn
          this.getInstructionBlockTem(form)
          break
        case 2:
          this.tableColumn = dataBlockColumn
          this.getDataBlockTemplateDetails(form)
      }
    },
    // 获取卫星数据块模板
    async getDataBlockTemplateDetails ({ satelliteId }) {
      const res = await instructionTemplateModel.getDataBlockTemplateDetails(satelliteId)
      const { data: { info } } = res
      this.tableTable = info
    },
    // 获取指令模板
    async getInstructionTem ({
      satelliteId,
      templateType
    }) {
      const res = await instructionTemplateModel.getInstructionTemplateDetails(satelliteId, templateType)
      const { data: { info } } = res
      this.tableTable = info
    },
    // 获取卫星指令块模板
    async getInstructionBlockTem ({ satelliteId }) {
      const res = await instructionTemplateModel.getInstructionBlockTemplateDetails(satelliteId)
      const { data: { info } } = res
      this.tableTable = info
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
