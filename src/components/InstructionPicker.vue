<template>
  <el-tabs
    v-loading="isLoading"
    element-loading-text="拼命加载中..."
    class="tab-container"
    tab-position="left"
    v-model="currentInsType"
    @tab-click="onCurrentInsTypeChange"
  >
    <el-tab-pane v-for="item in insTypes" :key="item" :name="item" :label="item">
      <el-card shadow="never" :body-style="{ padding: '0px' }">
        <!-- 指令搜索框 -->
        <div class="ins-search-container">
          <p>指令查询</p>
          <el-input
            v-model="searchContent"
            @input="queryInsListByName"
            placeholder="请输入指令名称"
          />
        </div>

        <!--  指令选择Table -->
        <u-table
          :data="insList"
          use-virtual
          beautifyTable
          stripe
          size="small"
          empty-text="暂无数据..."
          :excess-rows="0"
          :row-height="40"
          :border="false"
          :height="tableHeight"
          show-body-overflow="tooltip"
          class="ins-table"
        >
          <u-table-column label="指令代号" align="center" width="70">
            <template slot-scope="{ row }">
              <div v-text="row.code" @dblclick="onInsSelected(row)" />
            </template>
          </u-table-column>

          <u-table-column
            label="星上代号"
            prop="fileCode"
            align="center"
            width="70"
          ></u-table-column>

          <u-table-column label="指令名称" align="center" min-width="200">
            <template slot-scope="{ row }">
              <div
                v-text="row.name"
                :class="{ instructionDisabled: row.isDisable }"
                @dblclick="onInsSelected(row)"
              />
            </template>
          </u-table-column>

          <u-table-column
            v-if="isShowInsContent"
            label="指令数据 "
            align="center"
            min-width="100"
          >
            <template slot-scope="{ row }">
              <div v-text="row.content" @dblclick="onInsSelected(row)" />
            </template>
          </u-table-column>
          <!-- <u-table-column
            v-if="auth('manage', $route, satellite)"
            label="操作 "
            align="center"
            width="75"
          >
            <template slot-scope="{ row }">
              <el-popconfirm
                icon="el-icon-info"
                icon-color="red"
                title="确定禁用此指令？"
                @confirm="disableInstruction(row.id)"
              >
                <el-button slot="reference" type="danger" size="mini">禁用</el-button>
              </el-popconfirm>
            </template>
          </u-table-column> -->
        </u-table>
      </el-card>
    </el-tab-pane>

    <el-tab-pane
      style="padding: 15px"
      name="自定义注入数据"
      label="自定义注入数据"
      key="自定义注入数据"
    >
      <el-form label-width="75px" size="medium">
        <el-form-item label="数据类型:">
          <el-select v-model="dataBlock.type">
            <el-option :key="3" label="程控指令块" :value="3" />
            <el-option :key="4" label="程控数据块" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="数据描述:">
          <el-input size="medium" v-model="dataBlock.description"></el-input>
        </el-form-item>
        <el-form-item label="数据内容:">
          <el-input
            type="textarea"
            :rows="15"
            v-model="dataBlock.content"
            placeholder="请输入遥测注入数据，例如：03A240FF00B00004111099B69C90033FAD202FBE0511ADEF68191099B775F002000000010C02AAAAAAAA191099B779F00501030303AAAAAAAAAAAA191099B77DF0060101090AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA447B"
          />
        </el-form-item>
      </el-form>
      <div style="float: right">
        <el-button type="primary" size="small" @click="addDataBlock">确认添加</el-button>
      </div>
    </el-tab-pane>

    <el-tab-pane
      v-if="auth('manage', $route, satellite)"
      style="padding: 15px"
      name="添加自定义指令"
      label="添加自定义指令"
      key="添加自定义指令"
    >
      <el-form
        ref="ruleForm"
        :model="customIns"
        :rules="rules"
        label-width="85px"
        size="medium"
      >
        <el-form-item label="指令类型:" prop="type">
          <el-select v-model="customIns.type">
            <el-option :key="1" label="直接指令" :value="1" />
            <el-option :key="2" label="间接指令" :value="2" />
            <el-option :key="3" label="程控指令块" :value="3" />
            <el-option :key="4" label="程控数据块" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="指令分组:" prop="category">
          <el-select
            v-model="customIns.category"
            filterable
            allow-create
            default-first-option
            placeholder="请选择指令分组"
          >
            <el-option
              v-for="item in customIns.categoryOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="指令代号:" prop="code">
          <el-input
            size="medium"
            placeholder="请输入指令代号，例如 C010"
            v-model="customIns.code"
          />
        </el-form-item>
        <el-form-item label="指令名称:" prop="name">
          <el-input
            size="medium"
            placeholder="请输入指令名称，例如 测控发射机开"
            v-model="customIns.name"
          />
        </el-form-item>
        <el-form-item label="指令内容:" prop="content">
          <el-input
            type="textarea"
            :rows="10"
            v-model="customIns.content"
            placeholder="请输入指令内容,例如 0B0AAAAA"
          />
        </el-form-item>
      </el-form>
      <div style="float: right">
        <el-button type="primary" size="small" @click="addInstruction">
          添加指令
        </el-button>
      </div>
    </el-tab-pane>

    <!-- 批量添加指令 -->
    <el-tab-pane
      v-if="auth('manage', $route, satellite)"
      style="padding: 15px"
      class="batch-ins-pane"
      name="批量添加指令"
      label="批量添加指令"
      key="批量添加指令"
    >
      <div class="batch-ins-pane-scroll">
        <el-form size="medium" ref="formRef" :model="batchInsForm" :rules="rules">
          <el-form-item label="数据内容" prop="instructions">
            <el-input
              type="textarea"
              v-model="batchInsForm.instructions"
              :placeholder="placeholder"
              @input="handleInput"
              :rows="6"
              :autosize="{ minRows: 2, maxRows: 7 }"
            ></el-input>
            <!-- :resize="true" :autosize="{ minRows: 2, maxRows: 8, }" -->
          </el-form-item>
        </el-form>
        <vxe-table
          align="center"
          :data="tableData"
          max-height="50%"
          show-overflow
          style="margin-bottom: 15px"
        >
          <vxe-column type="seq" width="60" title="序号"></vxe-column>
          <vxe-column field="instructionType" width="100" title="指令类型">
            <template #default="{ row }">
              {{ typeInstructionMaps[row.instructionType] }}
            </template>
          </vxe-column>
          <vxe-column field="description" title="指令名称"></vxe-column>
          <vxe-column field="content" title="指令内容"></vxe-column>
        </vxe-table>
      </div>
      <div style="float: right">
        <el-button type="primary" size="small" @click="addBatchInstruction">
          添加指令
        </el-button>
      </div>
    </el-tab-pane>
  </el-tabs>
