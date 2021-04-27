<template>
  <div>
    <div class="header">
      <PublicHeader></PublicHeader>
      <div class="bottom">
        <div class="left">
          <p class="title">任务条件：</p>
        </div>
        <div class="right">
          <div>
            <span class="title">
              任务类型:
            </span>
            <el-select v-model="value"
                       placeholder="请选择">
              <el-option-group v-for="group in options"
                               :key="group.label"
                               :label="group.label">
                <el-option v-for="item in group.options"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-option-group>
            </el-select>
          </div>

          <div>
            <span class="title">
              规划时间:
            </span>
            <el-date-picker v-model="searchTime"
                            type="datetimerange"
                            :picker-options="timePickerOptions"
                            range-separator="至"
                            start-placeholder="开始时间"
                            end-placeholder="结束时间"
                            class="param-chart__time-condition"
                            value-format="yyyy-MM-dd HH:mm:ss">
            </el-date-picker>
          </div>
        </div>
      </div>
    </div>
    <div class="bottomTable">
      <div class="left">
        <!-- 任务需求列表 -->
        <el-card class="box-card">
          <div class="demand">
            <div class="search">
              <p>任务需求列表</p>
              <div>
                <el-select v-model="value"
                           placeholder="请选择">
                  <el-option v-for="item in options"
                             :key="item.value"
                             :label="item.label"
                             :value="item.value">
                  </el-option>
                </el-select>
                <el-button size="small"
                           type="primary">搜索</el-button>
              </div>
            </div>
            <div class="titleShow">
              <i class="el-icon-warning-outline"></i>
              <span>已选择</span>
              <span class="total">2</span>
              <span>项</span>
              <el-button type="text">开始分析</el-button>
            </div>
            <div class="tableList">
              <el-table ref="multipleTable"
                        :data="tableData"
                        tooltip-effect="dark"
                        style="width: 100%"
                        height="300"
                        @selection-change="handleSelectionChangeTop">
                <el-table-column type="selection"
                                 width="55">
                </el-table-column>
                <el-table-column label="日期"
                                 width="120"
                                 sortable>
                  <template slot-scope="scope">{{ scope.row.date }}</template>
                </el-table-column>
                <el-table-column prop="name"
                                 label="姓名"
                                 width="120">
                </el-table-column>
                <el-table-column prop="address"
                                 label="地址"
                                 show-overflow-tooltip>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-card>
        <!-- 已规划任务列表 -->
        <el-card class="box-card">
          <div class="demand">
            <div class="search">
              <p>已规划任务列表</p>
            </div>
            <div class="titleShow">
              <i class="el-icon-warning-outline"></i>
              <span>已选择</span>
              <span class="total">2</span>
              <span>项</span>
              <el-button type="text">开始分析</el-button>
            </div>
            <div class="tableList">
              <el-table ref="multipleTable"
                        :data="tableData"
                        tooltip-effect="dark"
                        style="width: 100%"
                        height="300"
                        @selection-change="handleSelectionChangeBottom">
                <el-table-column type="selection"
                                 width="55">
                </el-table-column>
                <el-table-column label="日期"
                                 width="120">
                  <template slot-scope="scope">{{ scope.row.date }}</template>
                </el-table-column>
                <el-table-column prop="name"
                                 label="姓名"
                                 width="120">
                </el-table-column>
                <el-table-column prop="address"
                                 label="地址"
                                 show-overflow-tooltip>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-card>
      </div>
      <!-- 右边图表 仿真分析结果 -->
      <div class="right">
        <el-card class="box-card">
          <div class="demand">
            <div class="search">
              <p>仿真分析结果</p>
            </div>
            <div class="titleShow">
              <i class="el-icon-warning-outline"></i>
              <span>已选择</span>
              <span class="total">2</span>
              <span>项</span>
              <el-button type="text">开始分析</el-button>
            </div>
            <div class="tableList">
              <el-table ref="multipleTable"
                        :data="tableData"
                        tooltip-effect="dark"
                        style="width: 100%"
                        height="660"
                        @selection-change="handleSelectionChangeRight">
                <el-table-column type="selection"
                                 width="55">
                </el-table-column>
                <el-table-column label="日期"
                                 width="120">
                  <template slot-scope="scope">{{ scope.row.date }}</template>
                </el-table-column>
                <el-table-column prop="name"
                                 label="姓名"
                                 width="120">
                </el-table-column>
                <el-table-column prop="address"
                                 label="地址"
                                 show-overflow-tooltip>
                </el-table-column>
              </el-table>
            </div>
          </div>
          <div class="operation">
            <el-button plain
                       size="small">批量操作</el-button>
            <el-button plain
                       size="small">结果导出</el-button>
            <el-button type="primary"
                       size="small"
                       icon="el-icon-plus">添加任务</el-button>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>
