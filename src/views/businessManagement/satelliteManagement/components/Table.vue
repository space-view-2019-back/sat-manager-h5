<template>
  <div>
    <u-table
      ref="satelliteTable"
      :height="getTableHeight"
      :data="data"
      v-loading="loading"
      @selection-change="handleSelectionChange"
      :row-height="40"
      style="width: 100%"
      stripe
      beautifyTable
      size="medium">
      <u-table-column type="selection" width="55"/>
      <u-table-column prop="alias" label="卫星代号"/>
      <u-table-column prop="cnName" label="名称" min-width="150"/>
      <u-table-column label="所属星座">
        <template slot-scope="{row}">
          <span> {{ getConstellation(row.constellationId) }} </span>
        </template>
      </u-table-column>
      <u-table-column prop="orbitHeight" label="轨道高度"/>
      <u-table-column prop="orbitDip" label="轨道倾角"/>
      <u-table-column prop="catalogNumber" label="两行数编号"/>
      <u-table-column label="钉钉机器人">
        <template slot-scope="{row}">
          <span> {{ row.robotCount > 0 ? '已配置' : '未配置' }} </span>
        </template>
      </u-table-column>
      <u-table-column prop="stationCount" label="可用站点数"/>
      <u-table-column prop="healthDesc" label="健康状态"/>
      <u-table-column prop="launchTime" label="发射时间" width="180"/>
      <u-table-column label="操作">
        <template slot-scope="{row}">
          <el-button type="text" @click="$emit('sonEvent', 'edit', row)">编辑</el-button>
          <el-button type="text" @click="$emit('sonEvent', 'change', row)">
            {{ row.status ? '禁用' : '启用' }}
          </el-button>
        </template>
      </u-table-column>
    </u-table>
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
    },
    loading: {
      type: Boolean,
      default: () => {
        return false
      }
    },
    options: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  watch: {
    tableData (newData) {
      this.data = newData
    }
  },
  computed: {
    getTableHeight () {
      return `${document.body.offsetHeight - 220}px`
    }
  },
  data () {
    return {
      checked: true,
      height: 400,
      rowHeight: 50,
      data: this.tableData
    }
  },
  methods: {
    // 取消多选框选中
    setCurrent () {
      this.$refs.satelliteTable.clearSelection()
    },
    // 多选事件
    handleSelectionChange (e) {
      let str = ''
      e.forEach(v => {
        str += v.id + ','
      })
      // this.checkArr = str.slice(0, str.length - 1)
      // this.checkNum = e.length
      this.$emit('sonEvent', 'changeNumeric', {
        index: e.length,
        ids: str.slice(0, str.length - 1)
      })
    },
    // 获取卫星 constellationName
    getConstellation (constellationId) {
      const data = this.options.find(v => {
        return constellationId === v.id
      })
      return data?.constellationName
    }
  }
}
</script>

<style>
</style>
