<template>
  <!-- 指令块模板信息-->
  <div class="instruction-block-dialog">
    <el-form ref="blockForm" :model="form" :rules="rules" label-width="80px">
      <el-form-item label="卫星">
        <el-select v-model="form.satelliteId" disabled placeholder="请选择卫星" style="width: 100%">
          <el-option-group
            v-for="group in satelliteList"
            :key="group.name"
            :label="group.name">
            <el-option
              v-for="item1 in group.options"
              :key="item1.id"
              :label="item1.cnName"
              :value="item1.id">
            </el-option>
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item label="名称" prop="name">
        <el-input v-model="form.name"></el-input>
      </el-form-item>
      <el-form-item label="描述">
        <el-input v-model="form.description"></el-input>
      </el-form-item>
      <el-form-item label="详情" prop="instructionBlockCategoryDetailList">
        <div>
          <el-button type="text" @click="changeTable">添加指令</el-button>
        </div>
        <div class="instruction-manage-dialog-div">
          <div class="instruction-manage-dialog-type">
            <div class="dialog-block-box inst-block-table-sort">
              <el-table
                ref="instBolRef"
                :data="form.instructionBlockCategoryDetailList"
                :default-sort="{prop: 'offsetTimeType'}"
                height="280"
                style="width: 100%">
                <el-table-column
                  label="时间基准"
                  prop="offsetTimeType">
                  <template slot-scope="{row}">
                    <el-select v-model="row.offsetTimeType" placeholder="请选择基准" size="small">
                      <el-option
                        v-for="item in options"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value">
                      </el-option>
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column
                  label="时间偏移量">
                  <template slot-scope="{row}">
                    <el-input v-model="row.offsetTime" size="small"></el-input>
                  </template>
                </el-table-column>
                <el-table-column
                  label="描述"
                  width="150">
                  <template slot-scope="{row}">
                    <el-input v-model="row.description" size="small"></el-input>
                  </template>
                </el-table-column>
                <el-table-column
                  label="类型">
                  <template slot-scope="{row}">
                    <el-select v-model="row.instructionType" placeholder="请选择类型" size="small">
                      <el-option
                        v-for="item in blockType"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value">
                      </el-option>
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column
                  label="内容"
                  width="150">
                  <template slot-scope="{row}">
                    <template v-if="row.instructionType === 1">
                      <div @click="openModal(row)">
                        <span v-if="!row.instructionOption">选择固定值</span>
                        <span v-else>{{ row.instructionOption }}</span>
                      </div>
                      <!--                      <el-input v-model="row.instructionOption" size="small"></el-input>-->
                    </template>
                    <template v-if="row.instructionType === 2">
                      <el-button @click="open(row)">设置自选值</el-button>
                    </template>
                    <template v-if="row.instructionType === 3">
                      <el-input v-model="row.instructionOption" size="small"></el-input>
                    </template>
                  </template>
                </el-table-column>
                <el-table-column
                  label="默认值">
                  <template slot-scope="{row}">
                    <template v-if="row.instructionType === 2">
                      <el-select v-model="row.instructionDefault" placeholder="请选择默认值" size="small">
                        <el-option
                          v-for="item in formatArr(row)"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value">
                        </el-option>
                      </el-select>
                    </template>
                    <template v-else>
                      <el-input v-model="row.instructionDefault" size="small"></el-input>
                    </template>
                  </template>
                </el-table-column>
                <el-table-column
                  label="操作"
                  width="100">
                  <template slot-scope="{row, $index}">
                    <!--                    <el-button type="text" @click="addChange(row)">新增可选值</el-button>-->
                    <el-popconfirm
                      cancel-button-text='取消'
                      confirm-button-text='确认'
                      icon="el-icon-info"
                      icon-color="red"
                      title="删除后无法恢复！"
                      @confirm="delBlock(row, $index)"
                    >
                      <el-button slot="reference" type="text">删除</el-button>
                    </el-popconfirm>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </el-form-item>

      <el-form-item>
        <div style="width: 100%;text-align: right">
          <el-button :loading="loading" type="primary" @click="onSubmit">保存</el-button>
        </div>
      </el-form-item>
    </el-form>
    <el-dialog
      :visible.sync="listVisible"
      append-to-body
      title="可选值"
      width="50%">
      <el-button @click="addChange">新增</el-button>
      <el-table
        ref="editTable"
        :data="dataTable"
        height="320"
        style="width: 100%">
        <el-table-column
          label="序号"
          type="index">
        </el-table-column>
        <el-table-column
          label="指令名称">
          <template slot-scope="{row}">
            <el-input v-model="row.label"></el-input>
          </template>
        </el-table-column>
        <el-table-column
          label="指令内容"
          prop="value">
          <template slot-scope="{row}">
            <div @click="dClickInst(row)">
              <span v-if="row.value" v-text="row.value"></span>
              <span v-else>选择指令</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="操作">
          <template slot-scope="{$index}">
            <el-popconfirm
              cancel-button-text='取消'
              confirm-button-text='确认'
              icon="el-icon-info"
              icon-color="red"
              title="是否确认删除?"
              @confirm="delChange($index)"
            >
              <el-button slot="reference" type="text">删除</el-button>
            </el-popconfirm>
          </template>
        </el-table-column>

      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button @click="listVisible = false">取 消</el-button>
        <el-button type="primary" @click="save">确 定</el-button>
      </span>
    </el-dialog>
    <el-dialog
      :visible.sync="dialogVisible"
      append-to-body
      title="指令"
      width="50%">
      <div style="display:flex;margin-bottom: 10px">
        <el-input v-model="value" placeholder="筛选条件" style="width: 200px; margin-right: 10px"></el-input>
        <el-button @click="filterAgeMethod">搜索</el-button>
      </div>
      <u-table
        ref="plTable"
        :max-height="280"
        border
        use-virtual>
        <u-table-column label="序号" type="index" width="50"/>
        <u-table-column label="指令分类" prop="category" />
        <u-table-column label="代码" prop="code"/>
        <u-table-column label="指令名称" prop="name"/>
        <u-table-column label="指令内容" prop="content"/>
        <el-table-column
          label="操作">
          <template slot-scope="{row}">
            <el-button type="text" @click="changeRow(row)">确认</el-button>
          </template>
        </el-table-column>
      </u-table>
    </el-dialog>
  </div>
