<template>
  <div class="real-tab-main">
    <el-row>
      <el-col :span="24">
        <el-tabs v-model="tabsValue" type="card" @tab-remove="removeTab" :before-leave="beforeLeave">
          <el-tab-pane
            v-for="item in getTabs()"
            :key="item.name"
            :label="item.title"
            :name="item.name + ''"
            closable
            lazy
          >
            <slot :index="item.name" :title="item.title"></slot>
          </el-tab-pane>
        </el-tabs>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { cloneDeep } from 'lodash'

export default {
  name: 'RealTabs',
  props: ['pageNameTabs', 'value'],
  data () {
    return {
      tabsValue: this.value,
      editableTabs: []
    }
  },
  computed: {
    getTabs () {
      return () => {
        return this.pageNameTabs
      }
    }
  },
  mounted () {
   // this.tabsValue = this.pageNameTabs[0]?.name
  },
  watch: {
    value (newData) {
      this.tabsValue = newData
    }
  },
  methods: {
    removeTab (targetName) {
      let tabsValue = cloneDeep(this.tabsValue)
      if (tabsValue === targetName) {
        this.pageNameTabs.forEach((tab, index) => {
          if (tab.name === targetName) {
            let nextTab = this.pageNameTabs[index + 1] || this.pageNameTabs[index - 1]
            if (nextTab) {
              this.tabsValue = nextTab.name
            }
          }
        })
      }
      const data = cloneDeep(this.pageNameTabs)
      let index = 0
      let title
      for (let i = 0; i < data.length; i++) {
        if (data[i].name.toString() === targetName) {
          index = i
          title = data[i].title
          break
        }
      }
      data.splice(index, 1)
      if (this.tabsValue >= data.length && data.length > 0) {
        this.tabsValue = (data.length - 1) + ''
      }
      if (targetName < this.tabsValue && this.tabsValue !== '0') {
        this.tabsValue = (+this.tabsValue - 1) + ''
      }
      this.$emit('removeTab', data, title)
    },
    beforeLeave (newTab) {
      this.$emit('beforeLeave', newTab)
    }
  }
}
</script>

<style lang="scss" scoped>
/deep/ .el-tabs__item.is-active {
  background-color: #FFFFFF;
}

/deep/ .el-tabs__header {
  margin: 0;
  border-bottom: none!important;
}
/deep/ .el-tabs__item.is-active.is-closable {
  border-radius: 4px!important;
}
</style>
