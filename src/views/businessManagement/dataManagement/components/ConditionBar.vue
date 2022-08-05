<template>
  <condition-bar>
    <template slot="conditions">
      <el-form-item label="数据类型：">
        <el-select
          v-model="condition.dataType"
          clearable>
          <el-option
            v-for="item in options.dataTypes"
            :key="item.label"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="入库时间：">
        <el-date-picker
          v-model="condition.timeRange"
          type="datetimerange"
          align="center"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          value-format="yyyy-MM-dd HH:mm:ss"
        />
      </el-form-item>

      <el-form-item label="处理状态：">
        <el-select
          v-model="condition.status"
          clearable>
          <el-option
            v-for="item in Object.values(enums.handleStatusEnum)"
            :key="item.label"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
    </template>
  </condition-bar>
</template>

<script>
import store from 'store/store'
import ConditionBar from '@/components/ConditionBar'
import enums from '../enums/enums'
import TaskDataModel from '@/api/sat-basic/TaskDataModel'

export default {
  components: { ConditionBar },
  data () {
    return {
      enums: enums,
      condition: {},
      options: {
        dataTypes: []
      }
    }
  },
  mounted () {
    this.getTaskDataType()
  },
  methods: {
    async getTaskDataType () {
      let promise = await TaskDataModel.getTaskDataType()
      if (promise.data.status) {
        let dataTypes = promise.data.info
        this.options.dataTypes = dataTypes
        let dataTypeMap = new Map()
        dataTypes.forEach(dataType => {
          dataTypeMap.set(~~dataType.value, dataType.label)
        })
        store.commit('dataManagement/SET_DATA_TYPE_MAP', dataTypeMap)
      }
    }
  },
  watch: {
    condition: {
      immediate: true,
      deep: true,
      handler () {
        store.commit('dataManagement/SET_CONDITION', this.condition)
      }
    }
  }
}
</script>
