import cryptoJs from 'crypto-js'

export default {
  /**
   * des加密（ECB模式）
   */
  encryptDes (message, key) {
    const keyHex = cryptoJs.enc.Utf8.parse(key)
    const option = {
      mode: cryptoJs.mode.ECB,
      padding: cryptoJs.pad.Pkcs7
    }
    const encrypted = cryptoJs.DES.encrypt(message, keyHex, option)
    return encrypted.ciphertext.toString()
  },
  /**
   * des解密（ECB模式）
   */
  decryptDes (message, key) {
    const keyHex = cryptoJs.enc.Utf8.parse(key)
    const decrypted = cryptoJs.DES.decrypt(
      {
        ciphertext: cryptoJs.enc.Hex.parse(message)
      },
      keyHex,
      {
        mode: cryptoJs.mode.ECB,
        padding: cryptoJs.pad.Pkcs7
      }
    )
    return decrypted.toString(cryptoJs.enc.Utf8)
  }
}
