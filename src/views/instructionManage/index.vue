<template>
  <!--  指令模板管理-->
  <div class="instruction-manage-container">
    <pageHeader :type="type" @changeType="changeType" @editDetail="editDetail"/>
    <div class="instruction-manage-table">
      <common-table
        :height="getTableHeight"
        :is-show-selection="false"
        :loading="loading"
        :table-column="tableColumn"
        :table-config="tableConfig"
        :table-data="getTableData"
        @optionEvent="optionEvent"
      ></common-table>
    </div>

    <!--    <instruction-tem-dialog/>-->
    <!--    <instruction-block-dialog/>-->
    <el-dialog
      :title="modelNameList[temType] + '详情'"
      :visible.sync="isVisible"
      width="60%">
      <div class="modal-main">
        <instruction-detail v-if="temType === 1" :from="dataForm"/>
        <instruction-block-detail v-if="temType === 2" :from="dataForm"/>
        <instruction-data-detail v-if="temType === 3" :from="dataForm"/>
        <data-block-content-template-detail v-if="temType === 4" :from="dataForm"/>
      </div>
    </el-dialog>
    <el-dialog
      :modal-append-to-body="true"
      :title="modelNameList[editType] + '编辑'"
      :visible.sync="editVisible"
      width="60%">
      <div class="modal-main">
        <instruction-tem-dialog
          v-if="editType === 1"
          :data="dataBlockData"
          :satellite-list="satelliteList"
          :select-form="selectForm"
          @showModel="showModel"
          @successFun="successFun"
        />
        <instruction-block-dialog
          v-if="editType === 2"
          :data="dataBlockData"
          :satellite-list="satelliteList"
          :select-form="selectForm"
          @showModel="showModel"
          @successFun="successFun"
        />
        <instruction-data-dialog
          v-if="editType === 3"
          :data="dataBlockData"
          :data-table="dataBlockTable"
          :satellite-list="satelliteList"
          :select-form="selectForm"
          @showModel="showModel"
          @successFun="successFun"/>
        <data-block-content-template-dialog
          v-if="editType === 4"
          :data="dataBlockData"
          :satellite-list="satelliteList"
          @successFun="successFun"
        />
      </div>
    </el-dialog>
    <el-dialog
      :visible.sync="tableVisible"
      title="选择模板"
      width="60%">
      <div class="modal-main">
        <common-table
          :is-show-selection="false"
          :table-column="dataBlockColumn"
          :table-config="selectConfig"
          :table-data="dataTable"
          @optionEvent="optionEvent"
        ></common-table>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import pageHeader from './components/PageHeader'
import CommonTable from 'views/missionPlanning/components/imagingPlanning/CommonTable'
import InstructionTemDialog from './components/InstructionTemDialog'
import InstructionBlockDialog from './components/InstructionBlockDialog'
import heightMinix from 'utils/heightMinix'
import instructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'
import InstructionDataDetail from './components/InstructionDataDetail'
import InstructionBlockDetail from './components/InstructionBlockDetail'
import InstructionDetail from './components/InstructionDetail'
import DataBlockContentTemplateDetail from './components/DataBlockContentTemplateDetail'
import InstructionDataDialog from './components/InstructionDataDialog'
import DataBlockContentTemplateDialog from './components/DataBlockContentTemplateDialog'
import { cloneDeep } from 'lodash'
import SatelliteModel from 'api/sat-satellite/SatelliteModel'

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
    label: '模板名称',
    prop: 'name'
  }, {
    label: '模板描述',
    prop: 'description'
  }]
