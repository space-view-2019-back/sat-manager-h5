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
 * 手机号校验
 */
export const validateMobile = (_, value, callback) => {
  if (!value) {
    return callback(new Error('手机号不能为空'));
  }
  const pattern =  /^[1][3,4,5,7,8][0-9]{9}$/
  if (pattern.test(value)) {
    callback();
  } else {
    callback(new Error('请输入正确的手机号'));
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