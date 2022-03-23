<template>
  <div class="data-table-box">
    <el-table
      ref="dataTable"
      :data="dataTable"
      :height="getTableHeight"
      header-cell-class-name="table-header-style"
      style="width: 100%"
      @selection-change="dataSelection">
      <el-table-column type="selection" width="55"/>
      <el-table-column label="类型" width="80">
        <template slot-scope="{row}">
          <span> {{ getType(row.taskType) }} </span>
        </template>
      </el-table-column>
      <el-table-column label="名称">
        <template slot-scope="{row}">
          <span> {{ getName(row) }} </span>
        </template>
      </el-table-column>
      <el-table-column label="处理进度" width="520">
        <template slot-scope="{row}">
          <el-steps class="cus-steps" :space="200" :active="getNum(row)">
            <el-step title="接收">
              <template slot="icon">
                <svg class="icon icon-big" aria-hidden="true">
                  <use xlink:href="#iconzhengquewancheng"></use>
                </svg>
              </template>
            </el-step>
            <el-step title="待处理"></el-step>
            <el-step title="解析中"></el-step>
            <el-step title="失败" v-if="row.datFileParseFlag === 3"></el-step>
            <el-step title="成功" v-else></el-step>
          </el-steps>
        </template>
      </el-table-column>
      <el-table-column label="接收时间" prop="actualStartTime" width="160"></el-table-column>
      <el-table-column label="操作" width="160">
        <template slot-scope="{row}">
          <el-button @click="view(row)" type="text">查看</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination">
      <el-pagination
        :page-size="20"
        :total="total"
        background
        @current-change="handleCurrentChange"
        layout="total, prev, pager, next">
      </el-pagination>
    </div>
  </div>
</template>

<script>
import heightMinix from 'utils/heightMinix'
import { typeOpt } from '../config'

export default {
  props: {
    total: {
      type: Number,
      default: () => {
        return 0
      }
    },
    table: {
      type: Array,
      default: () => {
        return []
      }
    },
    defaultPageHeight: {
      total: {
        type: Number,
        default: () => {
          return 0
        }
      }
    }
  },
  watch: {
    table (newValue) {
      this.dataTable = newValue
    }
  },
  name: 'dataTable',
  mixins: [heightMinix],
  data () {
    return {
      dataTable: []
    }
  },
  computed: {
    getTableHeight () {
      let routerViewContainer = this.innerHeight
      return routerViewContainer - this.defaultPageHeight
    }
  },
  methods: {
    dataSelection (e) {
      this.$emit('update:selectLength', e.length)
    },
    // 取消多选框选中
    setCurrent () {
      this.$refs.dataTable?.clearSelection()
    },
    getType (index) {
      return typeOpt.filter(v => v.value === index)[0]?.label
    },
    getName (row) {
      const { datFilePath = '' } = row
      if (datFilePath && datFilePath.length > 3) {
        const index = datFilePath.lastIndexOf('/')
        return datFilePath.substring(index + 1, datFilePath.length || 0)
      }
      return '无'
    },
    getNum (row) {
      console.log(row.datFileParseFlag)
      if (row.datFileParseFlag === 0 && row.datFilePath?.length > 3) {
        return 0
      } else if (row.datFileParseFlag > 0 && row.datFileParseFlag <= 2) {
        return (row.datFileParseFlag + 2)
      } else if (row.datFileParseFlag >= 3) return 4
      return -1
    },
    handleCurrentChange (e) {
      this.$emit('sonEvent', 'current', e)
    },
    // 查看
    view (row) {
      console.log(row)
      this.$emit('sonEvent', 'view', row)
    }
  }
}
</script>

<style lang="scss">
.data-table-box {
  .table-header-style {
    background-color: rgba(250, 250, 250, 1);
    border: 1px solid rgba(232, 232, 232, 1);
    border-left: none;
    border-right: none;
  }

  .pagination {
    margin-top: 10px;
    text-align: center;
  }

  .cus-steps .el-step .el-step__main {
    position: absolute;
    left: 24px;
    top: 0;
    height: 26px;
    line-height: 26px;
    background-color: #fff;
    padding: 0 5px;
  }

  .cus-steps .el-step .el-step__title {
    line-height: 26px;
    font-size: 14px;
  }

  .cus-steps .el-step__title.is-process {
    font-weight: 500;
  }

  .cus-steps .el-step:last-of-type.is-flex {
    flex-basis: 120px !important;
  }

  .cus-steps .el-step__head {
    width: 96%;
  }

  .cus-steps .el-step__icon.is-text {
    width: 24px;
    height: 24px;
  }

  .cus-steps .el-step.is-horizontal .el-step__line {
    top: 12px;
  }

  .cus-steps .el-step__head.is-process {
    border-color: #369afe;
  }

  .cus-steps .el-step__head.is-process .el-step__icon.is-text {
    color: #fff;
    background-color: #369afe;
  }
}
</style>

<style scoped lang="scss">
/deep/ .icon {
  margin-right: 0;
  width: 32px;
  height: 32px;
}

.icon-big {
  font-size: 32px;
}
</style>
