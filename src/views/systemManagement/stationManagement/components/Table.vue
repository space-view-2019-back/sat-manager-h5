<template>
  <div class="ground-manage-table">
    <el-table
      ref="stationTable"
      :data="tableData"
      :span-method="arraySpanMethod"
      border
      v-loading="loading"
      @selection-change="handleSelectionChange"
      height="600"
      class="station-table"
      style="width: 100%">
      <el-table-column
        type="selection"
        width="55"/>
      <template v-for="item in columns">
        <el-table-column
          :prop="item.prop"
          :key="item.id"
          :label="item.label"
          :width="item.width">
        </el-table-column>
      </template>
      <el-table-column label="状态">
        <template slot-scope="{row}">
          <span :class="{'status-box-enable' : !row.isEnabled }" class="status-box">
            {{ row.isEnabled ? '启用' : '禁用' }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="function" label="功能"/>
      <el-table-column prop="description" label="描述信息" width="200"/>
      <el-table-column
        label="操作"
        width="120">
        <template slot-scope="{row}">
          <el-button type="text" @click="editItem(row)">
            编辑
          </el-button>
          <el-button type="text" @click="changeItem(row)">
            {{ row.isEnabled ? '禁用' : '启用' }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
export default {
  name: 'groundTable',
  props: {
    tableData: {
      type: Array,
      default: () => {
        return []
      }
    },
    loading: {
      type: Boolean,
      default: () => {
        return false
      }
    },
    checkNum: {
      type: Number,
      default: () => {
        return 0
      }
    }
  },
  watch: {
    tableData (newData, old) {
      this.rowspan()
      // this.$refs.plTable.reloadData(newData)
    }
  },
  data () {
    return {
      checked: true,
      height: 400,
      rowHeight: 55,
      columns: [
        {
          prop: 'name',
          id: 1,
          label: '地面站名称'
        },
        {
          prop: 'bitMark',
          id: 2,
          label: '标识'
        },
        {
          prop: 'providerName',
          id: 3,
          label: '运营商'
        },
        {
          prop: 'longitude',
          id: 4,
          label: '经度'
        },
        {
          prop: 'latitude',
          id: 5,
          label: '纬度'
        },
        {
          prop: 'altitude',
          id: 6,
          label: '高程'
        },
        {
          prop: 'antennaAperture',
          id: 7,
          label: '天线口径',
          width: 80
        },
        {
          prop: 'minElevation',
          id: 8,
          label: '最低仰角',
          width: 80
        },
        {
          prop: 'maxElevation',
          id: 9,
          label: '最高仰角',
          width: 80
        },
        {
          prop: 'frequencyChannel',
          id: 10,
          label: '频段',
          width: 80
        }
      ],
      // 单元格合并
      objPosition: {}
    }
  },
  methods: {
    // 取消多选框选中
    setCurrent () {
      this.$refs.stationTable.clearSelection()
    },
    // 多选事件
    handleSelectionChange (e) {
      // 地面站ids
      let str = ''
      // 地面站功能ids
      let funIds = ''
      e.forEach(v => {
        str += v.id + ','
        funIds += v.statusId + ','
      })
      // this.checkArr = str.slice(0, str.length - 1)
      // this.checkNum = e.length
      this.$emit('sonEvent', 'changeNumeric', { index: e.length, ids: str.slice(0, str.length - 1), fids: funIds.slice(0, funIds.length - 1) })
      // this.$store.dispatch('stationManagement/setStations', str.slice(0, str.length - 1))
    },
    // 初始化单元格合并
    resetSpan () {
      this.objPosition = {
        name: [],
        nameIndex: 0,
        bitMark: [],
        bitMarkIndex: 0,
        providerName: [],
        providerNameIndex: 0,
        longitude: [],
        longitudeIndex: 0,
        latitude: [],
        latitudeIndex: 0,
        altitude: [],
        altitudeIndex: 0,
        antennaAperture: [],
        antennaApertureIndex: 0,
        minElevation: [],
        minElevationIndex: 0,
        maxElevation: [],
        maxElevationIndex: 0,
        frequencyChannel: [],
        frequencyChannelIndex: 0
      }
    },
    rowspan () {
      // rowArrObj: {},
      // objPosition: {}
      this.resetSpan()
      // 单元格合并计算
      this.tableData.forEach((item, index) => {
        if (index === 0) {
          this.objPosition.name.push(1)
          this.objPosition.nameIndex = 0
          this.objPosition.bitMark.push(1)
          this.objPosition.bitMarkIndex = 0
          this.objPosition.providerName.push(1)
          this.objPosition.providerNameIndex = 0
          this.objPosition.longitude.push(1)
          this.objPosition.longitudeIndex = 0
          this.objPosition.latitude.push(1)
          this.objPosition.latitudeIndex = 0
          this.objPosition.altitude.push(1)
          this.objPosition.altitudeIndex = 0
          this.objPosition.antennaAperture.push(1)
          this.objPosition.antennaApertureIndex = 0
          this.objPosition.minElevation.push(1)
          this.objPosition.minElevationIndex = 0
          this.objPosition.maxElevation.push(1)
          this.objPosition.maxElevationIndex = 0
          this.objPosition.frequencyChannel.push(1)
          this.objPosition.frequencyChannelIndex = 0
        } else {
          this.columns.forEach((v, i) => {
            if (this.tableData[index][v.prop] === this.tableData[index - 1][v.prop] && this.tableData[index].id === this.tableData[index - 1].id) {
              this.objPosition[v.prop][this.objPosition[v.prop + 'Index']] += 1
              this.objPosition[v.prop].push(0)
            } else {
              this.objPosition[v.prop].push(1)
              this.objPosition[v.prop + 'Index'] = index
            }
          })
        }
        // if (index === 0) {
        //   this.spanArr.push(1)
        //   this.position = 0
        // } else {
        //   if (this.tableData[index].name === this.tableData[index - 1].name) {
        //     this.spanArr[this.position] += 1
        //     this.spanArr.push(0)
        //   } else {
        //     this.spanArr.push(1)
        //     this.position = index
        //   }
        // }
      })
    },
    // 单元格合并
    arraySpanMethod ({
                       row,
                       column,
                       rowIndex,
                       columnIndex
                     }) {
      // columnIndex---列 rowIndex---行 column.property
      // 需要合并的列
      const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9]
      // 合并多选框 序号
      if (columnIndex === 0) {
        const _row = this.objPosition.name[rowIndex]
        const _col = _row > 0 ? 1 : 0
        return {
          rowspan: _row,
          colspan: _col
        }
      }
      if (arr.includes(columnIndex)) {
        const _row = this.objPosition[column.property][rowIndex]
        const _col = _row > 0 ? 1 : 0
        return {
          rowspan: _row,
          colspan: _col
        }
      }
    },
    // 编辑一行数据
    editItem (row) {
      this.$emit('sonEvent', 'edit', row)
    },
    changeItem (row) {
      // vm.stationids = ids
      // vm.functionIds = fids
      this.$emit('sonEvent', 'change', row)
      this.setCurrent()
    }
  }
}
</script>

<style lang="scss">
.ground-manage-table {
  .station-table {
    td {
      padding: 0 !important;
      line-height: 42px;
      height: 42px;
    }
  }

  .status-box {
    display: block;
    text-align: center;
    position: relative;

    &:before {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: #18A957;
      content: '*';
      display: block;
      position: absolute;
      top: calc(50% - 4px);
      text-indent: 9999px;
      left: 5px;
    }
  }

  .status-box-enable {
    &:before {
      background-color: #FFBF00 !important;
    }
  }
}
</style>