</template>

<script>
import { mapState } from 'vuex'
import InstructionModel from 'api/sat-instruction/InstructionModel'
import authMixin from '@/mixins/authMixin'

export default {
  mixins: [authMixin],
  props: {
    satelliteId: {
      type: String,
    },
    isShowInsContent: {
      type: Boolean,
      default: false,
    },
    tableHeight: {
      type: Number,
      default: 200,
    },
  },
  data() {
    const checkContent = (rule, value, callback) => {
      if (!value) {
        return callback(new Error('请输入指令内容'))
      }
      const reg = /^[0-9A-F]+$/
      if (reg.test(value)) {
        callback()
      } else {
        callback(new Error('只能为16进制数字，A-F需大写，不能包含空格、换行等特殊字符'))
      }
    }
    return {
      isLoading: false,
      /* 指令类型Arr */
      insTypes: [],
      /* key-指令类型 value-指令Arr 的Map */
      insTypeInsListMap: {},
      /* 当前选择的指令类型 */
      currentInsType: '',
      /* 搜索的指令内容 */
      searchContent: '',
      /* 当前展示指令列表 */
      insList: [],
      /* 自定义遥测注入数据 */
      dataBlock: {
        description: '',
        type: 3,
        content: '',
      },
      /* 自定义指令 */
      customIns: {
        categoryOptions: [],
        category: '',
        code: '',
        name: '',
        type: 2,
        content: '',
      },

      /* 批量指令参数↓↓↓ */
      placeholder:
        '数据块_20221025成像目标20' +
        '\n' +
        '03E040FF00B000011C13682AAAA...AAA51B8' +
        '\n\n' +
        '指令块_成像任务模板 2022-10-24 14:15:10' +
        '\n' +
        '03E040FF00B000011C1368D0AAA...AAA51B8',
      batchInsForm: {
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
      rules: {
        type: [{ required: true, message: '请选择指令类型', trigger: 'change' }],
        category: [{ required: true, message: '请选择指令分组', trigger: 'change' }],
        code: [{ required: true, message: '请输入指令代号', trigger: 'blur' }],
        name: [{ required: true, message: '请输入指令名称', trigger: 'blur' }],
        content: [{ required: true, validator: checkContent, trigger: 'blur' }],
      },
    }
  },
  methods: {
    /**
     * 根据卫星ID获取指令组
     */
    async getInstructionGroup(jumpToFirst = true) {
      this.isLoading = true
      let res = await InstructionModel.queryInstructionGroupBySatelliteId(
        this.satelliteId
      )
      let result = res.data
      if (!result.status) {
        this.$toastUtil.showMessage(`获取指令信息失败,原因${result.msg}`, '')
        return
      }
      this.insTypeInsListMap = result.info
      this.insTypes = Object.keys(this.insTypeInsListMap)

      /* 判断是否要跳到首个tab */
      if (jumpToFirst) {
        this.currentInsType = this.insTypes[0]
      }
      this.onCurrentInsTypeChange()
      this.initCategoryOptions()
      this.isLoading = false
    },
    /**
     * 初始化指令分类
     */
    initCategoryOptions() {
      this.customIns.categoryOptions = []
      this.insTypes.forEach((insType) => {
        this.customIns.categoryOptions.push({
          label: insType,
          value: insType,
        })
      })
    },
    /**
     * 指令类型Tab Change时触发
     */
    onCurrentInsTypeChange() {
      this.insList = this.insTypeInsListMap[this.currentInsType]
    },
    /**
     * 根据指令名称搜索指令
     */
    queryInsListByName() {
      let insName = this.searchContent
      if (!insName) {
        this.insList = this.insTypeInsListMap[this.currentInsType]
        return
      }
      let results = []
      Object.values(this.insTypeInsListMap).forEach((insList) => {
        results = results.concat(
          insList.filter((ins) => {
            console.log(ins, 'ins----')
            return (
              ins.name.indexOf(insName) !== -1 ||
              ins.code.includes(insName) ||
              ins.fileCode.includes(insName)
            )
          })
        )
      })
      this.insList = results
    },
    /**
     * 添加自定义注入数据
     */
    addDataBlock() {
      let content = this.dataBlock.content.replaceAll(/\s*/g, '')
      let insSatelliteCode = '0' + this.satellite['instructionSatelliteCode']
      if (!content.startsWith(insSatelliteCode)) {
        this.$toastUtil.showMessage(
          `自定义上注数据格式错误，不以${insSatelliteCode}开头,`,
          'error'
        )
        return
      }
      if (content.length % 32 !== 0) {
        this.$toastUtil.showMessage('自定义上注数据长度不正确，请检查长度,', 'error')
        return
      }
      let ins = {
        code: 'Block',
        name: this.dataBlock.description,
        content: content,
        type: this.dataBlock.type,
        instructionSendType: true,
        uuid: this.$fun.getUUID(),
      }
      this.onInsSelected(ins)
      this.$toastUtil.showMessage('自定义上注数据添加成功,', 'success')
      this.dataBlock.description = ''
      this.dataBlock.content = ''
      this.dataBlock.type = 3
    },
    /**
     * 添加自定义指令
     */
    addInstruction() {
      this.$refs.ruleForm.validate(async (valid) => {
        if (valid) {
          let insContent = this.customIns.content
          insContent = insContent.replaceAll(/\s*/g, '')
          if (insContent.length % 8 !== 0) {
            this.$toastUtil.showErrorMessage('自定义指令长度错误')
            return
          }

          this.customIns.isDisable = false
          this.customIns.satelliteId = this.satelliteId
          this.customIns.content = insContent.toUpperCase()
          this.customIns.code = this.customIns.code.toUpperCase()
          let promise = await InstructionModel.addInstruction(this.customIns)
          if (promise.data.status) {
            this.$toastUtil.showSuccessMessage('系统指令添加成功!')
            await this.getInstructionGroup(false)
            this.$objectUtil.emptyObj(this.customIns)
            this.initCategoryOptions()
            this.customIns.type = 2
          }
        }
      })
    },
    /**
     * 添加批量指令
     */
    addBatchInstruction() {
      this.$refs.formRef.validate(async (valid) => {
        if (valid) {
          if (this.checkBatchIns(this.tableData)) return
          if (this.$route.name === '指令发送') {
            /* 指令发送页面 */
            this.$emit('onBatchInsSelected', this.tableData)
            this.$refs.formRef.resetFields()
            this.tableData = []
          } else {
            /* 任务管理页面 */
            this.isLoading = true
            this.$emit('onBatchInsSelected', this.tableData)
          }
        } else {
          console.log('error submit!!')
        }
      })
    },
    /**
     * 批量添加指令结果反馈
     * status-true提交成功 status-false提交失败
     */
    resultFeedback(status) {
      if (status) {
        this.$refs.formRef.resetFields()
        this.tableData = []
      }
      this.isLoading = false
    },
    /**
     * 校检批量添加指令数据，如果返回true校检失败
     */
    checkBatchIns(table) {
      let insSatelliteCode = '0' + this.satellite['instructionSatelliteCode']
      if (!table.length) {
        this.$toastUtil.showMessage(`指令列表为空`, 'error')
        return true
      }
      return table.some((e, index) => {
        if (e.instructionType === 1) {
          this.$toastUtil.showMessage(
            `第${index + 1}条为直接指令，暂不支持此类型`,
            'error'
          )
          return true
        }

        if (!e.instructionType) {
          this.$toastUtil.showMessage(`第${index + 1}条自定义上注指令类型为空`, 'error')
          return true
        }

        let description = e.description.trim()
        if (!description) {
          this.$toastUtil.showMessage(`第${index + 1}条自定义上注指令名称为空`, 'error')
          return true
        }

        if (!e.content.startsWith(insSatelliteCode) && e.instructionType !== 2) {
          this.$toastUtil.showMessage(
            `第${index + 1}条自定义上注指令格式错误，不以${insSatelliteCode}开头`,
            'error'
          )
          return true
        }

        const reg = /^[0-9A-F]+$/
        if (!reg.test(e.content)) {
          this.$toastUtil.showMessage(
            `第${
              index + 1
            }条指令内容不符合要求，只能为16进制数字组成，不能包含空格、换行等其他字符`,
            'error'
          )
          return true
        }

        if (e.instructionType === 2 && e.content.length !== 8) {
          this.$toastUtil.showMessage(
            `第${index + 1}条自定义上注指令长度必须为8，请检查长度`,
            'error'
          )
          return true
        }
        if (e.instructionType !== 2 && e.content.length % 32 !== 0) {
          this.$toastUtil.showMessage(
            `第${index + 1}条自定义上注指令长度不正确，请检查长度`,
            'error'
          )
          return true
        }
      })
    },
    async removeInstruction(id) {
      let promise = await InstructionModel.removeInstruction(id)
      if (promise.data.status) {
        this.$toastUtil.showSuccessMessage('系统指令删除成功!')
        await this.getInstructionGroup(false)
      }
    },
    async disableInstruction(id) {
      let promise = await InstructionModel.disableInstruction(id)
      if (promise.data.status) {
        this.$toastUtil.showSuccessMessage('系统指令禁用成功!')
        await this.getInstructionGroup(false)
      }
    },
    /**
     * 选择指令
     */
    onInsSelected(ins) {
      if (ins.isDisable) {
        this.$toastUtil.showMessage('此指令已禁发！', 'error')
        return
      }
      this.$emit('onInsSelected', ins)
    },
    /**
     * 批量添加指令输入框
     */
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
            row.type = row.instructionType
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
  },
  watch: {
    satelliteId: {
      immediate: true,
      handler(newVal, oldVal) {
        /* 刷新指令分类 */
        this.getInstructionGroup()
      },
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
    }),
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.tab-container {
  height: 100% !important;
}

/* 标红被禁用的指令 */
.instructionDisabled {
  width: 100%;
  height: 100%;
  color: darkred;
}

/* 指令搜索框 */
.ins-search-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px;
  height: 30px;

  p {
    font-size: 13px;
    font-weight: bold;
    color: #515a6e;
    vertical-align: middle;
    margin-right: 2%;
  }

  .el-input {
    width: 85%;

    input {
      height: 36px;
      width: 100%;
    }
  }
}

/* 指令table */
.ins-table {
  ::v-deep td {
    .cell {
      height: 100%;
      padding: 0 !important;
      user-select: none;
      cursor: pointer;

      div {
        height: 100%;
        width: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
      }
    }
  }
}

/* el-tabs样式 */
::v-deep .el-tabs__header {
  width: 20%;
  height: 100%;
  min-width: 100px;
  margin-right: 1px !important;

  .el-tabs__nav-wrap {
    padding: 0 !important;
  }

  .el-tabs__nav-prev,
  .el-tabs__nav-next {
    display: none;
  }

  .el-tabs__nav {
    height: 100%;
    overflow-y: scroll;
  }
}

::v-deep .el-tabs__content {
  height: 99%;
  .batch-ins-pane {
    height: 100%;
    .batch-ins-pane-scroll {
      height: calc(100% - 60px);
      overflow: auto;
    }
  }
}
/* el-tabs中的选项item */
::v-deep .el-tabs__item {
  color: gray;
  font-size: 12px;
  text-align: center !important;
}
</style>
