<template>
  <div class="config-list">
    <div class="config-list-title">已配置规则</div>
    <!-- 筛选 -->
    <div class="config-list-toolbar">
      <span>类型筛选：</span>
      <el-select
        v-model="typeValue"
        placeholder="请选择类别"
        @change="selectChangeAction"
      >
        <el-option-group
          v-for="group in judgeTypeOptionsGroup"
          :key="group.label"
          :label="group.label"
        >
          <el-option
            v-for="item in group.options"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-option-group>
      </el-select>
    </div>
    <vxe-table
      show-overflow
      ref="configTableRef"
      stripe
      align="center"
      :height="getHeight"
      :row-config="{ isHover: true, height: 46 }"
      :data="configList"
      :sort-config="{ trigger: 'cell' }"
    >
      <vxe-column type="seq" title="序号"></vxe-column>
      <vxe-column title="类型">
        <template #default="{ row }">
          {{ getTypeDesc(row.target) }}
        </template>
      </vxe-column>
      <vxe-column field="desc" title="描述"></vxe-column>
      <vxe-column title="操作" width="250">
        <template #default="{ row }">
          <el-button
            type="primary"
            :loading="row.loading"
            @click="modifyConfig(row)"
            style="margin-right: 10px"
            size="small"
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
            <el-button slot="reference" type="danger" size="small">删除</el-button>
          </el-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script>
import WatchRule from 'api/sat-basic/WatchRuleModel'
import { judgeTypeOptionsGroup } from '../data/basicData'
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
      judgeTypeOptionsGroup,
      /* 判读配置列表 */
      configList: [],
      judgeTypeMaps: {},
    }
  },
  computed: {
    getHeight() {
      return document.body.offsetHeight - 408 - this.flexHeight
    },
    ...mapState({
      satellite: (state) => state.commonState.satellite,
    }),
    /* 获取判读类型描述 */
    getTypeDesc() {
      return (target) => {
        return this.judgeTypeMaps[target]
      }
    },
  },
  watch: {
    satellite: {
      handler: function (newSat) {
        this.queryRuleList(this.typeValue, newSat.id)
      },
      deep: true,
    },
  },
  created() {
    this.judgeTypeOptionsGroup.forEach((e) => {
      e.options.forEach((item) => {
        this.judgeTypeMaps[item.value] = item.label
      })
    })
    this.queryRuleList(this.typeValue, this.satellite?.id)
  },
  methods: {
    /**
     * 获取判读配置列表
     */
    async queryRuleList(type, satelliteId) {
      if (!satelliteId) return
      let promise = await WatchRule.queryRuleList({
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
      let errorInfo = cloneDeep(row.errorInfo)
      let promiseList = []
      try {
        Object.values(watchMap).forEach((item) => {
          errorInfo && (item.errorInfo = errorInfo)
          if (item.failHandleConfig) {
            item.failHandleConfig = JSON.parse(item.failHandleConfig)
          }
          if (item.successHandleConfig) {
            item.successHandleConfig = JSON.parse(item.successHandleConfig)
          }
          if (item.formula) {
            promiseList.push(
              WatchRule.analysisExp({
                exp: item.formula,
                satelliteId: item.satelliteId,
              })
            )
          }
        })
        const res = await Promise.all(promiseList)
        let isAllValid = res.every((e, index) => {
          Object.values(watchMap)[index]['formulaInfo'] = e.data?.info
          return e.data.status
        })
        /* 只有所有的公式转JSON成功之后，才进行后续操作 */
        if (!isAllValid) {
          this.$toastUtil.showErrorMessage('存在转换失败的公式，请重试！')
          return
        }
        /* 如果是故障判读，请求故障信息 */
        if (row.target === 20) {
          let errorId = row.errorInfo?.id
          let promise = await WatchRule.getErrorConfig(errorId)
          if (!promise.data.status) return false
          Object.values(watchMap)[0].successHandleConfig[2].children[0].config =
            promise.data.info
        }
        config.flowData = watchMap
        this.$EventBus.$emit('handleJudge', config)
      } catch (error) {
        this.$message.error(error)
      } finally {
        this.$set(row, 'loading', false)
      }
    },
    /**
     * 注销用户
     */
    async deleteConfig(row) {
      let removeIds = Object.values(row.watchMap).map((e) => e.id)
      let promise = await WatchRule.removeRuleByIds(removeIds)
      if (promise.data.status) {
        this.$message.success('删除成功')
        this.queryRuleList(this.typeValue, this.satellite?.id)
      }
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
