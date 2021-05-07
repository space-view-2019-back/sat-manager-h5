<template>
  <div class="all">
    <div class="header">
      <!-- 星座与卫星Header -->
      <div class="top">
        <div class="left">
          <p>卫星:</p>
        </div>
        <div class="right">
          <div class="content">
            <div v-for="(item,index) in satelliteList"
                 :key="index"
                 :class="{active:satelliteId ===index}"
                 @click="satelliteId=index">
              {{ item.cnName }}
            </div>
          </div>
        </div>
      </div>
      <!-- 遥测包分类 -->
      <div class="bottom">
        <div class="left">
          <p>分类:</p>
        </div>
        <div class="right">
          <div class="group">
            <el-checkbox :indeterminate="packageCheckbox.isIndeterminate"
                         v-model="packageCheckbox.isCheckAll"
                         @change="onPackageCheckAllChange">全选按钮
            </el-checkbox>
            <div style="margin: 15px 0;"/>
            <el-checkbox-group v-model="packageCheckbox.checkedPackageNames"
                               @change="onCheckedPackageChange">
              <el-checkbox v-for="pkg in Object.keys(packageCheckbox.allPackages)"
                           :label="pkg"
                           :key="pkg">{{ pkg }}
              </el-checkbox>
            </el-checkbox-group>
          </div>
        </div>
      </div>
    </div>

    <div class="main">
      <div class="mainLeft">
        <!-- 参数搜索框 -->
        <div class="searchItem">
          <div class="searchInt">
            <div>
              参数查询：
              <el-input v-model="paramTable.searchValue"></el-input>
            </div>
            <div class="right">
              <el-button type="primary"
                         size="small">搜索
              </el-button>
              <el-button plain
                         size="small"
                         @click="emptySearch">取消
              </el-button>

            </div>
          </div>
        </div>
        <!-- 左侧遥测参数列表 -->
        <TelemetryDataTable ref="telemetryDataTable"/>
      </div>
      <!-- 右侧图表列表 -->
      <div class="mainRightChart">
        <TelemetryMainChartList/>
      </div>
    </div>
  </div>
</template>

<script>
import TelemetryDataTable from './telemetryDataTable'
import TelemetryMainChartList from './telemetryMainChartList'
import SatelliteModel from 'api/sat_satellite/SatelliteModel'

export default {
  components: {
    TelemetryDataTable,
    TelemetryMainChartList
  },
  data () {
    return {
      /* 星座及卫星选择 */
      satelliteList: [],
      satelliteId: 1,
      /* 遥测包checkbox */
      packageCheckbox: {
        isCheckAll: false, // 是否全选
        isIndeterminate: false, // 半选中状态
        checkedPackageNames: [], // 已选中包
        allPackages: [] // 全部遥测包
      },
      /* 参数table */
      paramTable: {
        searchValue: '', // 搜索框
        paramList: []
      }
    }
  },
  created () {
    this.queryPackageAndParams()
  },
  methods: {
    /**
     * 遥测包全选按钮change事件
     */
    onPackageCheckAllChange (status) {
      this.packageCheckbox.checkedPackageNames = status ? Object.keys(this.packageCheckbox.allPackages) : []
      this.packageCheckbox.isIndeterminate = false
    },
    /**
     * 已选中遥测包change事件
     */
    onCheckedPackageChange (checkPackageNames) {
      /* 修改全选框选中样式 */
      let checkedCount = checkPackageNames.length
      let allPackageLen = Object.getOwnPropertyNames(this.packageCheckbox.allPackages).length
      this.packageCheckbox.isCheckAll = checkedCount === allPackageLen
      this.packageCheckbox.isIndeterminate = checkedCount > 0 && (checkedCount < allPackageLen)
      /* 获取参数列表 */
      let paramList = []
      checkPackageNames.forEach(pkgName => {
        paramList = paramList.concat(this.packageCheckbox.allPackages[pkgName])
      })
      this.paramTable.paramList = paramList
      this.$refs.telemetryDataTable.changeParamList(this.paramTable.paramList)
    },
    /**
     * 清空搜索框
     */
    emptySearch () {
      // 清空搜索框内容
      this.searchValue = ''
      // 重新搜索
      // ...
    },
    /**
     * 获取对应卫星的遥测包类型与参数
     */
    async queryPackageAndParams () {
      let res = await SatelliteModel.queryPackageAndParams(this.satelliteId)
      this.packageCheckbox.allPackages = res.data.info[this.satelliteId]
    }
  }
}
</script>
<style lang="less" scoped>
.all {
  height: 100vh;
  color: black;
  font-size: 14px;
  background-color: white;

  .header {
    width: 100%;
    min-height: 190px;
    height: auto;

    .top {
      width: 100%;
      border: 1px solid #eaeaea;
      display: flex;
      height: 60px;

      .left {
        min-width: 160px;
        min-height: 40px;
        background-color: rgb(240, 243, 246);
        display: flex;
        align-items: center;
        justify-content: center;

        p {
          width: 80%;
          font-weight: 600;
        }
      }

      .right {
        flex: 1;

        .content {
          display: flex;
          width: 90%;
          justify-content: space-around;
          align-items: center;
          height: 100%;
          font-size: 13px;

          div {
            min-width: 120px;
            height: 30px;
            line-height: 30px;
            text-align: center;
            cursor: pointer;
            border-radius: 5px;
          }

          .active {
            background-color: #409eff;
            color: #fff;
          }
        }
      }
    }

    .bottom {
      width: 100%;
      border-bottom: 1px solid #eaeaea;
      display: flex;
      height: auto;

      .left {
        min-width: 160px;
        min-height: 78px;
        background-color: rgb(240, 243, 246);
        display: flex;
        align-items: center;
        justify-content: center;

        p {
          width: 80%;
          font-weight: 600;
        }
      }

      .right {
        flex: 1;

        .group {
          margin: 8px 0 0 40px;
        }
      }
    }
  }

  .main {
    margin-top: 10px;
    display: flex;

    .mainLeft {
      width: 60%;

      .searchItem {
        height: 60px;
        display: flex;
        align-items: center;
        width: 99%;
        justify-content: space-between;
        border: 1px solid #eaeaea;

        .searchInt {
          width: 70%;
          padding-left: 20px;
          display: flex;
          align-items: center;

          /deep/ .el-input {
            width: 250px;
          }

          .right {
            margin-left: 50px;
          }
        }

        .searchBtn {
          flex: 1;
          display: flex;
          justify-content: flex-end;
          align-items: center;
          margin-right: 30px;
        }
      }
    }

    .mainRightChart {
      flex: 1;
      max-height: 70vh;
      overflow-y: auto;
    }
  }
}

/deep/ .el-checkbox {
  line-height: 35px;
}
</style>
