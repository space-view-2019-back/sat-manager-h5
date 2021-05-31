export default {
  /**
   * 数组内容排序（包括汉字也能排序）
   */
  sort (arr) {
    arr.sort(function (item1, item2) {
      return item1.localeCompare(item2, 'zh-CN')
    })
    return arr
  },
  /**
   * 数据去重
   */
  deduplicate (arr) {
    return Array.from(new Set(arr))
  },
  /**
   * 数组去重并排序
   */
  deduplicateAndSort (arr) {
    return this.sort(this.deduplicate(arr))
  },
  /**
   * 判断数组是否包含另一个数组
   */
  isContain (bigArr, smallArr) {
    return smallArr.every(item => {
      return bigArr.includes(item)
    })
  },
  /**
   * 判断数组是否不为空
   */
  isNotEmpty (arr) {
    return (arr instanceof Array) && arr && arr.length
  },
  /**
   * 判断数组是否为空
   */
  isEmpty (arr) {
    return !this.isNotEmpty(arr)
  },
  /**
   * array分成长度为subGroupLength的小数组并返回新数组
   * @param array 数组
   * @param subGroupLength 分组长度
   */
  splitToFixedLength (array, subGroupLength) {
    let index = 0
    let newArray = []
    while (index < array.length) {
      newArray.push(array.slice(index, index += subGroupLength))
    }
    return newArray
  }
}
