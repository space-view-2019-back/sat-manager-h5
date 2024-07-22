<template>
  <div class="">
    <el-dialog
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      append-to-body
      title="指令"
      width="50%"
    >
      <div style="display: flex; margin-bottom: 10px">
        <el-input
          v-model="value"
          placeholder="筛选条件"
          style="width: 200px; margin-right: 10px"
        ></el-input>
        <el-button @click="filterIndirectInstruction">搜索</el-button>
      </div>
      <u-table ref="plTable" size="small" :max-height="280" border use-virtual>
        <u-table-column label="序号" type="index" width="50" />
        <u-table-column label="指令分类" prop="category" />
        <u-table-column label="代码" prop="code" />
        <u-table-column label="指令名称" prop="name" />
        <u-table-column label="指令内容" prop="content" />
        <el-table-column label="操作">
          <template slot-scope="{ row }">
            <el-button type="text" @click="changeRow(row)">确认</el-button>
          </template>
        </el-table-column>
      </u-table>
    </el-dialog>
  </div>
</template>

<script>
import InstructionModel from 'api/sat-instruction/InstructionModel'
import { cloneDeep } from 'lodash'
export default {
  props: {},
  data() {
    return {
      dialogVisible: false,
      satelliteId: '',
      // 所有数据
      oldTable: [],
      value: '',
      dataRow: {}
    }
  },
  methods: {
    changeRow(data) {
      this.$emit('instructionCode', { codeData: data, dataRow: this.dataRow })
      this.dialogVisible = false
    },
    // 指令分类筛选
    filterIndirectInstruction() {
      const data = this.value
      if (!data || data === '') {
        this.$refs.plTable.reloadData(this.oldTable)
      } else {
        const filterTable = this.oldTable.filter((v) => {
          return (
            v?.category?.includes(data) ||
            v?.code?.includes(data) ||
            v?.name?.includes(data) ||
            v?.content?.includes(data)
          )
        })
        this.$refs.plTable.reloadData(filterTable)
      }
    },
    async getInstructionList(satelliteId) {
      const res = await InstructionModel.getIndirectInstruction(satelliteId)
      const {
        data: { info, status },
      } = res
      if (status) {
        // this.dataTable = info
        this.oldTable = cloneDeep(info)
        this.$refs.plTable.reloadData(info)
      }
    },
    async openModal(row) {
      this.dataRow = row
      this.dialogVisible = true
      await this.getInstructionList(this.satelliteId)
    },
  },
  created() {
    this.$EventBus.$on('showInstructionCode', (data) => {
      this.dialogVisible = true
      this.satelliteId = data.satelliteId
      this.openModal(data.row)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('showInstructionCode')
  },
}
</script>

<style></style>
