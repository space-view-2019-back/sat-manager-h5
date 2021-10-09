<template>
  <div id="important-msg-card">
    <v-card ref="cardComponent" :card="cardOptions">
      <div class="table-container">
        <table style="width: 95%">
          <thead>
          <tr>
            <th>时间</th>
            <th>卫星</th>
            <th>关键信息</th>
          </tr>
          </thead>
          <tbody>
          <tr v-for="(item, key) in tableData" :key="key">
            <td>{{ item.time }}</td>
            <td>{{ item.satellite }}</td>
            <td>{{ item.msg }}</td>
          </tr>
          <tr v-if="tableData.length==0">
            <td>暂无相关信息</td>
          </tr>
          </tbody>
        </table>
      </div>
    </v-card>
  </div>
</template>

<script>
import Card from './common/Card'
import heightMinix from 'utils/heightMinix'

export default {
  mixins: [heightMinix],
  name: 'ImportantMsgCard',
  components: {
    'v-card': Card
  },
  data () {
    return {
      tableData: [],
      cardOptions: {
        title: '关键信息',
        desc: 'Recent Important Message',
        width: 300,
        height: 300,
        padding: 10
      }
    }
  },
  mounted () {
    this.getScreenSize()
    // 调用card子组件的方法绘制背景框svg
    this.$refs.cardComponent.generateSvg()
  },
  methods: {
    getScreenSize () {
      this.cardOptions.width = this.innerWidth * 0.25
      this.cardOptions.height = this.innerHeight * 0.2
    },
    getKeyLogMessage () {
    }
  }
}
</script>

<style scoped>
#important-msg-card {
  position: relative;
}

.table-container {
  overflow: scroll;
  font-size: 0.9rem;
  -webkit-overflow-scrolling: touch;
}

tbody tr:hover {
  background-color: #4894EB;
}

tbody tr > td {
  line-height: 30px;
  text-align: center;
}

tbody tr > td:last-child {
  text-align: left;
  padding-left: 12px;
}

/* 表头固定 */
thead tr > th {
  background-color: black;
  padding: 8px 13px;
  position: sticky;
  top: 0;
  z-index: 2;
}

</style>
