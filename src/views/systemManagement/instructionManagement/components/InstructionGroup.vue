<template>
  <div class="instruction-group-container">
    <div class="group-title">指令分组</div>
    <div
      class="group-content-container"
      :style="{ height: `${getTableHeight}px`, 'overflow-y': 'auto' }"
    >
      <div
        class="group-content"
        :class="{ '--active': activeGroupId === item.id }"
        v-for="item in groupList"
        :key="item.id"
        @click="activeGroup(item.id)"
      >
        <div class="group-content-title">{{ item.groupInfo }}</div>
        <div class="group-content-btns">
          <el-popover
            placement="top"
            :title="item.groupInfo"
            width="200"
            trigger="hover"
            :content="item.description"
          >
            <svg class="icon" aria-hidden="true" slot="reference">
              <use xlink:href="#icon31yiwen" />
            </svg>
          </el-popover>
          <el-button
            type="text"
            icon="el-icon-edit-outline"
            @click.stop="addOrEditGroup(item)"
          ></el-button>
        </div>
      </div>
      <div class="group-content add-group">
        <el-button type="text" icon="el-icon-circle-plus" @click="addOrEditGroup({})">
          添加分组
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import InstructionGroupModel from 'api/sat-basic/InstructionGroupModel'
import heightMinix from 'utils/heightMinix'
import store from 'store/store'

export default {
  mixins: [heightMinix],
  data() {
    return {
      height: 500,
      groupList: [],
      activeGroupId: '',
      row: {
        id: 1001,
        code: 'E0',
        name: 'TMS-001',
        desc: '描述内容',
      },
    }
  },
  props: {
    defaultPageHeight: {
      type: Number,
      default: () => {
        return 0
      },
    },
  },
  methods: {
    /**
     * 添加分组
     */
    addOrEditGroup(row) {
      this.$EventBus.$emit('addOrEditGroup', row)
    },
    /**
     * 获取分组列表
     */
    async getGroupList(satelliteId) {
      const promise = await InstructionGroupModel.getGroupList(satelliteId)
      if (promise.data.status) {
        this.groupList = promise.data.info
        store.commit('instructionManagement/SET_GROUP_LIST', this.groupList)
        if (this.groupList.length === 0) {
          this.activeGroupId = ''
          store.commit('instructionManagement/SET_ACTIVE_GROUP_ID', '')
          return
        }
        if (!this.activeGroupId) {
          // 默认激活第一个
          this.activeGroupId = this.groupList[0] && this.groupList[0].id
          store.commit('instructionManagement/SET_ACTIVE_GROUP_ID', this.activeGroupId)
          this.$EventBus.$emit('updateInsTable', this.activeGroupId)
        } else {
          // 激活之前选中的分组
          store.commit('instructionManagement/SET_ACTIVE_GROUP_ID', this.activeGroupId)
          this.$EventBus.$emit('updateInsTable', null)
        }
      }
    },
    /**
     * 激活分组
     */
    activeGroup(groupId) {
      this.activeGroupId = groupId
      store.commit('instructionManagement/SET_ACTIVE_GROUP_ID', groupId)
      this.$EventBus.$emit('updateInsTable', groupId)
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
    }),
    getTableHeight() {
      let routerViewContainer = this.innerHeight
      return routerViewContainer - this.defaultPageHeight
    },
  },
  watch: {
    satellite: {
      immediate: true,
      async handler(newSat) {
        if (!newSat || !newSat.id) return
        this.activeGroupId = ''
        await this.getGroupList(newSat.id)
      },
    },
  },
  mounted() {
    this.$EventBus.$on('updateGroupList', async ({ mode, groupId }) => {
      const satId = this.satellite?.id
      if (!satId) return
      // mode: saveOrUpdate-保存或编辑分组，remove-删除分组，updateGroupList-批量添加指令
      if (mode === 'saveOrUpdate') {
        await this.getGroupList(satId)
      } else if (mode === 'remove') {
        if (this.activeGroupId === groupId) {
          // 删除的是当前组，切换到前一个或后一个
          let currentGroupIndex = this.groupList.findIndex((e) => e.id === groupId)
          if (currentGroupIndex === 0) {
            // 删除第1个，激活后一个
            this.activeGroupId = this.groupList[1]?.id
          } else {
            // 删除前2-n个，激活前一个
            this.activeGroupId = this.groupList[currentGroupIndex - 1]?.id
          }
        }
        await this.getGroupList(satId)
      } else if (mode === 'batchAddIns') {
        // 批量添加指令
        await this.getGroupList(satId)
      }
    })
    this.$EventBus.$on('updateGroupByAddIns', async (groupId) => {
      // groupId有值时，为添加指令，否则为校对指令
      this.activeGroup(groupId || this.activeGroupId)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('updateGroupList')
    this.$EventBus.$off('updateGroupByAddIns')
  },
}
</script>

<style lang="scss" scoped>
.instruction-group-container {
  width: 230px;
  background-color: #fff;
  .group-title {
    height: 55px;
    line-height: 55px;
    text-align: center;
    color: #707070;
    background-color: #f8f8f8;
  }
  .group-content-container {
    .group-content {
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #303133;
      cursor: pointer;
      &:hover {
        background-color: #ebeef5;
      }
      .group-content-title {
        font-size: 12px;
        width: 65%;
        text-align: center;
        word-wrap: break-all;
        word-break: normal;
        overflow: hidden;
      }
      .group-content-btns {
        display: flex;
      }
      .icon {
        position: relative;
        top: 2px;
        margin: 0 8px;
        font-size: 12px;
        cursor: pointer;
      }
      .el-button {
        color: #303133;
        font-size: 14px;
        padding: 0;
        margin: 0;
      }
    }
    .--active {
      background-color: #ebeef5;
      border-right: 2px solid #1890ff;
      .group-content-title {
        color: #409eff;
      }
    }
    .add-group {
      .el-button {
        &:hover {
          color: #409eff;
        }
      }
    }
  }
}
</style>
