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
  }
}