const modelNameList = ['', '指令模板', '指令块模板', '数据块模板', '数据块数据域模板']
export default {
  name: 'index',
  mixins: [heightMinix],
  data () {
    return {
      tableConfig: [
        {
          label: '详情',
          type: 'text',
          event: 'detailFun'
        }, {
          label: '编辑',
          type: 'text',
          event: 'editFun'
        }, {
          label: '删除',
          type: 'text',
          event: 'delFun'
        }],
      selectConfig: [
        {
          label: '选择',
          type: 'text',
          event: 'selectFun'
        }
      ],
      dataBlockColumn: dataBlockColumn,
      tableTable: [],
      tableColumn: instructionColumn,
      temType: 1,
      isVisible: false,
      editVisible: false,
      tableVisible: false,
      dataForm: {},
      loading: false,
      modelNameList: modelNameList,
      editType: 1,
      instructionTable: [],
      // 选择模板数组
      dataTable: [],
      // 卫星数据块数据域模板
      dataBlockTable: [],
      blockData: [],
      selectForm: {},
      dataTemTable: [],
      dataBlockData: {},
      // 卫星列表
      satelliteList: [],
      satelliteId: null,
      params: null,
      type: 1,
      // 是否第一次加载数据
      isLoaderOne: true
    }
  },
  computed: {
    getTableHeight () {
      console.log(this.innerHeight)
      return this.innerHeight - 140
    },
    getTableData () {
      switch (this.temType) {
        case 1:
          return this.instructionTable
        case 2:
          return this.blockData
        case 3:
          return this.dataTemTable
        case 4:
          return this.dataBlockTable
        default:
          return []
      }
    }
  },
  mounted () {
    this.gatData()
  },
  methods: {
    async gatData () {
      // 获取卫星列表
      const satelliteRes = await SatelliteModel.querySatelliteGroup()
      if (satelliteRes.data.status) {
        const { data: { info } } = satelliteRes
        const arr = []
        for (const key in info) {
          if (Object.prototype.hasOwnProperty.call(info, key)) {
            const obj = {
              name: key,
              options: info[key]
            }
            arr.push(obj)
          }
        }
        this.satelliteList = arr
      }
    },
    changeType ({
      value,
      form,
      type
    }) {
      if (type === 'temType') {
        this.temType = value
      }
      this.params = form
      this.satelliteId = form.satelliteId
      this.getListData(value, form)
    },
    async getListData (value, form) {
      this.loading = true
      // if (this.isLoaderOne) {
      //   await this.getInstructionTem(form)
      //   await this.getInstructionBlockTem(form)
      //   await this.getDataBlockTemplateDetails(form)
      //   await this.getDataBlockContentTemplateDetails(form)
      //   this.isLoaderOne = false
      // } else {
      switch (value) {
        case 1:
          this.tableColumn = instructionColumn
          // await this.getInstructionTem(form)
          break
        case 2:
          this.tableColumn = dataBlockColumn
          // await this.getInstructionBlockTem(form)
          break
        case 3:
          this.tableColumn = dataBlockColumn
          // await this.getDataBlockTemplateDetails(form)
          break
        case 4:
          this.tableColumn = dataBlockColumn
          // await this.getDataBlockContentTemplateDetails(form)
          // }
      }

      await this.getInstructionTem(form)
      await this.getInstructionBlockTem(form)
      await this.getDataBlockTemplateDetails(form)
      await this.getDataBlockContentTemplateDetails(form)
      this.loading = false
    },
    // 获取卫星数据块模板
    async getDataBlockTemplateDetails ({ satelliteId }) {
      const res = await instructionTemplateModel.getDataBlockTemplateDetails(satelliteId)
      const { data: { info } } = res
      this.dataTemTable = info
    },
    // 获取指令模板
    async getInstructionTem ({
      satelliteId,
      templateType
    }) {
      const res = await instructionTemplateModel.getInstructionTemplateDetails(satelliteId, templateType)
      const { data: { info } } = res
      this.instructionTable = info
    },
    // 获取卫星指令块模板
    async getInstructionBlockTem ({ satelliteId }) {
      const res = await instructionTemplateModel.getInstructionBlockTemplateDetails(satelliteId)
      const { data: { info } } = res
      this.blockData = info
    },
    // 获取卫星数据块数据域模板
    async getDataBlockContentTemplateDetails ({ satelliteId }) {
      const res = await instructionTemplateModel.getDataBlockContentTemplateDetails(satelliteId)
      const { data: { info } } = res
      this.dataBlockTable = info
    },
    // 需求列表操作时事件 row当前行数据 index 当前行index列
    optionEvent ({
      event,
      row,
      index
    }) {
      this[event]({
        row,
        index
      })
    },
    // 详情
    detailFun ({
      row,
      index
    }) {
      this.isVisible = true
      this.$nextTick(() => {
        this.dataForm = cloneDeep(row)
      })
    },
    // 编辑
    editFun ({
      row,
      index
    }) {
      this.editType = this.temType
      this.dataBlockData = row
      this.editVisible = true
    },
    // 删除
    delFun ({
      row,
      index
    }) {
      const { id } = row
      this.$confirm('是否确认删除?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const res = await instructionTemplateModel.removeTemplate({
          type: this.temType,
          id
        })
        const { data: { status } } = res
        if (status) {
          this.$message.success('删除成功')
          this.tableTable.splice(index, 1)
        }
      }).catch(() => {})
    },
    // 新增编辑
    editDetail ({ type }) {
      this.dataBlockData = {
        satelliteId: this.satelliteId
      }
      this.editType = type
      this.editVisible = true
    },
    // 弹框选择模板
    showModel (type) {
      // console.log(type)
      switch (type) {
        case 1:
          this.dataTable = this.blockData
          break
        case 2:
          this.dataTable = this.dataTemTable
          break
        default:
          this.dataTable = this.dataBlockTable
      }
      this.tableVisible = true
    },
    // 弹窗选择
    selectFun ({ row }) {
      this.selectForm = row
      this.tableVisible = false
    },
    successFun () {
      this.type = this.temType = this.editType
      this.getListData(this.temType, this.params)
      this.editVisible = false
    }
  },
  components: {
    pageHeader,
    CommonTable,
    InstructionTemDialog,
    InstructionDataDetail,
    InstructionBlockDialog,
    InstructionDataDialog,
    InstructionBlockDetail,
    InstructionDetail,
    DataBlockContentTemplateDetail,
    DataBlockContentTemplateDialog
  }
}
</script>

<style lang="scss" scoped>
.instruction-manage-container {
  .instruction-manage-table {
    background-color: #FFFFFF;
    padding: 5px;
  }

  .modal-main {
    max-height: 620px;
    overflow-y: scroll;
  }
}
</style>
