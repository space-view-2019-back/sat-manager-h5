<template>
  <el-dialog
    title="指令块模板信息"
    :visible.sync="dialogVisible"
    class="instruction-block-dialog"
    width="50%">
    <el-form ref="form" :model="form" label-width="80px">
      <el-form-item label="卫星">
        <el-input v-model="form.name"></el-input>
      </el-form-item>
      <el-form-item label="名称">
        <el-input v-model="form.name"></el-input>
      </el-form-item>
      <el-form-item label="描述">
        <el-input v-model="form.name"></el-input>
      </el-form-item>
      <el-form-item label="详情">
        <div>
          <el-button type="text" @click="changeTable">添加指令块</el-button>
        </div>
        <div class="instruction-manage-dialog-div">
          <div class="instruction-manage-dialog-type">
            <div class="dialog-block-box">
                <el-table
                  :data="tableData"
                  height="280"
                  style="width: 100%">
                  <el-table-column
                    prop="date"
                    label="时间基准">
                    <template slot-scope="{row}">
                      <el-select v-model="row.date" size="small" placeholder="请选择基准">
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
                    prop="name"
                    label="时间偏移量">
                  </el-table-column>
                  <el-table-column
                    prop="address"
                    label="描述">
                  </el-table-column>
                  <el-table-column
                    label="类型">
                      <template slot-scope="{row}">
                        <el-select v-model="row.address1" size="small" placeholder="请选择类型">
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
                    label="内容">
                    <template slot-scope="{row}">
                      <div>
                        <template v-if="row.address1 === 0">
                          <span> 固定值 </span>
                        </template>
                        <template v-else-if="row.address1 === 1">
                          <span> 可选值 </span>
                        </template>
                        <template v-else-if="row.address1 === 2">
                          <span> 自定义值 </span>
                        </template>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="address3"
                    label="默认值">
                  </el-table-column>
                  <el-table-column
                    width="100"
                    label="操作">
                    <template slot-scope="{row, $index}">
                      <el-button type="text">编辑</el-button>
                      <el-popconfirm
                        confirm-button-text='确认'
                        cancel-button-text='取消'
                        icon="el-icon-info"
                        icon-color="red"
                        @confirm="delBlock(row, $index)"
                        title="删除后无法恢复！"
                      >
                        <el-button slot="reference" type="text">删除</el-button>
                      </el-popconfirm>
                    </template>
                  </el-table-column>
                </el-table>
            </div>
<!--            <div class="dialog-type-btn">-->
<!--              <el-button type="text">新增数据块</el-button>-->
<!--              <el-button type="text">新增指令块</el-button>-->
<!--            </div>-->
          </div>
        </div>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
    <el-button @click="dialogVisible = false">取 消</el-button>
    <el-button type="primary" @click="dialogVisible = false">确 定</el-button>
  </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'InstructionBlockDialog',
  data () {
    return {
      dialogVisible: true,
      form: {},
      tableData: [],
      value: '',
      options: [
        { value: 0, label: '任务开始时间' },
        { value: 1, label: '任务结束时间' }
      ],
      blockType: [
        { value: 0, label: '固定值' },
        { value: 1, label: '可选值' },
        { value: 2, label: '自定义值' }
      ]
    }
  },
  methods: {
    changeTable () {
      this.tableData.push(
        {
          name: ''
        }
      )
    },
    delBlock (row, index) {
      console.log(row, index)
      this.tableData.splice(index, 1)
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
      .dialog-block-box {
        /deep/ .el-select .el-input__inner {
          border: none!important;
          padding: 0;
        }
        /deep/ .el-select .el-input .el-select__caret {
          display: none!important;
        }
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
        .el-button+.el-button {
          margin-left: 0!important;
        }
      }
    }
  }
}
</style>
