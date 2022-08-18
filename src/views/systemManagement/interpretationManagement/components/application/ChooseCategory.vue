<template>
  <div class="category-container">
    <MessageLabel class="message-label">
      <span>已选类型:&nbsp;</span>
      <span>{{ getCategoryStr }}</span>
    </MessageLabel>
    <!-- 内容详情 -->
    <div class="content-detail">
      <div>详细选择</div>
      <!-- 间接公共前/后判 -->
      <div class="content-detail-instruction-public" v-if="isShowInsPublic">
        <el-radio-group v-model="instructionContent" @change="changeInsContent">
          <el-radio
            v-for="item in instructionContentOptions"
            :key="item.id"
            :label="item.id"
          >
            {{ item.name }}
          </el-radio>
        </el-radio-group>
      </div>
      <!-- 指令私有前/后判 -->
      <div v-if="isShowInsPrivate">
        <instruction-picker
          v-if="satellite"
          :flowMainData="flowMainData"
          :satelliteId="Number(satellite.id)"
        />
      </div>
    </div>
  </div>
</template>

<script>
import InstructionPicker from './InstructionPicker.vue'
import MessageLabel from 'components/MessageLabel'

import authMixin from '@/mixins/authMixin'
import { mapState } from 'vuex'
import store from 'store/store'
import { cloneDeep } from 'lodash'

export default {
  mixins: [authMixin],
  components: { InstructionPicker, MessageLabel },
  props: {
    flowMainData: Object
  },
  data() {
    return {
      /* 参数判读详情 */
      paramDetail: 1,
      /* 故障详情 */
      troubleDetail: 1,
      instructionContent: 20,
      instructionContentOptions: [
        {
          id: 20,
          name: '间接指令',
        },
        {
          id: 30,
          name: '程控数据块',
        },
        {
          id: 40,
          name: '程控指令块',
        },
      ],
      categoryMap: {
        11: '直接指令公共前/后判',
        21: '间接指令公共前/后判',
        31: '程控数据块公共前/后判',
        41: '程控指令块公共前/后判',
        51: '指令私有前/后判',
        61: '故障指令私有前/后判',
        71: '故障指令组私有前/后判',
        101: '遥测参数判读规则',
        102: '自定义参数判读规则',
        201: '故障判读规则',
      },
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      // flowMainData: (state) => state.flowManagement.flowMainData,
    }),
    getCategoryStr() {
      let firstKey = Object.keys(this.flowMainData)[0]
      return this.categoryMap[firstKey]
    },
    isShowInsPublic() {
      let firstKey = Object.keys(this.flowMainData)[0]
      let insPublicList = ['21', '22', '31', '32', '41', '42']
      return insPublicList.includes(firstKey)
    },
    isShowInsPrivate() {
      let firstKey = Object.keys(this.flowMainData)[0]
      return firstKey === '51'
    },
  },
  methods: {
    /**
     * 指令公共前后判的详细分类变化
     */
    changeInsContent(type) {
      let copyFlowMainData = cloneDeep(this.flowMainData)
      Object.values(copyFlowMainData).forEach((e, index) => {
        copyFlowMainData[type + index + 1] = e
        delete copyFlowMainData[e.type]
        copyFlowMainData[type + index + 1]['type'] = type + (index + 1)
      })
      store.commit('flowManagement/SET_FLOW_MAIN_DATA', copyFlowMainData)
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.category-container {
  .interpretation-type,
  .detail-type {
    margin-bottom: 22px;
    &-title {
      font-size: 18px;
      margin-bottom: 8px;
      font-family: '微软雅黑';
    }
    .el-radio-group {
      display: flex;
      flex-direction: column;
      .el-radio {
        margin: 6px;
      }
    }
  }
  .content-detail {
    &-instruction-public {
      border-top: 1px solid #eee;
      padding-top: 10px;
    }
  }
  .message-label {
    margin: 20px 0;
    height: 30px;
    color: #444;
  }
}
</style>