<script>
import PublicHeader from 'components/PublicHeader'
export default {
  components: {
    PublicHeader
  },
  data () {
    return {
      options: [{
        label: '热门城市',
        options: [{
          value: 'Shanghai',
          label: '上海'
        }, {
          value: 'Beijing',
          label: '北京'
        }]
      }, {
        label: '城市名',
        options: [{
          value: 'Chengdu',
          label: '成都'
        }, {
          value: 'Shenzhen',
          label: '深圳'
        }, {
          value: 'Guangzhou',
          label: '广州'
        }, {
          value: 'Dalian',
          label: '大连'
        }]
      }],
      value: '',
      searchTime: '',
      timePickerOptions: {
        shortcuts: [
          this.$fun.generateShortcut('近3时', 'hour', 3),
          this.$fun.generateShortcut('近6时', 'hour', 6),
          this.$fun.generateShortcut('近12时', 'hour', 12),
          this.$fun.generateShortcut('近1天', 'day', 1),
          this.$fun.generateShortcut('近2天', 'day', 2),
          this.$fun.generateShortcut('近3天', 'day', 3),
          this.$fun.generateShortcut('近1周', 'day', 7),
          this.$fun.generateShortcut('近1月', 'month', 1)
        ]
      },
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
      multipleSelection: [],
    }
  },
  methods: {
    //任务需求列表
    handleSelectionChangeTop (val) {
      console.log(val);
    },
    //已规划任务列表
    handleSelectionChangeBottom (val) {
      console.log(val);
    },
    //仿真分析结果
    handleSelectionChangeRight (val) {
      console.log(val);
    },
  }
}
</script>
<style lang="less" scoped>
.header {
  width: 100%;
  .bottom {
    display: flex;
    border: 1px solid #eaeaea;
    border-top: none;
    width: 100%;
    .left {
      width: 100px;
      height: 60px;
      background-color: #f0f3f6;
      display: flex;
      align-items: center;
      justify-content: center;
      .title {
        width: 80%;
        font-weight: 600;
      }
    }
    .right {
      flex: 1;
      display: flex;
      width: 70%;
      align-items: center;
      height: 60px;
      div {
        margin-left: 20px;
      }
    }
  }
}
.bottomTable {
  width: 100%;
  display: flex;
  margin-top: 10px;
  .left {
    width: 520px;
    .box-card {
      width: 100%;
      min-height: 360px;
      margin-bottom: 10px;
      .demand {
        .search {
          display: flex;
          align-items: center;
          p {
            width: 100px;
            font-size: 14px;
            color: #333333;
          }
          div {
            flex: 1;
            text-align: right;
            /deep/.el-select .el-input__inner {
              height: 32px;
              line-height: 32px;
            }
            /deep/.el-input__icon {
              height: 32px;
            }
            /deep/.el-button--small,
            .el-button--small.is-round {
              margin-left: 10px;
            }
          }
        }
        .titleShow {
          width: 100%;
          height: 32px;
          background: #ecf5ff;
          border-color: #b3d8ff;
          margin-top: 8px;
          border-radius: 3px;
          display: flex;
          align-items: center;
          i {
            margin-left: 20px;
            color: #409eff;
          }
          span {
            font-size: 12px;
            color: #666666;
            margin: 0 3px;
          }
          .total {
            color: #1890ff;
          }
        }
      }
    }
  }

  .right {
    flex: 1;
    margin-left: 10px;
    width: 100%;
    max-width: 59vw;
    .box-card {
      width: 100%;
      height: 98%;
      .titleShow {
        width: 100%;
        height: 32px;
        background: #ecf5ff;
        border-color: #b3d8ff;
        margin-top: 8px;
        border-radius: 3px;
        display: flex;
        align-items: center;
        i {
          margin-left: 20px;
          color: #409eff;
        }
        span {
          font-size: 12px;
          color: #666666;
          margin: 0 3px;
        }
        .total {
          color: #1890ff;
        }
      }
      .operation {
        display: flex;
        height: 60px;
        align-items: center;
        justify-content: flex-end;
      }
    }
  }
}
</style>