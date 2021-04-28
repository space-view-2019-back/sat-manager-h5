<template>
  <div class="all">
    <div class="header">
      <div class="top">
        <div class="left">
          <p>卫星:</p>
        </div>
        <div class="right">
          <div class="content">
            <div v-for="(item,index) in satelliteList"
                 :key="index"
                 :class="{active:satellite ==index}"
                 @click="satellite=index">
              {{ item.cnName }}
            </div>
          </div>

        </div>
      </div>
      <div class="bottam">
        <div class="left">
          <p>分类:</p>
        </div>
        <div class="right">
          <div class="group">
            <el-checkbox :indeterminate="isIndeterminate"
                         v-model="checkAll"
                         @change="handleCheckAllChange">全选按钮
            </el-checkbox>
            <div style="margin: 15px 0;"></div>
            <el-checkbox-group v-model="checkedCities"
                               @change="handleCheckedCitiesChange">
              <el-checkbox v-for="city in cities"
                           :label="city"
                           :key="city">{{ city }}
              </el-checkbox>
            </el-checkbox-group>
          </div>
        </div>
      </div>
    </div>
    <div class="main">
      <div class="mainLeft">
        <div class="searchItem">
          <div class="seachInt">
            <div>
              参数查询：
              <el-input v-model="searchValue"></el-input>
            </div>
            <div class="right">
              <el-button type="primary"
                         size="small">搜索
              </el-button>
              <el-button plain
                         size="small"
                         @click="cancelSearch">取消
              </el-button>

            </div>
          </div>
          <div class="seachBtn">
            <el-button type="primary"
                       size="small">多选
            </el-button>
            <el-button plain
                       size="small">取消
            </el-button>

          </div>
        </div>
        <!-- 左侧查询列表 -->
        <TelemeterDataTable :satePage.sync="pageList"
                            :tableMapList.sync="tableMapList"></TelemeterDataTable>
      </div>
      <!-- 右侧图表列表 -->
      <div class="mainRightChart">
        <TelemeterMainChartList></TelemeterMainChartList>
      </div>
    </div>
  </div>
</template>
<script>
// 页面整体
// const cityOptions =
import TelemeterDataTable from './telemeterDataTable'
import TelemeterMainChartList from './telemeterMainChartList'
import Realtelemetry from 'api/RealtelemetryModel'
import axios from 'utils/http'

export default {
  components: {
    TelemeterDataTable,
    TelemeterMainChartList
  },
  data () {
    return {
      satellite: 0,
      checkAll: false,
      checkedCities: [],
      cities: null, // 数据包名
      isIndeterminate: true,
      searchValue: '', // 搜索框
      satelliteList: null,
      childSatePage: null,
      pageList: [],
      tableMapList: []
    }
  },
  methods: {
    handleCheckAllChange (val) {
      this.checkedCities = val ? this.cities : []
      this.isIndeterminate = false
    },
    handleCheckedCitiesChange (value) {
      let checkedCount = value.length
      this.checkAll = checkedCount === this.cities.length
      this.isIndeterminate = checkedCount > 0 && checkedCount < this.cities.length
    },
    // 搜索置空
    cancelSearch () {
      this.searchValue = ''
    },
    async queryInfo () {
      let res = await Realtelemetry.getQueryInfo()
      this.satelliteList = res.data.info
    },
    // 获取卫星包名
    async queryPackgeAndParam () {
      let res = await Realtelemetry.queryPackageAndParam(1)
      this.cities = Object.keys(res.data.info[1])
      this.childSatePage = res.data.info[1]
    }
  },
  created () {
    this.queryInfo()
    this.queryPackgeAndParam()
  },
  watch: {

    checkedCities: {
      handler (val, oldVal) {
        if (val.length == 0) {
          return
        }
        this.pageList = []
        this.tableMapList = []

        val.forEach(item => {
          this.tableMapList = this.tableMapList.concat(this.childSatePage[item])
          this.pageList = this.pageList.concat(this.childSatePage[item].map(item => {
            return item.id
          }))
        })
      },
      immediate: true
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

    .bottam {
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
        height: 100px;
        display: flex;
        align-items: center;
        width: 99%;
        justify-content: space-between;
        border: 1px solid #eaeaea;

        .seachInt {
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

        .seachBtn {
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
