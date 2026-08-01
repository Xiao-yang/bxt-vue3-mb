import {
	request
} from "@/common/request";

export const handleRequestCodeToUsrId = (data) => {
	const URL = '/api/other/codeToUsrId.html';
	return request(URL, data)
}

export const cashierPreOrder = (data) => {
	const URL = '/api/trade/cashierPreOrder.html';
	return request(URL, data)
}

export const getPayMethodList = (data) => { 
	const URL = '/api/trade/getPayMethodList.html';
	return request(URL, data)
}

export const queryOrderInfo = (data) => { 
	const URL = '/api/trade/queryCashierPreOrderInfo.html';
	return request(URL, data)
}

export const cashieContinueOrder = (data) => { 
	const URL = '/api/trade/cashieContinueOrder.html';
	return request(URL, data)
}