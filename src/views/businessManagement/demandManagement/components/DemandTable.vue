<template>
  <div id="demand-table">
    <div class="content-body">
      <el-table
        size="mini"
        :data="demandList"
        :key="tableItemKey"
        max-height="300"
        style="width: 100%"
        @selection-change="handleDemandSelectionChange">
        <el-table-column
          type="selection"
          width="55">
        </el-table-column>
        <el-table-column
          align="center"
          prop="name"
          label="需求名称"
          width="100">
        </el-table-column>
        <el-table-column
          align="center"
          prop="frequency"
          label="频次要求"
          width="70">
        </el-table-column>
        <el-table-column
          align="center"
          prop="lateralSwingAngle"
          label="侧摆角要求"
          width="80">
        </el-table-column>
        <el-table-column
          align="center"
          prop="cloudPercent"
          label="云量限制"
          width="70">
        </el-table-column>
        <el-table-column
          align="center"
          prop="priority"
          label="任务优先级"
          width="80">
        </el-table-column>
        <el-table-column
          align="center"
          prop="createTime"
          label="提交时间">
        </el-table-column>
      </el-table>
    </div>
    <!-- 列表操作选项-->
    <div class="content-footer">
      <div class="content-footer-info">
        <span>已选择</span>
        <span> {{ demandSelection.length }} </span>
        <span>项</span>
      </div>
      <div class="content-footer-button">
        <el-button size="mini" @click="deleteDemands">删除</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import DemandModel from 'api/platform-demand/DemandModel'
import Map from '@/utils/map'
import { mapState } from 'vuex'
import arrayUtil from 'utils/arrayUtil'

export default {
  name: 'DemandTable.vue',
  data () {
    return {
      demandList: [],
      tableItemKey: Math.random(),
      demandSelection: [],
      selectedDemandShpLayers: {}
    }
  },
  created () {
    this.queryDemandList()
  },
  methods: {
    handleDemandSelectionChange (val) {
      let formerDemandSelection = JSON.stringify(this.demandSelection)
      this.demandSelection = val
      this.initSelectShp(JSON.parse(formerDemandSelection), val)
    },
    async queryDemandList () {
      let queryCondition = {}
      let promise = await DemandModel.queryDemandList(queryCondition)
      this.demandList = promise.data.info
      this.tableItemKey = Math.random()
    },
    initSelectShp (formerDemandSelection, afterDemandSelection) {
      let diffObj = arrayUtil.getArrayDiffByOption(formerDemandSelection, afterDemandSelection, 'id')
      if (diffObj.deletedItems.length !== 0) {
        this.leafletMap.map.removeLayer(this.selectedDemandShpLayers[diffObj.deletedItems[0].id])
      }
      if (diffObj.addedItems.length !== 0) {
        this.selectedDemandShpLayers[diffObj.addedItems[0].id] = Map.createGeoJsonLayer(this.leafletMap.map, JSON.parse(diffObj.addedItems[0].geom))
      }
    },
    deleteDemands () {
      let deletedIds = []
      this.demandSelection.forEach((item) => {
        this.demandList.splice(this.demandList.indexOf(item), 1)
        deletedIds.push(item.id)
      })
      DemandModel.deleteDemandList(deletedIds)
    }
  },
  computed: {
    ...mapState({
      leafletMap: state => state.leafletMap
    })
  }
}
</script>

<style scoped>

.content-body {
  width: 600px;
  margin: 10px -10px;
}

.content-footer {
  display: flex;
  justify-content: space-between;
}
</style>
