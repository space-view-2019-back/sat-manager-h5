<template>
  <div class="export-instruction-container">
    <el-dialog title="导出指令" :visible.sync="visible">
      <el-form :model="form" :rules="rules" ref="form" label-width="100px">
        <el-form-item label="导出格式" prop="format">
          <el-select size="small" v-model="form.format" placeholder="请选择">
            <el-option label="Excel 表格" value="excel"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="导出分组" prop="groupIdList">
          <el-select
            size="small"
            v-model="form.groupIdList"
            multiple
            placeholder="请选择"
            filterable
          >
            <el-option
              v-for="item in groupList"
              :label="item.groupInfo"
              :value="item.id"
              :key="item.id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="导出配置" prop="checkedList">
          <el-checkbox-group v-model="form.checkedList">
            <el-checkbox
              v-for="item in configList"
              :label="item.label"
              :key="item.label"
              name="type"
            >
              {{ item.name }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="visible = false" size="small">取 消</el-button>
        <el-button type="primary" size="small" @click="handleImport" :loading="loading">
          确 定
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import InstructionGroupModel from 'api/sat-basic/InstructionGroupModel'
import exportUtil from 'utils/exportUtil'
import { mapState } from 'vuex'
import moment from 'moment'

export default {
  data() {
    return {
      visible: false,
      loading: false,
      form: {
        format: 'excel',
        groupIdList: [],
        checkedList: [],
      },
      rules: {
        format: [{ required: true, message: '请选择添加方式', trigger: 'change' }],
        groupIdList: [{ required: true, message: '请选择指令分组', trigger: 'change' }],
        checkedList: [
          {
            type: 'array',
            required: true,
            message: '请至少选择一个',
            trigger: 'change',
          },
        ],
      },
      configList: [
        {
          label: 'satelliteName',
          name: '所属卫星',
        },
        {
          label: 'groupInfo',
          name: '指令分组',
        },
        {
          label: 'code',
          name: '指令代号',
        },
        {
          label: 'fileCode',
          name: '星上代号',
        },
        {
          label: 'typeDesc',
          name: '指令类型',
        },
        {
          label: 'name',
          name: '指令名称',
        },
        {
          label: 'content',
          name: '指令数据',
        },
        {
          label: 'statusDesc',
          name: '指令状态',
        },
        {
          label: 'updateInfoDTO:addUser',
          name: '创建人',
        },
        {
          label: 'updateInfoDTO:addTime',
          name: '创建时间',
        },
        {
          label: 'updateInfoDTO:applyUser',
          name: '审核人',
        },
        {
          label: 'updateInfoDTO:applyTime',
          name: '审核时间',
        },
        {
          label: 'updateInfoDTO:updateUser',
          name: '编辑人',
        },
        {
          label: 'updateInfoDTO:updateTime',
          name: '编辑时间',
        },
        {
          label: 'updateInfoDTO:verifyUser',
          name: '校对人',
        },
        {
          label: 'updateInfoDTO:verifyTime',
          name: '校对时间',
        },
      ],
    }
  },
  mounted() {
    this.$EventBus.$on('exportInstruction', () => {
      this.visible = true
    })
  },
  methods: {
    handleImport() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return
        const excelCfgList = this.getExcelCfgList()
        const reqUrl = 'sat-basic/instruction/getList'
        const reqPrams = JSON.stringify({
          groupIdList: this.form.groupIdList,
        })
        const fileName = `指令导出_${moment().format('yyyyMMDD_HHmmss_SSS')}`

        this.loading = true
        const promise = await InstructionGroupModel.importExcel(
          excelCfgList,
          reqUrl,
          reqPrams,
          fileName
        )
        this.loading = false
        exportUtil.exportExcel(promise.data, promise)
        this.visible = false
      })
    },
    /**
     * 获取excel配置
     */
    getExcelCfgList() {
      let excelCfgList = []
      if (this.form.format === 'excel') {
        /* excel导出 */
        this.configList.forEach((e) => {
          if (this.form.checkedList.includes(e.label)) {
            excelCfgList.push({
              name: e.name,
              fieldList: [e.label],
              joinType: 'EMPTY',
            })
          }
        })
      }
      return excelCfgList
    },
  },
  computed: {
    ...mapState({
      groupList: (state) => state.instructionManagement.groupList,
      satellite: (state) => state.commonState.satellite,
    }),
  },
  watch: {
    satellite: {
      immediate: true,
      async handler(newSat) {
        if (!newSat || !newSat.id) return
        this.form.groupIdList = []
        this.$nextTick(() => {
          this.$refs.form?.clearValidate()
        })
      },
    },
  },
  beforeDestroy() {
    this.$EventBus.$off('exportInstruction')
  },
}
</script>

<style lang="scss" scoped>
::v-deep .el-dialog {
  width: 45%;
  .el-dialog__body {
    padding: 10px 20px;
  }
  .el-select {
    width: 40%;
    .el-input {
      width: 100%;
    }
  }
  .el-input {
    width: 70%;
  }
}
</style>
