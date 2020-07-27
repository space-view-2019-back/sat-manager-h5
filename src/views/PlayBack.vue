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
  import FrameModel from '../api/FrameModel'

  export default {
    data () {
      return {
        textareaContent: '',
        playBackSpeed: 0
      }
    },
    methods: {
      async playBack () {
        await FrameModel.playbackFrame(this.textareaContent, this.playBackSpeed)
        this.$prompt.showNotification('遥测帧回放提示', '遥测帧开始回放', 'success')
      }
    }
  }
</script>

<style>
  .play-back__submit-button {
    float: right;
  }
</style>
