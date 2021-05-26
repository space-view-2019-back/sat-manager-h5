<template>
  <div>
    <el-dialog title=""
               :visible.sync="dialogVisible"
               width='40%'
               :close-on-click-modal="false"
               :show-close="false"
               :modal-append-to-body="true"
               top="18%">

      <div class="container">
        <div class="left">
          <ul>
            <li :class="{active:activeTrue===999}"
                @click="subParam">
              <p>订阅参数</p>
            </li>
            <li v-for="(item,index) in Object.keys(diglogArr.parameterList[1])"
                :key="item.id"
                @click="getCurrentIns(item,index)"
                :class="{active:activeTrue===index}">
              <p>{{ item }}</p>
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
          <u-table :data="diglogArr.tableData"
                   style="width: 100%"
                   :border="false"
                   beautifyTable
                   @selection-change="handleSelectionChange"
          >
            <u-table-column type="selection"
                            width="55"
                            label="全选">
            </u-table-column>
            <u-table-column label="参数代号"
                            width="80"
                            prop="paraCode">
            </u-table-column>
            <u-table-column prop="paraName"
                            label="参数名称">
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
          <el-tree
            :data="defaultProps"
            show-checkbox
            ref="tree"
            node-key="id"
          >
          </el-tree>
          <div class="footer">
            <el-button size="mini" @click="getCurrentNode">移除</el-button>
            <el-button size="mini" @click="clearDefaultProps()">清空</el-button>

            <el-button type="primary"
                       @click="getCurrentNode"
                       size="mini">确 定
            </el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import SatelliteModel from 'api/sat_satellite/SatelliteModel'
import SubscribeModel from 'api/sat-user/SubscribeModel'

export default {
  props: {
    dialogVisible: {
      type: Boolean,
      default: false
    },
    // 已选择的参数列表
    dialogChoseList: {
      type: Array
    }
  },
  data () {
    return {
      diglogArr: {
        parameterList: {},
        tableData: [],
        // 右侧树形结构
        treeDateList: []
      },
      activeTrue: 0, // 选中包
      input: '',
      input2: '',
      defaultProps: [],
      props: {
        label: 'name',
        children: 'zones'
      },
      count: 1,
      faterId: [],
      choseFaterId: ''
    }
  },
  methods: {
    /**
     * 获取对应卫星的遥测包类型与参数
     */
    async queryPackageAndParams () {
      let res = await SatelliteModel.queryPackageAndParams(1)
      this.diglogArr.parameterList = res.data.info
      let arr = Object.values(this.diglogArr.parameterList[1])
      this.diglogArr.tableData = arr[0]
      let code = Object.keys(this.diglogArr.parameterList[1])
      this.choseFaterId = code[0]
    },
    /*
    * 订阅参数
    * */
    async subParam () {
      this.activeTrue = 999
      let res = await SubscribeModel.queryAllSubscribe(1)
      this.diglogArr.tableData = res.data.info
      this.choseFaterId = '订阅参数'
    },
    /*
    * 点击当前包显示包内容
    * */
    getCurrentIns (item, index) {
      this.activeTrue = index
      let arr = Object.values(this.diglogArr.parameterList[1])
      this.diglogArr.tableData = arr[index]
      this.choseFaterId = item
    },
    // 点击确认获取当前已选择的列表
    getCurrentNode () {
      let code = this.$refs.tree.getCheckedNodes()
      if (code.length > 0) {
        code.map(item => {
          if (item.identitty) {
            return this.dialogChoseList.push(item.identitty)
          }
        })
        this.$emit('emitChildChoseList', this.dialogChoseList)
      } else {
        this.$message('当前没有选择任何参数')
      }
      this.$emit('update:dialogVisible', false)
    },
    // 清空树形列表
    clearDefaultProps () {
      this.defaultProps = []
    },
    /*
    * 点击选中添加树形数据
    * */
    handleSelectionChange (selection) {
      let obj = {
        label: '',
        children: []
      }
      if (selection.length > 0) {
        if (this.faterId.indexOf(this.choseFaterId) === -1) {
          this.faterId.push(this.choseFaterId)
          this.faterId.map(item => {
            obj.label = item
          })
          selection.map((item, index) => {
            obj.children.push({
              label: item.paraCode + '\xa0\xa0\xa0\xa0' + item.paraName,
              identitty: item.id
            })
          })
          this.defaultProps.push(obj)
        } else {
          let num = this.faterId.indexOf(this.choseFaterId)
          let arr = []
          selection.map(item => {
            arr.push({
              label: item.paraCode + '\xa0\xa0\xa0\xa0' + item.paraName,
              identitty: item.id
            })
          })
          this.defaultProps[num].children = arr
        }
      }
    }
  },
  created () {
    this.queryPackageAndParams()
  }

}
</script>
<style lang="less" scoped>
.container {
  display: flex;

  .left {
    width: 17%;
    max-height: 80vh;
    overflow-y: auto;
  }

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
    max-height: 80vh;
    overflow-y: auto;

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
    width: 50%;
    max-height: 80vh;
    overflow-y: auto;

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
      height: 60px;
      align-items: center;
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
