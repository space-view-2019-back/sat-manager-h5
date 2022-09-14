<template>
  <div>
    <div @click="useTemplate" class="template-list-item" v-if="item.mode !== 'draft'">
      <div class="template-list-item-title">
        <span>{{ item.interpretationName }}</span>
      </div>
      <div class="template-list-item-detail">
        <span>{{ item.subInterpretationName }}</span>
      </div>
      <el-button class="flex-center">使用模板</el-button>
    </div>
    <div class="template-list-item flow-draft" v-else>
      <div class="flow-draft-title">编辑上次保存</div>
      <div class="template-list-item-detail">
        <span>仅显示最后一个保存的内容</span>
      </div>
      <div class="template-list-item-btns">
        <el-button class="flex-center" @click="useTemplate">编 辑</el-button>
        <el-popconfirm
          cancel-button-text="取消"
          confirm-button-text="确定"
          icon="el-icon-info"
          icon-color="red"
          title="是否确认删除此配置?"
          @confirm="deleteTemplate"
        >
          <el-button slot="reference" class="flex-center" size="small">删 除</el-button>
        </el-popconfirm>
      </div>
    </div>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import storageUtil from 'utils/storageUtil'

export default {
  props: {
    item: Object,
  },
  data() {
    return {}
  },
  computed: {
    ...mapState({
      userId: (state) => state.user.id,
    }),
  },
  methods: {
    useTemplate() {
      this.$EventBus.$emit('handleJudge', this.item)
    },
    deleteTemplate() {
      store.commit('flowManagement/SET_HAS_FLOW_DATA_DRAFT', false)
      let flow = storageUtil.getLocalStorage('flow') || {}
      delete flow[this.userId]
      storageUtil.setLocalStorage('flow', flow)
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.template-list-item,
.flow-draft {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 175px;
  height: 103px;
  padding: 14px 17px 12px;
  margin: 10px 10px 0;
  background: rgba(255, 255, 255, 1);
  border: 1px solid rgba(240, 240, 240, 1);
  transition: all 0.3s;
  border-radius: 12px;
  cursor: pointer;
  filter: blur(0px);
  &:hover {
    border: 1px solid #3370ff;
    .el-button {
      background-color: #3370ff;
      color: #fff;
    }
  }
  &-title {
    color: rgba(42, 130, 228, 1);
    font-size: 16px;
    font-weight: 500;
  }
  &-detail {
    color: rgba(112, 112, 112, 1);
    font-size: 14px;
    font-weight: 400;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    word-break: break-all;
  }
  .el-button {
    margin-left: 50%;
    transform: translateX(-50%);
    width: 113px;
    height: 32px;
    border: 1px solid rgba(42, 130, 228, 1);
    border-radius: 3px;
  }
}
.flow-draft {
  cursor: default;
  .template-list-item-btns {
    display: flex;
    align-items: center;
    justify-content: space-around;
    .el-button {
      margin: 0;
      transform: none;
      width: 80px;
      &:hover {
        background-color: #3370ff;
        color: #fff;
      }
    }
  }
  &-title {
    color: rgb(228, 42, 42);
    font-size: 16px;
    font-weight: 500;
  }
  &:hover {
    border: 1px solid #fff;
    .el-button {
      background-color: #fff;
      color: #606266;
    }
  }
}
</style>
