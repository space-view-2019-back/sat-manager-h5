<template>
  <div class="real-tab-main">
    <el-row>
      <el-col :span="24">
        <el-tabs
          v-model="currentActive"
          :class="{'is-fixed': isFixed}"
          type="card"
          @tab-remove="removeTab"
          @tab-click="onTabChange">
          <el-tab-pane
            v-for="item in getTabs()"
            :key="item.name"
            :label="item.title"
            :name="item.name + ''"
            closable
            lazy>
            <slot :packageName="item.title" :id="item.name"></slot>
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
  props: ['selectedPkgNamesInTab', 'value', 'isFixed'],
  data () {
    return {
      currentActive: this.value,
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
  created () {
    if (this.value === '0' && this.selectedPkgNamesInTab.length) {
      this.currentActive = this.selectedPkgNamesInTab[0].name
    }
  },
  mounted () {
    this.$EventBus.$on('deleteTab', (activeTab) => {
      this.removeTab(activeTab)
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('deleteTab')
  },
  methods: {
    removeTab (targetName) {
      let currentActive = cloneDeep(this.currentActive)
      const data = cloneDeep(this.selectedPkgNamesInTab)
      if (currentActive === targetName) {
        data.forEach((tab, index) => {
          if (tab.name.toString() === targetName) {
            let nextTab = data[index - 1] || data[index + 1]
            if (nextTab) {
              this.currentActive = nextTab.name.toString()
            }
          }
        })
      }
      let index = 0
      let title
      for (let i = 0; i <= data.length; i++) {
        if (data[i]?.name.toString() === targetName) {
          index = i
          title = data[i].title
          break
        }
      }
      data.splice(index, 1)
      this.$emit('removeTab', data, title, this.currentActive)
    },
    onTabChange (newTab) {
      this.$emit('onTabChange', newTab)
    }
  }
}
</script>

<style lang="scss" scoped>
::v-deep .el-tabs__item.is-active {
  background-color: #FFFFFF;
}

::v-deep .el-tabs__header {
  margin: 0;
  border-bottom: none !important;
}

::v-deep .el-tabs__item.is-active.is-closable {
  border-radius: 4px !important;
}

.el-tabs.is-fixed {
  position: relative;

  ::v-deep .el-tabs__header {
    position: fixed;
    width: calc(25vw - 10px);
    z-index: 999;
  }

  ::v-deep .el-tab-pane {
    margin-top: 40px;
  }

  ::v-deep .el-tabs__nav-scroll {
    background-color: #f2f2f2;
  }
}
</style>
