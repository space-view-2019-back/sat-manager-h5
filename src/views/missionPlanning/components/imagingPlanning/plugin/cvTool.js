/*
 * @Descripttion:
 * @version: 1.0
 * @Author: zhangti
 * @Date: 2019-09-29 11:55:55
 * @LastEditors  : sueRimn
 * @LastEditTime : 2020-01-16 11:57:42
 */
/**
 *
 * Cvearth Tools封装
 * 常用工具集合
 * 算法
 *
 */
export default class CVTools {
  _guid () {
    return Number(
      Math.random()
        .toString()
        .substr(3, 3) + Date.now()
    ).toString(36)
  }

  // 遍历
  arrForEach (arr, func) {
    try {
      // arr对象循环
      for (let i = 0; i < arr.length; i++) {
        let bool = func(arr[i], i)
        if (bool) {
          return
        }
      }
    } catch (e) {
      console.log(e)
    }
  }
}
