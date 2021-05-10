<template>
  <div>
    <div class="block">
      <Timeline>
        <TimelineItem v-for="(item,index) in activities" :key="index"
                      :color="item.sendStatus !== 51?'blue':item.sendStatus !== 0?'blue':'grey'">
          <Icon
            :type="item.sendStatus !== 51 ?'md-radio-button-off':item.sendStatus !==0?'md-radio-button-off':'ios-close-circle-outline'"
            slot="dot"/>
          <div v-if="item.sendStatus === 41">
            <p class="title">{{ item.updateTime }}</p>
            <p>{{ item.description }}</p>
          </div>
          <!--  删除元素-->
          <div v-else-if="item.sendStatus === 0" class="deleteParentDom">
            <p @click="deleteInsCom(item)" class="deleteDom">删除</p>
            <p>{{ item.description }}</p>
          </div>
          <div v-else-if="item.sendStatus === 32">
            <p class="">{{ item.description }}</p>
            <div class="prejudgment">
              <div class="prejudgement-title">指令前判：</div>
              <div class="prejudgement-content"><span>{{ item.description }}</span>
                <Icon type="ios-loading" style="margin-left:5px;animation:rotating 1.2s linear infinite " color="blue"/>
                <br/>
              </div>
            </div>
            <p class="prejudgment">
              指令发送:
              <span>{{ item.description }}</span>
              <Icon type="md-checkmark" style="margin-left:5px "/>
            </p>
            <p class="prejudgment">
              指令后判:
              <span>{{ item.description }}</span>
              <Icon type="md-checkmark" style="margin-left:5px "/>
            </p>
          </div>
          <div v-else>
            <p>{{ item.description }}</p>
          </div>
        </TimelineItem>
      </Timeline>
    </div>
  </div>
</template>
<script>
import SendCommand from 'api/sendCommand'

export default {
  props: {
    isShow: {
      type: Boolean
    }
  },
  data () {
    return {
      activities: null // 指令队列
    }
  },
  methods: {
    // 获取指令发送队列
    async getInsList () {
      let res = await SendCommand.getInsList(1)
      this.activities = res.data.info.queueData
    },
    // 删除指令
    async deleteInsCom (item) {
      let id = item.id
      let res = await SendCommand.removeIns(1, id)
      if (res.status) {
        this.$message({
          message: '删除成功',
          type: 'success'
        })
        this.getInsList()
      } else {
        this.$message.error('删除失败')
      }
    }
  },
  created () {
    this.getInsList()
  }
}
</script>

<style lang="less" scoped>
.title {
  color: rgba(85, 85, 85, 0.647058823529412);
}

.deleteParentDom {
  position: relative;
}

.deleteDom {
  position: absolute;
  left: -1.5vw;
  border-radius: 50%;
  opacity: 0;
  z-index: 1000;
  cursor: pointer;
}

.prejudgment {
  color: rgba(85, 85, 85, 0.647058823529412);
  font-size: 12px;
  width: 70%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.prejudgment {
  display: flex;
}

@keyframes rotating {
  to {
    transform: rotate(0)
  }
  from {
    transform: rotate(360deg)
  }
}

</style>
