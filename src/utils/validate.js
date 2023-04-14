/**
 * 用户名校验，4-16位字母, 数字, 下划线或减号
 */
export const checkUsername = (_, value, callback) => {
  if (!value) {
    return callback(new Error('用户名不能为空'));
  }
  const pattern =  /^[a-zA-Z0-9_-]{4,16}$/
  if (pattern.test(value)) {
    callback();
  } else {
    callback(new Error('4到16位 (字母, 数字, 下划线, 减号)'));
  }
}

/**
 * 昵称校验，全部为中文
 */
 export const checkNickname = (_, value, callback) => {
  if (!value) {
    return callback(new Error('昵称不能为空'));
  }
  const pattern =  /^[\u4e00-\u9fa5]+$/
  if (pattern.test(value)) {
    callback();
  } else {
    callback(new Error('昵称必须全部为中文'));
  }
}
/**
 * 昵称校验，全部为中文
 */
export const validatePassword = (_, value, callback) => {
  if (value === '') {
    return callback(new Error('请输入密码'))
  }
  const pattern =  /^(?![\d]+$)(?![a-zA-Z]+$)(?![^\da-zA-Z]+$).{6,}$/
  if (pattern.test(value)) {
    callback()
  } else {
    callback(new Error('必须为数字、字母、特殊字符任意两种组合，且至少6位'))
  }
}
/**
 * 手机号校验
 */
export const validateMobile = (_, value, callback) => {
  if (!value) {
    return callback(new Error('手机号不能为空'));
  }
  const pattern = /^[1][3,4,5,6,7,8,9][0-9]{9}$/
  if (pattern.test(value)) {
    callback();
  } else {
    callback(new Error('请输入正确的手机号'));
  }
}

/**
 * 电话号码验证，纯数字，可为空，最多10位
 */
export const validateTelephone = (_, value, callback) => {
  if (!value) {
    return callback()
  }
  const pattern =  /^[0-9]{0,10}$/
  if (pattern.test(value)) {
    callback()
  } else {
    callback(new Error('座机号只能为数字，不超过10位'))
  }
}
/**
 * 邮箱校验
 */
export const validateEmail = (_, value, callback) => {
  if (!value) {
    return callback(new Error('邮箱不能为空'));
  }
  const pattern =  /^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/
  if (pattern.test(value)) {
    callback();
  } else {
    callback(new Error('请输入正确的邮箱'));
  }
}
/**
 * IP校验
 */
export const validateIp = (_, value, callback) => {
  if (!value) {
    return callback(new Error('IP不能为空'));
  }
  const pattern = /^(1\d{2}|2[0-4]\d|25[0-5]|[1-9]\d|[1-9])\.(1\d{2}|2[0-4]\d|25[0-5]|[1-9]\d|\d)\.(1\d{2}|2[0-4]\d|25[0-5]|[1-9]\d|\d)\.(1\d{2}|2[0-4]\d|25[0-5]|[1-9]\d|\d)$/
  if (pattern.test(value)) {
    callback();
  } else {
    callback(new Error('请输入正确的IP地址'));
  }
}