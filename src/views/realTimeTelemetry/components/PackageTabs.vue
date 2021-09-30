<template>
  <div class="real-tab-main">
    <el-row>
      <el-col :span="24">
        <el-tabs
          v-model="currentActive"
          type="card"
          @tab-remove="removeTab"
          @tab-click="onTabChange">

          <el-tab-pane
            v-for="item in getTabs()"
            :key="item.name"
            :label="item.title"
            :name="item.name.toString()"
            closable
            lazy>
            <slot :packageName="item.title"></slot>
          </el-tab-pane>

        </el-tabs>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { cloneDeep } from 'lodash'

export default {
  name: 'PackageTabs',
  props: ['selectedPkgNamesInTab'],
  data () {
    return {
      currentActive: 0,
      editableTabs: []
    }
  },
  computed: {
    getTabs () {
      return () => this.selectedPkgNamesInTab
    }
  },
  watch: {
    value (newData) {
      this.currentActive = newData
    }
  },
  methods: {
    removeTab (targetName) {
      let currentActive = cloneDeep(this.currentActive)
      if (currentActive === targetName) {
        this.selectedPkgNamesInTab.forEach((tab, index) => {
          if (tab.name === targetName) {
            let nextTab = this.selectedPkgNamesInTab[index + 1] || this.selectedPkgNamesInTab[index - 1]
            if (nextTab) {
              this.currentActive = nextTab.name
            }
          }
        })
      }
      const data = cloneDeep(this.selectedPkgNamesInTab)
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
      if (this.currentActive >= data.length && data.length > 0) {
        this.currentActive = (data.length - 1) + ''
      }
      if (targetName < this.currentActive && this.currentActive !== '0') {
        this.currentActive = (+this.currentActive - 1) + ''
      }
      this.$emit('removeTab', data, title)
    },
    onTabChange (newTab) {
      this.$emit('onTabChange', newTab)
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
  border-bottom: none !important;
}

/deep/ .el-tabs__item.is-active.is-closable {
  border-radius: 4px !important;
}
</style>
