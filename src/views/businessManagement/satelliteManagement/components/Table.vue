<template>
  <div class="statelite-table">
    <el-table
      ref="satellteTable"
      :data="data"
      v-loading="loading"
      height="100%"
      @selection-change="handleSelectionChange"
      style="width: 100%">
      <el-table-column type="selection" width="55"/>
      <el-table-column prop="alias" label="卫星代号"/>
      <el-table-column prop="cnName" label="名称"/>
      <el-table-column label="所属星座">
        <template slot-scope="{row}">
          <span> {{ getConstellation(row.constellationId) }} </span>
        </template>
      </el-table-column>
      >
      <el-table-column prop="orbitHeight" label="轨道高度"/>
      <el-table-column prop="orbitDip" label="轨道倾角"/>
      <el-table-column prop="catalogNumber" label="两行数编号"/>
      <el-table-column label="钉钉机器人">
        <template slot-scope="{row}">
          <span> {{ row.robotCount > 0 ? '已配置' : '未配置' }} </span>
        </template>
      </el-table-column>
      >
      <el-table-column prop="stationCount" label="可用站点数"/>
      <el-table-column prop="healthDesc" label="健康状态"/>
      <el-table-column prop="launchTime" label="发射时间" width="180"/>
      <el-table-column label="操作">
        <template slot-scope="{row}">
          <el-button type="text" @click="$emit('sonEvent', 'edit', row)">编辑</el-button>
          <el-button type="text" @click="$emit('sonEvent', 'change', row)">
            {{ row.status ? '禁用' : '启用' }}
          </el-button>
        </template>
      </el-table-column>
      >
    </el-table>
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
      this.$refs.satellteTable.clearSelection()
    },
    // 多选事件
    handleSelectionChange (e) {
      let str = ''
      e.forEach(v => {
        str += v.id + ','
      })
      // this.checkArr = str.slice(0, str.length - 1)
      // this.checkNum = e.length
      this.$emit('sonEvent', 'changeNumeric', { index: e.length, ids: str.slice(0, str.length - 1) })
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
    .statelite-table {
      height: calc(100% - 200px);
    }
</style>
