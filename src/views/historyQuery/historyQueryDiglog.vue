<template>
  <div>
    <el-dialog title=""
               :visible.sync="dialogVisible"
               width='75vh'
               :before-close="handleClose"
               :close-on-click-modal="false"
               :show-close="false"
               :modal-append-to-body="true"
               top="18%">

      <div class="container">
        <div class="left">
          <ul>
            <li>
              <p>订阅参数</p>
            </li>
            <li v-for="(item,index) in parameterList"
                :key="index"
                @click="activeTrue = index"
                :class="{active:activeTrue==index}">
              <p>{{ item.name }}</p>
            </li>
          </ul>
        </div>
        <div class="line"></div>
        <div class="middle">
          <div class="header">
            <el-input v-model="input"
                      placeholder="请输入内容"></el-input>
            <el-button size="small"
                       type="primary">搜索
            </el-button>
          </div>
          <el-divider></el-divider>
          <u-table :data="tableData"
                   style="width: 100%"
                   :border="false"
                   beautifyTable
                   @selection-change="handleSelectionChange">
            <u-table-column type="selection"
                            width="55"
                            label="全选">
            </u-table-column>
            <u-table-column label="日期">
              <template slot-scope="scope">{{ scope.row.date }}</template>
            </u-table-column>
            <u-table-column prop="name"
                            label="姓名">
            </u-table-column>
          </u-table>
        </div>
        <div class="line"></div>
        <div class="right">
          <div class="header">
            <span>已选择参数</span>
            <el-input v-model="input2"
                      placeholder="请输入内容"></el-input>
            <el-button size="small"
                       type="primary">搜索
            </el-button>
          </div>
          <el-divider></el-divider>
          <el-tree :data="treeDateList"
                   show-checkbox
                   @check-change="handleCheckChange"
                   style="height:80%;overflow-y:auto">
          </el-tree>
          <div class="footer">
            <el-button size="mini">移除</el-button>
            <el-button size="mini">清空</el-button>

            <el-button type="primary"
                       @click="determineModal"
                       size="mini">确 定
            </el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>
<script>
export default {
  props: {
    dialogVisible: {
      type: Boolean,
      default: false
    }
  },
  data () {
    return {
      parameterList: [
        { name: 'BD_北斗遥测' },
        { name: 'BD_北斗遥测' },
        { name: 'BD_北斗遥测' },
        { name: 'BD_北斗遥测' },
        { name: 'BD_北斗遥测' },
        { name: 'BD_北斗遥测' },
        { name: 'BD_北斗遥测' },
        { name: 'BD_北斗遥测' },
        { name: 'BD_北斗遥测' }
      ],
      activeTrue: null,
      input: '',
      input2: '',
      tableData: [{
        date: '2016-05-03',
        name: '王小虎',
        address: '上海市普陀区金沙江路 1518 弄'
      }, {
        date: '2016-05-02',
        name: '王小虎',
        address: '上海市普陀区金沙江路 1518 弄'
      }, {
        date: '2016-05-04',
        name: '王小虎',
        address: '上海市普陀区金沙江路 1518 弄'
      }, {
        date: '2016-05-01',
        name: '王小虎',
        address: '上海市普陀区金沙江路 1518 弄'
      }, {
        date: '2016-05-08',
        name: '王小虎',
        address: '上海市普陀区金沙江路 1518 弄'
      }, {
        date: '2016-05-06',
        name: '王小虎',
        address: '上海市普陀区金沙江路 1518 弄'
      }, {
        date: '2016-05-07',
        name: '王小虎',
        address: '上海市普陀区金沙江路 1518 弄'
      }],
      // 右侧树形结构
      treeDateList: [{
        label: '一级 1',
        children: [{
          label: '二级 1-1'
        },
          { label: '二级 1-2' }]
      }, {
        label: '一级 2',
        children: [{
          label: '二级 2-1',
          children: [{
            label: '三级 2-1-1'
          }]
        }, {
          label: '二级 2-2',
          children: [{
            label: '三级 2-2-1'
          }]
        }]
      }, {
        label: '一级 3',
        children: [{
          label: '二级 3-1',
          children: [{
            label: '三级 3-1-1'
          }]
        }, {
          label: '二级 3-2',
          children: [{
            label: '三级 3-2-1'
          }]
        }]
      }],
      defaultProps: {
        children: 'children',
        label: 'label'
      }
    }
  },
  methods: {
    handleClose (done) {
      this.$confirm('确认关闭？')
        .then(_ => {
          done()
        })
        .catch(_ => {
        })
    },
    determineModal () {
      this.$emit('update:dialogVisible', false)
    },
    handleSelectionChange (val) {
      console.log(val)
    }
  }

}
</script>
<style lang="less" scoped>
.container {
  display: flex;

  li {
    min-width: 120px;
    height: 50px;
    text-align: center;
    line-height: 50px;
    color: rgb(46, 45, 45);
    border-bottom: 1px solid #2e2d2d17;
  }

  .active {
    color: #409eff;
    background: #ecf5ff;
    border-left: 3px solid #3a8ee6;
  }

  .line {
    width: 3px;
    height: 80vh;
    background-color: rgba(170, 170, 170, 0.69);
  }

  .middle {
    width: 40%;

    .header {
      width: 100%;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: space-around;

      /deep/ .el-input__inner {
        height: 32px;
        line-height: 32px;
      }

      /deep/ .el-input {
        width: 120px;
      }
    }

    /deep/ .el-divider--horizontal {
      margin: 0;
    }
  }

  .right {
    flex: 1;

    .header {
      width: 100%;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: space-around;

      /deep/ .el-input__inner {
        height: 32px;
        line-height: 32px;
      }

      /deep/ .el-input {
        width: 120px;
      }
    }

    /deep/ .el-divider--horizontal {
      margin: 0;
    }

    .footer {
      display: flex;
      width: 90%;
      justify-content: flex-end;
    }
  }
}

/deep/ .el-dialog__body {
  padding: 0 0;
}

/deep/ .el-dialog__header {
  padding: 0 0;
}
</style>
