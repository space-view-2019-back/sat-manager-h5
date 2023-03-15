export default {
  data() {
    return {}
  },
  methods: {},
  computed: {
    // 获取指令类别
    getInsType() {
      return (type) => {
        switch (type) {
          case 1:
            return '直接指令'
          case 2:
            return '间接指令'
          case 3:
            return '程控指令块'
          case 4:
            return '程控数据块'
        }
      }
    },
    // 获取指令状态
    getInsStatus() {
      return (status) => {
        switch (status) {
          case 1:
            return '校检中'
          case 2:
            return '校检失败'
          case 3:
            return '审核中'
          case 4:
            return '审核失败'
          case 5:
            return '审核通过'
        }
      }
    },
    // 获取tag类型
    getTagType() {
      return (status) => {
        switch (status) {
          case 1:
            return 'warning'
          case 2:
            return 'danger'
          case 3:
            return 'warning'
          case 4:
            return 'danger'
          case 5:
            return 'success'
        }
      }
    },
  },
}
