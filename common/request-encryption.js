// 请求加解密文件

import {
	reuqestBodyData,
} from "./request-util.js";

import {
	publicKey,
	privateKey
} from "@/config/index.js";
import {
	clone
} from "./util.js";
// const CryptoJS = require('../../lib/crypto-js.js');
import CryptoJS from 'crypto-js';
import {
	privateDecrypt
} from "crypto";

// DES加密
export const encryptDes = (message, key) => {
	const keyHex = CryptoJS.enc.Utf8.parse(key);
	const encrypted = CryptoJS.DES.encrypt(message, keyHex, {
		mode: CryptoJS.mode.ECB,
		padding: CryptoJS.pad.Pkcs7
	});
	return encrypted.toString();
}

// DES解密
export const decryptDes = (ciphertext, key) => {
	const keyHex = CryptoJS.enc.Utf8.parse(key);
	const decrypted = CryptoJS.DES.decrypt({
		ciphertext: CryptoJS.enc.Base64.parse(ciphertext)
	}, keyHex, {
		mode: CryptoJS.mode.ECB,
		padding: CryptoJS.pad.Pkcs7
	});
	return decrypted.toString(CryptoJS.enc.Utf8);
}

// SHA256加密
export const encryptSha256 = (ciphertext) => {
	const encrypted = CryptoJS.SHA256(ciphertext);
	return encrypted.toString().toUpperCase();
}

// 加解密
export const dealParams = (data, url) => {
	let nonce = Date.parse(new Date())
	let singObj = reuqestBodyData(nonce, JSON.stringify(data));
	let encryptData = Object.keys(singObj).sort().map(item => {
		return item + '=' + singObj[item]
	}).filter(item => item).join('&') + '&key=' + publicKey;
	let signStr = encryptSha256(encryptData)
	singObj.reqData = encryptDes(JSON.stringify(data), privateKey);
	singObj.sign = signStr
	return singObj;
}

export const dealResult = (result, url) => {
	return decryptDes(result.respData, privateKey);
}