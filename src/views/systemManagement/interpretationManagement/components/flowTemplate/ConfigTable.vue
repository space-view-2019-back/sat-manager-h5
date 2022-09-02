<template>
  <div class="config-list">
    <div class="config-list-title">已配置规则</div>
    <!-- 筛选 -->
    <div class="config-list-toolbar">
      <span>类型筛选：</span>
      <el-select v-model="typeValue" size="small" @change="selectChangeAction">
        <el-option
          v-for="item in judgeTypeOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        ></el-option>
      </el-select>
    </div>
    <vxe-table
      show-overflow
      ref="configTableRef"
      stripe
      align="center"
      :height="getHeight"
      :row-config="{ isHover: true, height: 60 }"
      :data="configList"
      :sort-config="{ trigger: 'cell' }"
    >
      <vxe-column type="seq" title="序号"></vxe-column>
      <vxe-column field="desc" title="描述"></vxe-column>
      <vxe-column title="操作" min-width="200">
        <template #default="{ row }">
          <el-button
            type="primary"
            :loading="row.loading"
            @click="modifyConfig(row)"
            style="margin-right: 10px"
          >
            {{ row.loading ? '数据获取中...' : '修改' }}
          </el-button>
          <el-popconfirm
            cancel-button-text="取消"
            confirm-button-text="确定"
            icon="el-icon-info"
            icon-color="red"
            title="是否确认删除此配置?"
            @confirm="deleteConfig(row)"
          >
            <el-button slot="reference" type="danger">删除</el-button>
          </el-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script>
import watchRule from 'api/sat-basic/watchRule'
import { judgeTypeOptions } from '../data/basicData'
import { mapState } from 'vuex'
import { cloneDeep } from 'lodash'

export default {
  props: {
    flexHeight: Number,
  },
  data() {
    return {
      loading: false,
      typeValue: '',
      judgeTypeOptions,
      /* 判读配置列表 */
      configList: [],
    }
  },
  computed: {
    getHeight() {
      return document.body.offsetHeight - 408 - this.flexHeight
      // return 400
    },
    ...mapState({
      satellite: (state) => state.commonState.satellite,
    }),
  },
  watch: {
    satellite: {
      handler: function (newSat) {
        this.queryRuleList(this.type, newSat.id)
      },
      deep: true,
    },
  },
  created() {
    this.queryRuleList(this.type, this.satellite.id)
  },
  methods: {
    /**
     * 获取判读配置列表
     */
    async queryRuleList(type, satelliteId) {
      let promise = await watchRule.queryRuleList({
        type,
        satelliteId,
      })
      if (promise.data.status) {
        this.configList = promise.data.info
      }
    },
    /**
     * 选择框事件，角色或状态发生变化时，查询用户
     */
    async selectChangeAction(type) {
      await this.queryRuleList(type, this.satellite.id)
    },
    /**
     * 编辑判读
     */
    async modifyConfig(row) {
      this.$set(row, 'loading', true)
      let config = {}
      config.mode = 'modify'
      /* target值是1-7时，有前后判，否则没有后判 */
      config.cardCount = row.target < 8 ? 5 : 3
      let watchMap = cloneDeep(row.watchMap)
      let promiseList = []
      Object.values(watchMap).forEach((item) => {
        item.failHandleConfig = JSON.parse(item.failHandleConfig)
        promiseList.push(watchRule.analysisExp(item.formula))
        item.successHandleConfig = JSON.parse(item.successHandleConfig)
      })

      const res = await Promise.all(promiseList)
      let isAllTrue = res.every((e, index) => {
        Object.values(watchMap)[index]['formulaInfo'] = e.data?.info
        return e.data.status
      })
      /* 只有所有的公式转JSON成功之后，才进行后续操作 */
      if (!isAllTrue) {
        this.$toastUtil.showErrorMessage('存在转换失败的公式，请重试！')
        return
      }
      config.flowData = watchMap
      this.$set(row, 'loading', false)
      this.$EventBus.$emit('handleJudge', config)
    },
    /**
     * 注销用户
     */
    async deleteConfig(row) {
      console.log(row)
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.config-list {
  margin-top: 20px;
  &-title {
    color: #444;
    margin: 0 20px 10px;
    font-weight: 700;
    font-size: 18px;
  }
  &-toolbar {
    display: flex;
    align-items: center;
    padding: 0 30px;
    margin-bottom: 3px;
    color: #555;
    span:nth-child(n + 2) {
      margin-left: 20px;
    }
    /deep/.el-input {
      width: 280px;
    }
  }
}
</style>
