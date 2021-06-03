import pako from 'pako'

export default {
    unzip (b64Data) {
        let strData = atob(b64Data)
        // Convert binary string to character-number array
        let charData = strData.split('').map(function (x) {
            return x.charCodeAt(0)
        })
        // Turn number array into byte-array
        let binData = new Uint8Array(charData)
        // unzip
        let data = pako.inflate(binData)
        // Convert gunzipped byteArray back to ascii string:
        let res = ''
        let chunk = 16 * 1024
        let i = 0
        for (let len = data.length / chunk; i < len; i++) {
            res += String.fromCharCode.apply(null, data.slice(i * chunk, (i + 1) * chunk))
        }
        res += String.fromCharCode.apply(null, data.slice(i * chunk))
        return decodeURIComponent(escape(res))
    },
    zip (str) {
        let binaryString = pako.gzip(str, { to: 'string' })
        return btoa(binaryString)
    }
}
