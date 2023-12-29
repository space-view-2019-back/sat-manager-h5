<template>
  <div class="cost-table">
    <vxe-grid v-bind="gridOptions" :loading="loading">
      <template #rule="data">
        <span>
          {{ getRuleValue(data) }}
        </span>
      </template>
      <template #time="data">
        <el-button type="text" @click="showCurveInfo(data)">
          {{ getValue(data) }}
        </el-button>
      </template>
    </vxe-grid>
  </div>
</template>

<script>
import ComponentStatistics from 'api/sat-basic/componentStatistics'
export default {
  data() {
    return {
      height: 0,
      loading: false,
      scrollX: { enabled: true },
      scrollY: { enabled: true },
      search: {},
      gridOptions: {
        border: true,
        resizable: true,
        showOverflow: true,
        height: 300,
        align: 'center',
      },
      mergeCells: [
        { row: 1, col: 1, rowspan: 3, colspan: 3 },
        { row: 5, col: 0, rowspan: 2, colspan: 2 },
      ],
      tableData: [],
    }
  },
  methods: {
    handleSizeChange(val) {
      console.log(`每页 ${val} 条`)
    },
    handleCurrentChange(val) {
      console.log(`当前页: ${val}`)
    },
    getValue(data) {
      const key = data.column?.field
      if (!key) {
        return '-'
      }

      const value = data.row[key]
      if (Array.isArray(value)) {
        return value.length
      }
      return value || '-'
    },
    getRuleValue(data) {
      const key = data.column?.field
      if (!key) {
        return '-'
      }
      return data.row[key]?.split('@')[0]
    },
    edit(data) {
      this.$EventBus.$emit('editCost', data)
    },
    async showCurveInfo(data) {
      const key = data.column?.field
      if (Array.isArray(data.row[key]) && !data.row[key].length) {
        return
      }
      const ruleId = data.row['判断规则']?.split('@')[1]
      const query = {
        startTime: this.search.startTime,
        endTime: this.search.endTime,
        cycleType: this.search.cycleType,
        cycleInterval: this.search.cycleInterval || '1',
        ruleId,
        curTime: key,
        planIds: data.row[key],
      }
      this.loading = true
      const res = await ComponentStatistics.getTotalDetail(query)
      this.loading = false
      this.$EventBus.$emit('showCurveInfo', res.data.info)
    },
    getHeight() {
      const height = document.querySelector('.component-statistics')?.clientHeight
      const searchHeight = document.querySelector(
        '.component-statistics .search'
      )?.clientHeight

      if (!height && !searchHeight) {
        setTimeout(() => {
          this.getHeight()
        }, 20)
      }
      this.gridOptions.height = height - searchHeight
    },
    setTableData(resData) {
      // 参数名称合并参数 row第几行 col第几列  rowspan 合并几行 colspan合并几列
      // const parameterCell = { row: 0, col: 0, rowspan: 3, colspan: 1 }
      const cellsArr = []
      // 记录开始的索引 只合并前4列
      let startIndexList = [0, 0, 0, 0]
      // 记录标识
      let marks = []
      //  合并
      const getCellsMerge = (data, length) => {
        if (!marks.length) {
          marks = [...data]
          return
        }

        data.forEach((item, index) => {
          if (index > 3) return

          if (marks.includes(item) && !startIndexList[index]) {
            startIndexList[index] = length
          } else if (!marks.includes(item) && startIndexList[index]) {
            const end = length - startIndexList[index]
            cellsArr.push({
              row: startIndexList[index] - 1,
              col: index,
              rowspan: end + 1,
              colspan: 1,
            })
            marks[index] = item
            startIndexList[index] = 0
          } else {
            marks[index] = item
          }
        })

        if (length == resData.dataList.length - 1) {
          startIndexList.forEach((i, index) => {
            if (i) {
              const end = length - i
              cellsArr.push({
                row: i - 1,
                col: index,
                rowspan: end + 2,
                colspan: 1,
              })
            }
          })
        }
      }

      /**
       * 设置Options
       */
      this.gridOptions = {
        ...this.gridOptions,
        toolbarConfig: {
          slots: {
            // 自定义工具栏模板
            buttons: 'toolbar_buttons',
          },
        },
        columns: resData.titleList.map((key, index) => {
          let slots = ''
          if (index > 4) {
            slots = {
              default: 'time',
            }
          }

          if (index == 4) {
            slots = {
              default: 'rule',
            }
          }
          return {
            field: key,
            title: key,
            minWidth: 250,
            slots,
          }
        }),
        data: resData.dataList.map((data, index) => {
          const obj = {}

          getCellsMerge(data, index)
          for (let i = 0; i < resData.titleList.length; i++) {
            const key = resData.titleList[i]
            obj[key] = data[i]
          }
          return obj
        }),
      }

      this.gridOptions.mergeCells = cellsArr
      this.loading = false
    },
  },
  mounted() {
    this.getHeight()
    this.$EventBus.$on('showTableLoading', () => {
      this.loading = true
    })
    this.$EventBus.$on('hideTableLoading', () => {
      this.loading = false
    })

    this.$EventBus.$on('getTotalInfo', (data) => {
      this.search = data.query
      this.setTableData(data.data)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('showTableLoading')
    this.$EventBus.$off('hideTableLoading')
    this.$EventBus.$off('getTotalInfo')
  },
}
</script>

<style lang="scss" scoped>
.cost-table {
  background-color: #fff;

  .el-pagination {
    text-align: center;
  }

  :deep(.vxe-table--body-wrapper) {
    &::-webkit-scrollbar {
      width: 12px !important;
      height: 12px !important;
    }

    &::-webkit-scrollbar-thumb {
      border-radius: 12px;
      background: #ebebeb;
    }
  }
}
</style>
