/**
 * 枚举类
 */
export class Enum {
  /**
   * 添加枚举字段
   * @param field 枚举字段
   * @param label 枚举描述
   * @param value 枚举值
   */
  add (field, label, value) {
    this[field] = {
      label,
      value
    }
    return this
  }

  /**
   * 根据枚举value获取其label
   * @param value 枚举值
   */
  getLabelByValue (value) {
    if (value == null) {
      throw new Error('传入的枚举值为空')
    }
    for (let i in this) {
      let e = this[i]
      if (e && e.value === value) {
        return e.label
      }
    }
    throw new Error(`不存在对应枚举值(${value})`)
  }

  /**
   * 根据枚举value获取其field
   * @param value 枚举值
   */
  getFieldByValue (value) {
    if (value == null) {
      throw new Error('传入的枚举值为空')
    }
    for (let i in this) {
      let e = this[i]
      if (e && e.value === value) {
        return i
      }
    }
    throw new Error(`不存在对应枚举值(${value})`)
  }

  /**
   * 根据枚举label获取其value
   * @param label 标签
   */
  getValueByLabel (label) {
    if (label == null) {
      throw new Error('传入的枚举标签为空')
    }
    for (let i in this) {
      let e = this[i]
      if (e && e.label === label) {
        return e.value
      }
    }
    throw new Error(`不存在对应枚举标签(${label})`)
  }
}
