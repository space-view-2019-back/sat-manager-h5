<template>
  <div>
    <!-- 星座遥测包选择头 -->
    <page-header
      @onPageHeaderHeightChange="onPageHeaderHeightChange"
    />

    <!-- 任务规划条件 -->
    <condition-bar
      v-if="isMounted"
      :menu="menu"
      :permissions="permissions"
      class="condition-bar"
    />

    <!-- 任务数据表格 -->
    <div class="display-container" v-if="isMounted">
      <data-table :headerHeight="defaultPageHeight"/>
    </div>

    <handle-config-dialog/>

    <detail-dialog/>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import enums from './enums/enums'
import PageHeader from 'components/ConstellationPageHeader'
import ConditionBar from './components/ConditionBar'
import DataTable from './components/DataTable'
import HandleConfigDialog from './components/HandleConfigDialog'
import DetailDialog from './components/DetailDialog'

export default {
  components: {
    PageHeader,
    ConditionBar,
    DataTable,
    HandleConfigDialog,
    DetailDialog
  },
  props: {
    menu: {
      type: Object
    },
    permissions: {
      type: Array
    }
  },
  data () {
    return {
      enums: enums,
      defaultPageHeight: 130,
      isMounted: false
    }
  },
  mounted () {
    this.isMounted = true
  },
  methods: {
    /**
     * 获取pager-header的高度
     */
    onPageHeaderHeightChange (height) {
      this.defaultPageHeight = 130 + height
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.commonState.satellite
    })
  }
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.display-container {
  width: 100%;
  margin-top: 3px;
  border: 1px solid #ebeef5;
  background-color: #fff;
}
</style>