</template>

<script>
import instructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'
import InstructionModel from 'api/sat-instruction/InstructionModel'
import { uniqBy, cloneDeep } from 'lodash'

export default {
  name: 'InstructionBlockDialog',
  props: {
    data: {
      type: Object,
      default: () => {
        return {}
      }
    },
    satelliteList: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  watch: {
    data (data) {
      this.form = data
    }
  },
  data () {
    return {
      value: null,
      dialogVisible: false,
      form: this.data,
      tableData: [],
      options: [
        {
          value: 1,
          label: '任务开始时间'
        },
        {
          value: 2,
          label: '任务结束时间'
        }
      ],
      blockType: [
        {
          value: 1,
          label: '固定值'
        },
        {
          value: 2,
          label: '可选值'
        },
        {
          value: 3,
          label: '自定义值'
        }
      ],
      loading: false,
      // 卫星间接指令
      instructionList: [],
      dataRow: {},
      dataTable: [],
      listVisible: false,
      row: null,
      rules: {
        name: [
          {
            required: true,
            message: '请输入名称',
            trigger: 'blur'
          }
        ],
        instructionBlockCategoryDetailList: [
          {
            required: true,
            message: '指令是必须项',
            trigger: 'blur'
          }
        ]
      },
      // 所有数据
      oldTable: []
    }
  },
  methods: {
    // 指令分类筛选
    filterAgeMethod () {
      const data = this.value
      if (!data || data === '') {
        this.$refs.plTable.reloadData(this.oldTable)
      } else {
        const codeArr = this.oldTable.filter(v => v?.category.indexOf(data) !== -1)
        const nameArr = this.oldTable.filter(v => v?.code.indexOf(data) !== -1)
        const name1Arr = this.oldTable.filter(v => v?.name.indexOf(data) !== -1)
        const name2Arr = this.oldTable.filter(v => v?.content.indexOf(data) !== -1)
        const arr = uniqBy([...codeArr, ...nameArr, ...name1Arr, ...name2Arr], 'id')
        this.$refs.plTable.reloadData(arr)
      }
    },
    changeTable () {
      if (!this.form.instructionBlockCategoryDetailList) {
        this.$set(this.form, 'instructionBlockCategoryDetailList', [])
      }
      this.form.instructionBlockCategoryDetailList.push({})
      this.$nextTick(() => {
        this.$refs.instBolRef.bodyWrapper.scrollTop = this.$refs.instBolRef.bodyWrapper.scrollHeight
      })
    },
    addChange () {
      this.dataTable.push({})
    },
    // 选择指令
    async dClickInst (row) {
      this.row = row
      this.dialogVisible = true
      await this.getInstructionList(this.form.satelliteId)
    },
    async openModal (row) {
      this.dataRow = row
      this.dialogVisible = true
      await this.getInstructionList(this.form.satelliteId)
    },
    open (row) {
      this.dataRow = row
      this.dataTable = this.formatArr(row)
      this.listVisible = true
    },
    formatArr (row) {
      const arr = []
      if (row.instructionOption && row.instructionType === 2) {
        try {
          const data = JSON.parse(row.instructionOption)
          Object.keys(data).forEach(key => {
            const obj = {
              label: key,
              value: data[key]
            }
            arr.push(obj)
          })
        } catch (e) {
          console.log(123)
        }
      }
      return arr
    },
    // 删除可选值
    delChange (index) {
      this.dataTable.splice(index, 1)
    },
    delBlock (row, index) {
      this.form.instructionBlockCategoryDetailList.splice(index, 1)
    },
    onSubmit () {
      this.$refs.blockForm.validate(async (valid) => {
        if (valid) {
          if (!this.form.type) this.form.type = 1
          const res = await instructionTemplateModel.saveOrUpdateInstructionBlockTemplate(this.form)
          const { data: { status } } = res
          if (status) {
            this.$message.success('保存成功')
            this.$emit('successFun')
          }
        } else {
          return false
        }
      })
    },
    async getInstructionList (satelliteId) {
      const res = await InstructionModel.getIndirectInstruction(satelliteId)
      const {
        data: {
          info,
          status
        }
      } = res
      if (status) {
        // this.dataTable = info
        this.oldTable = cloneDeep(info)
        this.$refs.plTable.reloadData(info)
      }
    },
    changeRow (row) {
      if (this.dataRow.instructionType === 1) {
        this.$set(this.dataRow, 'instructionOption', row.content)
      }
      if (this.dataRow.instructionType === 2) {
        const { content: value } = row
        this.$set(this.row, 'value', value)
      }
      this.dialogVisible = false
    },
    save () {
      const obj = {}
      this.dataTable.forEach(v => {
        obj[v.label] = v.value
      })
      this.$set(this.dataRow, 'instructionOption', JSON.stringify(obj))
      this.listVisible = false
    }
  }
}
</script>

<style lang="scss" scoped>
.instruction-block-dialog {
  .instruction-manage-dialog-div {
    width: 100%;
    height: 300px;
    background-color: #dddddd;
    overflow: scroll;

    .instruction-manage-dialog-type {
      padding: 10px;
      justify-content: space-between;

      //.dialog-block-box {
      //  /deep/ .el-select .el-input__inner {
      //    border: none !important;
      //    padding: 0;
      //  }
      //
      //  /deep/ .el-select .el-input .el-select__caret {
      //    display: none !important;
      //  }
      //}

      .dialog-type-title {
        display: flex;

        .dialog-type-title-type {
          width: 240px;
        }

        .dialog-type-title-temp {
          width: 300px;
        }
      }

      .dialog-type-btn {
        display: flex;
        flex-direction: column;
        width: 120px;

        .el-button + .el-button {
          margin-left: 0 !important;
        }
      }
    }
  }
}
</style>
