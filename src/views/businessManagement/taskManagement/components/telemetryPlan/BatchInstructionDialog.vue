<template>
  <el-dialog
    top="6vh"
    title="批量新增指令"
    append-to-body
    custom-class="batch-ins-dialog"
    :visible.sync="isVisible"
    @closed="closed"
  >
    <el-form ref="formRef" :model="form" :rules="rules">
      <el-form-item label="数据内容" prop="instructions">
        <el-input
          type="textarea"
          v-model="form.instructions"
          :placeholder="placeholder"
          :rows="12"
          @input="handleInput"
        ></el-input>
      </el-form-item>
    </el-form>
    <vxe-table align="center" :data="tableData" max-height="50%" show-overflow>
      <vxe-column type="seq" width="60" title="序号"></vxe-column>
      <vxe-column field="instructionType" title="指令类型">
        <template #default="{ row }">
          {{ typeInstructionMaps[row.instructionType] }}
        </template>
      </vxe-column>
      <vxe-column field="description" title="指令名称"></vxe-column>
      <vxe-column field="content" title="指令内容"></vxe-column>
    </vxe-table>
    <template #footer>
      <div>
        <el-button
          type="primary"
          size="small"
          @click="submit('formRef')"
          :loading="loading"
          :disabled="loading"
        >
          确认
        </el-button>
        <el-button type="default" size="small" @click="isVisible = false">取消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import TelemetryPlanModel from 'api/sat-basic/TelemetryPlanModel'
import TelemetryFrameModel from 'api/sat-telemetry/TelemetryFrameModel'
import { cloneDeep } from 'lodash'

export default {
  components: {},
  data() {
    return {
      details: null,
      isVisible: false,
      placeholder:
        '数据块_20221025成像目标20' +
        '\n' +
        '03E040FF00B000011C13682A2890043ED67750BDB64BD0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA51B8' +
        '\n\n' +
        '指令块_成像任务模板 2022-10-24 14:15:10' +
        '\n' +
        '03E040FF0080AA00151367063E5653AAAA136708822C01006613670AE60F5503AA13670AE80D5503AA13670AEA0F99261313670AEC0D994C2613670AEE0F1100AA13670AEF0D1100AA13670AF80F3300AA13670B2F0D3300AA13670B302C01056613670B432C01006613670DB60F5503AA13670DB80D5503AA13670DBA0F99261313670DBC0D994C2613670DBE0F1100AA13670DBF0D1100AA13670DC80F3300AA13670DFF0D3300AA13670E002C010166AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4DDF',
      form: {
        instructions: '',
      },
      rules: {
        instructions: [
          {
            required: true,
            message: '请输入指令数据',
            trigger: ['blur', 'change'],
          },
        ],
      },
      tableData: [],
      timer: null,
      loading: false,
      instructionTypeMaps: {
        直接指令: 1,
        间接指令: 2,
        程控指令块: 3,
        指令块: 3,
        程控数据块: 4,
        数据块: 4,
      },
      typeInstructionMaps: {
        1: '直接指令',
        2: '间接指令',
        3: '程控指令块',
        4: '程控数据块',
      },
    }
  },
  methods: {
    showDialog(details) {
      if (this.details?.id !== details.id) {
        this.$refs.formRef?.resetFields()
        this.form.instructions = ''
        this.tableData = []
      }
      this.details = details
      this.isVisible = true
    },
    handleInput(value) {
      this.timer && clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        let newValue = value.replace(/\r+|\n+|_/g, '&')
        let valueArr = newValue.split('&')
        let tableData = []
        /* 匹配秒为小数的时间 */
        const reg = /([01]\d|2[0-3]):[0-5]\d:[0-5]\d\.\d?/
        for (let index = 0; index < valueArr.length - 1; index = index + 3) {
          let row = {}
          if (index % 3 === 0) {
            row.instructionType = this.instructionTypeMaps[valueArr[index]]
            let description = valueArr[index + 1]
            if (reg.test(description)) {
              row.description = description.split('.')[0]
            } else {
              row.description = description
            }
            row.content = valueArr[index + 2]
          }
          row.taskType = 1
          row.taskType = 1
          tableData.push(row)
        }
        this.tableData = tableData
      }, 500)
    },
    submit(formName) {
      this.$refs[formName].validate(async (valid) => {
        if (valid) {
          this.loading = true
          if (this.checkData(this.tableData)) {
            this.loading = false
            return
          }
          this.$emit('onBatchInsSelected', this.tableData)
        } else {
          console.log('error submit!!')
        }
      })
    },
    /**
     * 提交完成之后, 关闭并重置数据
     * status-true提交成功 status-false提交失败
     */
    resetDialog(status) {
      if (status) {
        this.$refs.formRef.resetFields()
        this.tableData = []
        this.isVisible = false
      }
      this.loading = false
    },
    /**
     * 校检数据，如果返回true校检失败
     */
    checkData(table) {
      let insSatelliteCode = '0' + this.satellite['instructionSatelliteCode']
      if (!table.length) {
        this.$toastUtil.showMessage(`指令列表为空`, 'error')
        return true
      }
      return table.some((e, index) => {
        if (!e.instructionType) {
          this.$toastUtil.showMessage(`第${index + 1}条自定义上注指令类型为空`, 'error')
          return true
        }

        let description = e.description.trim()
        if (!description) {
          this.$toastUtil.showMessage(`第${index + 1}条自定义上注指令名称为空`, 'error')
          return true
        }

        let content = e.content.replaceAll(/\s*/g, '')
        if (!content.startsWith(insSatelliteCode)) {
          this.$toastUtil.showMessage(
            `第${index + 1}条自定义上注指令格式错误，不以${insSatelliteCode}开头`,
            'error'
          )
          return true
        }
        if (content.length % 32 !== 0) {
          this.$toastUtil.showMessage(
            `第${index + 1}条自定义上注指令长度不正确，请检查长度`,
            'error'
          )
          return true
        }
      })
    },
    closed() {
      this.$refs.formRef.clearValidate()
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.taskManagement.satellite,
    }),
  },
}
</script>

<style lang="scss">
.batch-ins-dialog {
  .el-dialog__body {
    height: 70vh !important;
    padding: 0 20px 20px !important;
    overflow-y: scroll;
    .el-textarea textarea {
      max-height: calc(40vh - 110px);
    }
  }
  .el-dialog__footer {
    padding: 0 20px 10px;
  }
}
</style>
<style rel="stylesheet/scss" lang="scss" scoped>
/deep/.el-dialog {
  width: 80%;
}

.title {
  color: #303133;
  font-weight: bold;
  font-size: 16px;
}
</style>
