export default {
  /**
   * 数组内容排序（包括汉字也能排序）
   */
  sort(arr) {
    arr.sort(function (item1, item2) {
      return item1.localeCompare(item2, 'zh-CN')
    })
    return arr
  },
  /**
   * 数据去重
   */
  deduplicate(arr) {
    return Array.from(new Set(arr))
  },
  /**
   * 数组对象去重
   */
  duplicateRemoval(arr) {
    let obj = {}
    const resolve = arr.reduce(function (item, next) {
      obj[next.id] ? '' : (obj[next.id] = true && item.push(next))
      return item
    }, [])
    return resolve
  },
  /**
   * 数组去重并排序
   */
  deduplicateAndSort(arr) {
    return this.sort(this.deduplicate(arr))
  },
  /**
   * 判断数组是否包含另一个数组
   */
  isContain(bigArr, smallArr) {
    return smallArr.every((item) => {
      return bigArr.includes(item)
    })
  },
  /**
   * 判断数组是否不为空
   */
  isNotEmpty(arr) {
    return arr instanceof Array && arr && arr.length
  },
  /**
   * 判断数组是否为空
   */
  isEmpty(arr) {
    return !this.isNotEmpty(arr)
  },
  /**
   * array分成长度为subGroupLength的小数组并返回新数组
   * @param array 数组
   * @param subGroupLength 分组长度
   */
  splitToFixedLength(array, subGroupLength) {
    let index = 0
    let newArray = []
    while (index < array.length) {
      newArray.push(array.slice(index, (index += subGroupLength)))
    }
    return newArray
  },
  /**
   * firstArray, secondArray 进行比对，分别返回 1->2 变化后数组减少的元素组成的数组、增加的元素组成的数组
   * @param firstArray 数组
   * @param secondArray  数组
   * @param Option 判断元素是否一致所用的对比项
   */
  getArrayDiffByOption(firstArray, secondArray, Option) {
    let deletedItems = []
    let addedItems = []
    deletedItems = Object.values(
      firstArray.concat(secondArray).reduce((acc, cur) => {
        if (acc[cur[Option]] && acc[cur[Option]][Option] === cur[Option]) {
          delete acc[cur[Option]]
        } else if (secondArray.indexOf(cur) > -1) {
          addedItems.push(cur)
        } else {
          acc[cur[Option]] = cur
        }
        return acc
      }, {})
    )
    return {
      deletedItems: deletedItems,
      addedItems: addedItems,
    }
  },
  /**
   * 获取两个数组的补集 [1, 2, 3]和[1, 3, 5] -> [2, 5]
   * 可用于两个数组元素值是否相等的判断相等返回[]
   */
  getArrayByComplement(arr1, arr2) {
    return [
      ...arr1.filter((item) => !new Set(arr2).has(item)),
      ...arr2.filter((item) => !new Set(arr1).has(item)),
    ]
  },
  /**
   * 删除树结构数据中，children为空数组的children字段
   * @param { Array } treeList  数组
   */
  filterEmptyChildren(treeList) {
    if (this.isEmpty(treeList)) {
      return treeList
    }
    for (let i = 0; i < treeList.length; i++) {
      if (this.isEmpty(treeList[i].children)) {
        delete treeList[i].children
      } else if (this.isNotEmpty(treeList[i].children)) {
        this.filterEmptyChildren(treeList[i].children)
      }
    }
    return treeList
  },
  /**
   * 获取数据差集
   * 返回arr1中在arr2中不存在的元素
   * 如arr1:[1, 2, 3], arr2:[2, 3], 返回结果[1]
   */
  arrayDiff(arr1, arr2) {
    if (!Array.isArray(arr1) || !Array.isArray(arr2)) return
    let set1 = new Set(arr1)
    let set2 = new Set(arr2)
    let subset = []
    for (let item of set1) {
      if (!set2.has(item)) {
        subset.push(item)
      }
    }
    return subset
  },
}
