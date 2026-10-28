/* MIT: Copyright (c) 2018 - 2021 Asvel. Adapted sharing codec; see ../NOTICE.txt. */
const charset = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const charCodeToValue = [];
for (let i = 0; i < charset.length; i++) {
    charCodeToValue[charset[i].charCodeAt(0)] = BigInt(i);
}
export function encode(n) {
    let ret = '';
    do {
        ret = charset[n % 62n] + ret;
        n = n / 62n;
    } while (n > 0);
    return ret;
}
export function decode(s) {
    let ret = 0n;
    for (const char of s) {
        ret = ret * 62n + charCodeToValue[char.charCodeAt(0)];
    }
    return ret;
}
