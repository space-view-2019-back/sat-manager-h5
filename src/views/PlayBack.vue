<template>
  <div>
    <el-input type="textarea" :rows="38"
              show-word-limit placeholder="请输入遥测帧内容"
              v-model="textareaContent">
    </el-input>
    <div>
      <span>回放速度(ms/帧)</span>
      <el-slider v-model="playBackSpeed" :max="3000" :step="100" show-stops/>
      <el-button class="play-back__submit-button"
                 type="primary" round @click="playBack">开始回放
      </el-button>
    </div>
  </div>
</template>

<script>
  export default {
    data () {
      return {
        textareaContent: '',
        playBackSpeed: 0
      }
    },
    methods: {
      playBack () {
        this.$axios
          .post(`${this.$var.baseUrl.satManager}/frame/playbackFrame`, {
            frameData: this.textareaContent,
            interval: this.playBackSpeed
          })
          .then(response => {
            this.$fun.showNotification('遥测帧回放提示', '遥测帧将于5秒后开始回放', 'success')
          })
          .catch(error => {
            console.log(error)
          })
      }
    }
  }
</script>

<style>
  .play-back__submit-button {
    float: right;
  }
</style>
