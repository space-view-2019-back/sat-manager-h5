<template>
  <!--  指令模板-->
  <div class="instruction-tem-dialog">
    <el-form ref="form" :model="form" label-width="80px">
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
      <el-form-item label="名称" required>
        <el-input v-model="form.name"></el-input>
      </el-form-item>
      <el-form-item label="类型">
        <el-select v-model="form.type" placeholder="请选择类型" style="width: 100%">
          <el-option
            v-for="item in taskType"
            :key="item.value"
            :label="item.label"
            :value="item.value">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="描述">
        <el-input v-model="form.description"></el-input>
      </el-form-item>
      <el-form-item label="详情">
        <div class="instruction-manage-dialog-div">
          <div class="instruction-manage-dialog-type">
            <div class="dialog-type-box inst-table-sort">
              <el-table
                ref="instTemRef"
                :data="form.blockCategoryList"
                height="280"
                style="width: 100%">
                <el-table-column
                  label="类型"
                  prop="type">
                  <template slot-scope="{row}">
                    <span v-if="row.type === 1">指令块</span>
                    <span v-if="row.type === 2">数据块</span>
                  </template>
                </el-table-column>
                <el-table-column
                  label="对应的块模板"
                  prop="name">
                </el-table-column>
                <el-table-column
                  label="操作"
                  width="100">
                  <template slot-scope="{row, $index}">
                    <el-popconfirm
                      cancel-button-text='取消'
                      confirm-button-text='确认'
                      icon="el-icon-info"
                      icon-color="red"
                      title="删除后无法恢复！"
                      @confirm="delTem(row, $index)"
                    >
                      <el-button slot="reference" type="text">删除</el-button>
                    </el-popconfirm>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div class="dialog-type-btn">
              <el-button type="text" @click="showModel(1)">新增指令块</el-button>
              <el-button type="text" @click="showModel(2)">新增数据块</el-button>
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
  </div>
</template>

<script>
import Sortable from 'sortablejs'
import instructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'
import store from 'store/store'

export default {
  name: 'InstructionTemDialog',
  props: ['selectForm', 'satelliteList', 'data'],
  data () {
    return {
      form: this.data,
      newRow: {},
      tableData: [],
      type: null,
      loading: false,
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
        },
        {
          value: 4,
          label: '载荷任务模板'
        },
        {
          value: 5,
          label: '载荷工作模板'
        }
      ]
    }
  },
  watch: {
    selectForm (data) {
      if (!this.form.blockCategoryList) {
        this.$set(this.form, 'blockCategoryList', [])
      }
      this.form.blockCategoryList.push(data)
      this.$nextTick(() => {
        this.$refs.instTemRef.bodyWrapper.scrollTop = this.$refs.instTemRef.bodyWrapper.scrollHeight
      })
    },
    data (data) {
      this.tableData = []
      if (data.blockCategoryList && data.blockCategoryList.length > 0) {
        data.blockCategoryList.forEach(v => {
          const {
            id,
            name
          } = v
          let type
          if (v.type === 1) {
            type = '指令块'
          } else {
            type = '数据块'
          }
          const obj = {
            id,
            name,
            type
          }
          this.tableData.push(obj)
        })
      }
      this.form = data
    }
  },
  mounted () {
    this.$nextTick(() => this.rowDrop())
  },
  methods: {
    // 拖动排序
    rowDrop () {
      const tbody = document.querySelector('.inst-table-sort .el-table__body-wrapper tbody')
      const _this = this
      Sortable.create(tbody, {
        onEnd ({
                 newIndex,
                 oldIndex
               }) {
          const currRow = _this.tableData.splice(oldIndex, 1)[0]
          _this.tableData.splice(newIndex, 0, currRow)
        }
      })
    },
    showModel (type) {
      this.type = type
      this.$emit('showModel', type)
    },
    delTem (row, index) {
      this.form.blockCategoryList.splice(index, 1)
    },
    onSubmit () {
      const arr = []
      if (this.form.blockCategoryList) {
        this.form.blockCategoryList.forEach((v, index) => {
          const obj = {
            id: v.id,
            sort: index + 1
          }
          arr.push(obj)
        })
        this.form.blockCategoryList = arr
      }
      if (!this.form.createUserId) {
        this.form.createUserId = store.state.user.id
      }
      if (this.form.id) {
        this.form.updateUserId = store.state.user.id
      }
      instructionTemplateModel.saveOrUpdateInstructionTemplate(this.form).then(res => {
        const { data: { status } } = res
        this.loading = false
        if (status) {
          this.$message.success('成功')
          this.$emit('successFun')
        } else {
          this.$message.error('失败')
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.instruction-tem-dialog {
  .instruction-manage-dialog-div {
    width: 100%;
    height: 300px;
    background-color: #dddddd;
    overflow: scroll;

    .instruction-manage-dialog-type {
      display: flex;
      padding: 10px;
      justify-content: space-between;

      .dialog-type-box {
        width: calc(100% - 120px);
      }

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
