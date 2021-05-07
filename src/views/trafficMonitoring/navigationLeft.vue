<template>
  <div class="leftList">
    <div class="header">
      <p class="show">
        <span class="title">任务计划</span>
        <span class="text">Recent Mission plan</span>
      </p>
      <template>
        <div class="border">
          <ul class="infinite-list"
              v-infinite-scroll="load"
              infinite-scroll-throttle-delay="500"
              infinite-scroll-disabled="busy"
              infinite-scroll-distance="10"
              style="overflow:auto">
            <li v-for="item in count"
                :key="item.id"
                class="infinite-list-item">
              <p>{{ item.time }}{{ item.datatime }}</p>

              <p>{{ item.condition }}</p>
            </li>
          </ul>
          <span class="border row1"></span>
          <span class="border row2"></span>
          <span class="border col1"></span>
          <span class="border col2"></span>
        </div>
      </template>

    </div>
    <div class="header">
      <p class="show">
        <span class="title">任务计划</span>
        <span class="text">Recent Mission plan</span>
      </p>
      <template>

        <div class="border">
          <ul class="infinite-list"
              v-infinite-scroll="load"
              infinite-scroll-throttle-delay="500"
              infinite-scroll-disabled="busy"
              infinite-scroll-distance="10"
              style="overflow:auto">
            <li v-for="item in count"
                :key="item.id"
                class="infinite-list-item">
              <p>{{ item.time }}{{ item.datatime }}</p>

              <p>{{ item.condition }}</p>
            </li>
          </ul>
          <span class="border row1"></span>
          <span class="border row2"></span>
          <span class="border col1"></span>
          <span class="border col2"></span>
        </div>

      </template>
    </div>
    <div class="header">
      <p class="show">
        <span class="title">任务计划</span>
        <span class="text">Recent Mission plan</span>
      </p>
      <template>

        <div class="border">
          <span class="border row1"></span>
          <span class="border row2"></span>
          <span class="border col1"></span>
          <span class="border col2"></span>
          <div class="dataList">
            <div class="text">
              <span class="title">接收计划进度</span>
              <el-progress :percentage="80"
                           :format="format"></el-progress>
            </div>
            <div class="text">
              <span class="title">推送计划进度</span>
              <el-progress :percentage="100"
                           :format="format"></el-progress>
            </div>
            <div class="text">
              <span class="title">
                累计接收数据
              </span>
              <span class="title2">188.8</span>
              GB
            </div>
          </div>
        </div>

      </template>
    </div>
  </div>
</template>
<script>
export default {
  name: 'navigationLeft',
  data () {
    return {
      count: [
        {
          time: '2021-1-14',
          datatime: '16:00:01',
          condition: '尚未过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:02',
          condition: '尚未过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:03',
          condition: '尚未过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:04',
          condition: '尚未过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        }
      ],
      count2: [
        {
          time: '2021-1-14',
          datatime: '16:00:01',
          condition: '尚未过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:02',
          condition: '尚未过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:03',
          condition: '尚未过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:04',
          condition: '尚未过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        },
        {
          time: '2021-1-14',
          datatime: '16:00:05',
          condition: '正在过境'
        }
      ],
      record: 99, // 总共数据多少
      disabled: false,
      list: [],
      list2: [],
      busy: false,
      busy2: false,
      itemPerload: 5,
      pageIndex: 1

    }
  },
  methods: {
    load () {
      this.busy = true
      // 请求 判断结果大于总页数不在执行
      // 否则就把数据push空数组中 结束后把busy置为false
    },
    load2 () {
      this.busy2 = true
    },
    format () {

    }
  }
}
</script>
<style lang="less" scoped>
.leftList {
  width: 30%;

  .header {
    width: 100%;
    font-size: 20px;
    color: #ffffffad;
    padding: 20px;
    font-weight: 400;

    .show {
      margin-bottom: 10px;

      .title {
        font-size: 20px;
        font-weight: 600;
        margin-right: 10px;
        color: white;
      }
    }

    .text {
      font-size: 14px;
      font-weight: 500;
    }

    .border {
      position: relative;

      .border {
        position: absolute;
        padding: 5px;
        border-style: solid;
        border-color: #167ce4e0;
      }

      .row1 {
        border-width: 5px 0 0 5px;
        top: -5px;
        left: -5px;
      }

      .row2 {
        border-width: 5px 5px 0 0;
        top: -5px;
        right: 35px;
      }

      .col1 {
        border-width: 0 0 5px 5px;
        bottom: -5px;
        left: -5px;
      }

      .col2 {
        border-width: 0 5px 5px 0;
        bottom: -5px;
        right: 35px;
      }

      .dataList {
        font-size: 14px;
        height: 120px;

        .text {
          font-size: 14px;
          height: 40px;
          line-height: 40px;
          margin-left: 20px;
          display: flex;
          align-items: center;

          .title {
            margin-right: 8px;
          }

          span {
            font-size: 14px;
          }

          .title2 {
            font-size: 20px;
            font-weight: 600;
            margin-right: 4px;
            color: #ffffff;
          }
        }
      }
    }

    .infinite-list {
      height: 180px;
      border: 1px solid #244c75c9;
      font-size: 14px;
      width: 400px;
      padding: 10px;

      .infinite-list-item {
        display: flex;
        justify-content: space-around;
        align-items: center;
        width: 100%;
        margin: 3px 0;

        &:hover {
          background: rgb(98, 158, 223);
        }
      }
    }
  }
}

/deep/ .el-progress {
  flex: 1;
}

/deep/ .el-progress__text {
  color: white;
}
</style>
