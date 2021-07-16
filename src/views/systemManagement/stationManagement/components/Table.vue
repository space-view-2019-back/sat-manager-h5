<template>
  <div class="groun-manage-table">
    <el-alert :closable="false" type="info" show-icon>
      <span slot="title">
        当前选中了<span class="color">10</span>项 <span class="color">清空</span>
      </span>
    </el-alert>
    <!--    <u-table-->
    <!--      :data="tableData"-->
    <!--      :height="height"-->
    <!--      how-body-overflow="tooltip"-->
    <!--      beautifyTable-->
    <!--      style="width: 100%">-->
    <!--      <u-table-column type="expand">-->
    <!--        <template slot-scope="{ row }">-->
    <!--          <u-table-->
    <!--            :data="row.stationDetails"-->
    <!--            style="width: 100%">-->
    <!--            <u-table-column prop="altitude" label="高程"/>-->
    <!--            <u-table-column prop="antennaAperture" label="天线口径"/>-->
    <!--            <u-table-column prop="minElevation" label="最低仰角"/>-->
    <!--            <u-table-column prop="maxElevation" label="最高仰角"/>-->
    <!--            <u-table-column prop="frequencyChannel" label="频段"/>-->
    <!--            <u-table-column prop="function" label="功能"/>-->
    <!--            <u-table-column prop="status" label="状态"/>-->
    <!--          </u-table>-->
    <!--        </template>-->
    <!--      </u-table-column>-->
    <!--      <u-table-column-->
    <!--        v-for="item in columns"-->
    <!--        :key="item.id"-->
    <!--        :resizable="item.resizable"-->
    <!--        :show-overflow-tooltip="item.showOverflow"-->
    <!--        :prop="item.prop"-->
    <!--        :label="item.label"-->
    <!--        :fixed="item.fixed"-->
    <!--        :width="item.width"/>-->
    <!--    </u-table>-->
    <ux-grid
      ref="plTable"
      :height="height"
      :big-data-checkbox="checked"
      how-body-overflow="tooltip"
      beautifyTable
      :row-height="rowHeight"
      :border="false"
      :checkboxConfig="{highlight: true}"
      :span-method="arraySpanMethod"
      :expand-config="{labelField: 'name', expandAll: false}"
    >
      <ux-table-column type="checkbox" width="80"/>
      <ux-table-column type="index" width="100"/>
      <ux-table-column
        v-for="item in columns"
        :key="item.id"
        :resizable="item.resizable"
        :show-overflow-tooltip="item.showOverflow"
        :field="item.prop"
        :title="item.label"
        :fixed="item.fixed"
        :width="item.width"/>
    </ux-grid>
  </div>
</template>

<script>
export default {
  name: 'Table',
  props: {
    tableData: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  watch: {
    tableData (newData, old) {
      this.$refs.plTable.reloadData(newData)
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
          prop: 'providerId',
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
          label: '天线口径'
        },
        {
          prop: 'minElevation',
          id: 8,
          label: '最低仰角'
        },
        {
          prop: 'maxElevation',
          id: 9,
          label: '最高仰角',
          width: 200
        },
        {
          prop: 'latitude',
          id: 10,
          label: '频段',
          width: 200
        }
      ]
    }
  },
  methods: {
    selectable (row, index) {
      if (index === 1) {
        return false
      } else {
        return true
      }
    },
    // 单元格合并
    arraySpanMethod ({ row, column, rowIndex, columnIndex }) {
      // columnIndex---列 rowIndex---行
      console.log(row, column, rowIndex, columnIndex)
      const data = this.tableData
      if (data[columnIndex].id === data[columnIndex + 1]?.id && data[columnIndex][column.property] === data[columnIndex + 1][column.property]) {
        return {
          rowspan: 2,
          colspan: 1
        }
      } else {
        return {
          rowspan: 1,
          colspan: 1
        }
      }
      // console.log(row, column, rowIndex, columnIndex)
    }
  }
}
</script>

<style lang="scss">
.groun-manage-table {
  .el-alert--info.is-light {
    background-color: rgba(230, 247, 255, 1) !important;
    border: 1px solid rgba(186, 231, 255, 1) !important;
  }

  .el-icon-info {
    color: #268FE7 !important;
  }

  .color {
    color: #1890FF;
    cursor: pointer;
  }
}
</style>
