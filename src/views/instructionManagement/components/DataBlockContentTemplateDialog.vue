<template>
  <!-- 数据域数据块模板信息 -->
  <div class="instruction-block-dialog">
    <el-form ref="instructionForm" :model="form" :rules="rules" label-width="80px">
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
      <el-form-item label="详情" prop="dataBlockTypeDetailList">
        <div>
          <el-button type="text" @click="changeTable">添加数据</el-button>
        </div>
        <div class="instruction-manage-dialog-div">
          <div class="instruction-manage-dialog-type">
            <div class="dialog-block-box">
              <el-table
                :data="form.dataBlockTypeDetailList"
                height="280"
                ref="instDataBloRef"
                :default-sort="{prop: 'byteOffset'}"
                style="width: 100%">
                <el-table-column
                  prop="byteOffset"
                  label="字节偏移量">
                  <template slot-scope="{row}">
                    <el-input v-model="row.byteOffset" size="small"></el-input>
                  </template>
                </el-table-column>
                <el-table-column
                  label="字节长度">
                  <template slot-scope="{row}">
                    <el-input v-model="row.byteLength" size="small"></el-input>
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
                    <el-select v-model="row.valueType" placeholder="请选择类型" size="small">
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
                    <template v-if="row.valueType === 1">
                      <el-input v-model="row.valueOption" size="small"></el-input>
                    </template>
                    <template v-if="row.valueType === 2">
                      <el-button @click="open(row)">设置可选值</el-button>
                    </template>
                    <template v-if="row.valueType === 3">
                      <el-input v-model="row.valueOption" size="small"></el-input>
                    </template>
                  </template>
                </el-table-column>
                <el-table-column
                  label="默认值">
                  <template slot-scope="{row}">
                    <template v-if="row.valueType === 2">
                      <el-select v-model="row.valueDefault" placeholder="请选择默认值" size="small">
                        <el-option
                          v-for="item in formatArr(row)"
                          :key="item.value"
                          :label="item.label"
                          :value="item.label">
                        </el-option>
                      </el-select>
                    </template>
                    <template v-else>
                      <el-input v-if="row.valueType!==1" v-model="row.valueDefault" size="small"></el-input>
                    </template>
                  </template>
                </el-table-column>
                <el-table-column
                  label="内容效验正则表达式">
                  <template slot-scope="{row}">
                    <el-input v-model="row.valueRegex" size="small"></el-input>
                  </template>
                </el-table-column>
                <el-table-column
                  label="单位">
                  <template slot-scope="{row}">
                    <el-input v-model="row.valueUnit" size="small"></el-input>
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
      :visible.sync="dialogVisible"
      append-to-body
      title="可选值"
      width="50%">
      <el-button @click="addChange()">新增</el-button>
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
          label="名称">
          <template slot-scope="scope">
            <el-input v-model="scope.row.label" size="small"></el-input>
          </template>
        </el-table-column>
        <el-table-column
          label="值">
          <template slot-scope="scope">
            <el-input v-model="scope.row.value" size="small"></el-input>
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
              title="删除后无法恢复！"
              @confirm="delChange($index)"
            >
              <el-button slot="reference" type="text">删除</el-button>
            </el-popconfirm>
          </template>
        </el-table-column>

      </el-table>
      <span slot="footer" class="dialog-footer">
    <el-button @click="dialogVisible = false">取 消</el-button>
    <el-button type="primary" @click="save">确 定</el-button>
  </span>
    </el-dialog>
  </div>
</template>

<script>
import instructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'

export default {
  name: 'DataBlockContentTemplateDialog',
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
      form: this.data,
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
      instructionArr: [],
      newRow: {},
      taskType: [
        {
          value: 1,
          label: '数传任务模板'
        },
        {
          value: 2,
          label: '成像任务模板'
        },
        {
          value: 3,
          label: '其他任务模板'
        }
      ],
      loading: false,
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
      dialogVisible: false,
      dataTable: [],
      dataRow: {},
      rules: {
        name: [
          {
            required: true,
            message: '请输入名称',
            trigger: 'blur'
          }
        ],
        dataBlockTypeDetailList: [
          {
            required: true,
            message: '请输入详细信息',
            trigger: 'blur'
          }
        ]
      }
    }
  },
  methods: {
    open (row) {
      this.dataRow = row
      this.dataTable = this.formatArr(row)
      this.dialogVisible = true
    },
    formatArr (row) {
      const obj = row.valueOption
      const arr = []
      try {
        if (obj) {
          const newObj = JSON.parse(obj)
          Object.keys(newObj).forEach(key => {
            const b = {
              label: key,
              value: newObj[key]
            }
            arr.push(b)
          })
        }
      } catch (e) {
        console.log(e)
      }
      return arr
    },
    save () {
      // 保存
      const obj = {}
      this.dataTable.forEach(v => {
        obj[v.label] = v.value
      })
      this.$set(this.dataRow, 'valueOption', JSON.stringify(obj))
      this.dialogVisible = false
    },
    // 删除
    delChange (index) {
      this.dataTable.splice(index, 1)
    },
    changeTable () {
      if (!this.form.dataBlockTypeDetailList) {
        this.$set(this.form, 'dataBlockTypeDetailList', [])
      }
      this.form.dataBlockTypeDetailList.push(
        {}
      )

      this.$nextTick(() => {
        this.$refs.instDataBloRef.bodyWrapper.scrollTop = this.$refs.instDataBloRef.bodyWrapper.scrollHeight
      })
    },
    delBlock (row, index) {
      this.form.dataBlockTypeDetailList.splice(index, 1)
    },
    // 新增可选值
    addChange () {
      this.dataTable.push({})
      this.$nextTick(() => {
        this.$refs.editTable.bodyWrapper.scrollTop = this.$refs.editTable.bodyWrapper.scrollHeight
      })
    },
    onSubmit () {
      this.$refs.instructionForm.validate((valid) => {
        if (valid) {
          this.loading = true
          instructionTemplateModel.saveOrUpdateDataBlockContentTemplate(this.form).then(res => {
            const { data: { status } } = res
            this.loading = false
            if (status) {
              this.$message.success('成功')
              this.$emit('successFun')
            } else {
              this.$message.error('失败')
            }
          }).finally(() => {
            this.loading = false
          })
        } else {
          return false
        }
      })
    }
  }
}
</script>

<style scoped>

</style>
