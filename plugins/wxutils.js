import config from '@/plugins/config.js';

// 公众号auth授权页面
export function wxAuth2(path) {
	const wxAppId = uni.getStorageSync('wxAppId');
    const redirect = encodeURIComponent(path ? location.origin + path : location.href);
    // const redirect = 'http://test.zidakelln.com';
    const responseType = "code";
    const state = "STATE#wechat_redirect";
    const scope = "snsapi_userinfo";
	const appid = wxAppId || config.weixin.appId;
    const search =
        `appid=${appid}&redirect_uri=${redirect}&response_type=${responseType}&scope=${scope}&state=${state}`;
    location.replace(`https://open.weixin.qq.com/connect/oauth2/authorize?${search}`);
    // location.href = `https://open.weixin.qq.com/connect/oauth2/authorize?${search}`;
}

// 获取url中的code
export function getAuthCode() {
    const params = location.search.substr(1).split("&").reduce((totalValue, currentValue) => {
        const arr = currentValue.split("=");
        totalValue[arr[0]] = arr[1];
        return totalValue;
    }, {});
    const codeParams = {};
    codeParams.code = params.code;
    codeParams.state = params.state;
    delete params.code;
    delete params.state;
    return {
        ...codeParams,
        query: params
    };
}

export function isWeiXinBrower() {
	var ua = window.navigator.userAgent.toLowerCase();
	if (ua.match(/MicroMessenger/i) == 'micromessenger') {
		return true;
	} else {
		return false;
	}
}
