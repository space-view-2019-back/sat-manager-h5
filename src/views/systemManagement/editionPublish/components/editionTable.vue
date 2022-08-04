<template>
  <div class="editionTable">
    <!-- 版本cart -->
    <template v-if="!tableLoading">
      <div
        class="cart"
        v-for="(item, index) in editionList"
        :key="item.id"
        :class="{ beOverdue: index !== 0 || item.releaseUserId }">
        <template v-if="auth('manage', $route) || item.releaseUserId">
          <div class="title">
            <span style="margin-right: 20px">
              {{ item.title }}{{ item.releaseTime ? `(${item.releaseTime})` : '' }}
            </span>
            <el-tag
              type="success"
              v-if="item.releaseUserId && auth('manage', $route)"
              size="small">
              已发布
            </el-tag>
            <el-tag
              type="info"
              size="small"
              v-else-if="auth('manage', $route)">
              {{ index > 0 ? '已过期' : '未发布' }}
            </el-tag>
          </div>

          <div class="content" v-html="item.content"></div>
          <div class="tool"
               v-if="auth('manage', $route) && index === 0 && !item.releaseUserId">
            <el-button size="small" type="primary" @click="release(item)">
              发布
            </el-button>

            <el-button size="small" @click="editEdition(item)">编辑</el-button>

            <el-button size="small" @click="removeEdition(item)">
              删除
            </el-button>
          </div>
        </template>
      </div>
    </template>

    <!-- loading -->
    <template v-else>
      <div class="table-loading">
        <i class="el-icon-loading" style="font-size: 30px"></i>
      </div>
    </template>

  </div>
</template>

<script>
import authMixin from '@/mixins/authMixin'
import ReleaseLogModel from 'api/sat-basic/ReleaseLogModel'

export default {
  mixins: [authMixin],
  data () {
    return {
      editionList: [],
      total: 0,
      tableLoading: false,
      query: {
        current: 1,
        size: 1000,
        content: '',
        title: ''
      }
    }
  },
  methods: {
    resetQuery () {
      this.query = {
        current: 1,
        size: 1000,
        content: '',
        title: ''
      }
    },
    // 编辑版本日志
    editEdition (item) {
      this.$EventBus.$emit('editEdition', item)
    },
    // 发布
    async release (item) {
      this.$confirm('是否确认发布？')
        .then(async () => {
          const res = await ReleaseLogModel.releaseLogPush(item)
          if (res.data.status) {
            this.getEditionList()
            return this.$toastUtil.showSuccessMessage('发布成功!')
          }
        })
        .catch(() => {
        })
    },
    // 删除
    removeEdition ({ id }) {
      this.$confirm('是否确认删除？')
        .then(async () => {
          const res = await ReleaseLogModel.removeEdition({ id })
          if (res.data.status) {
            this.getEditionList()
            return this.$toastUtil.showSuccessMessage('删除成功!')
          }
        })
        .catch(() => {
        })
    },
    // 翻页
    handleCurrentChange (val) {
      this.query.current = val
    },
    // 获取列表
    async getEditionList () {
      this.tableLoading = true
      const res = await ReleaseLogModel.listPage(this.query)
      if (!res.data.status) {
        return
      }
      const {
        total,
        records
      } = res.data.info
      this.editionList = records
      this.total = total
      // 取消查询loading
      this.tableLoading = false
      this.$EventBus.$emit('editionQueryLoading')
    }
  },
  watch: {
    query: {
      handler () {
        this.getEditionList()
      },
      deep: true
    }
  },
  mounted () {
    this.getEditionList()
    this.$EventBus.$on('onEditionQuery', (query) => {
      this.query = { ...this.query, ...query }
    })
    this.$EventBus.$on('getEditionList', () => {
      this.resetQuery()
      this.getEditionList()
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('onEditionQuery')
    this.$EventBus.$off('getEditionList')
  },
  filters: {
    updateOrRelease ({
                       releaseTime,
                       updateTime,
                       insertTime
                     }) {
      if (releaseTime) {
        return `发布时间：${releaseTime}`
      }
      return ''
    }
  }
}
</script>

<style lang="scss" scoped>
.editionTable {
  margin-top: 5px;
  padding: 10px 5% 130px;
  background-color: #fff;

  .table-loading {
    text-align: center;
    color: #5aabff;
    height: 300px;
    line-height: 300px;
  }

  .cart {
    position: relative;
    margin-bottom: 20px;
    padding: 10px 20px 60px;
    border: 1px solid #d0d7de;
    border-radius: 6px;

    .title {
      display: flex;
      align-items: center;
      padding-bottom: 10px;
      font-size: 24px;
      font-weight: 600;
      line-height: 40px;
      border-bottom: 1px solid #d0d7de;

      .el-tag {
        font-weight: normal;
      }
    }

    .date {
      padding: 10px 0;
      font-size: 24px;
      line-height: 25px;
      font-weight: 600;
      border-top: 1px solid #d0d7de;
      border-bottom: 1px solid #d0d7de;
    }

    .content {
      padding: 20px 0;
    }

    .tool {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 60px;
      line-height: 60px;
      border-top: 1px solid #d0d7de;

      button {
        margin-left: 10px;
      }

      .prohibit {
        cursor: not-allowed !important;
      }
    }
  }

  .beOverdue {
    padding-bottom: 10px;
  }

  .pagination {
    margin-top: 10px;
    text-align: center;
  }
}
</style>
