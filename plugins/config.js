export default {
	version: '1.0.0',
	// #ifdef H5
	apiUrl: '/api', //接口地址
	// #endif
	// #ifdef APP-PLUS
	apiUrl: 'https://api.zlc100.com/api', //接口地址
	// #endif
	appSecret: 'TYJcN9L5uSxbk5NydAuYffPMSwBgOgnZ', //密钥
	appId: 'knxb04g2IxTLtbSs',
	ossUrl: 'https://zlc100.oss-cn-shenzhen.aliyuncs.com/',
	zlc100: {
		ossRegion: 'oss-cn-shenzhen',
		ossBucket: 'zlc100',
		domain: 'https://static01.zlc100.com/'
	},
	weixin: {
		appId: 'wx09b38a5c5bf32f38'
	},
	hostname: 'mqtt.zlc100.com',
	wxOptions: {
		connectTimeout: 40000,
		username: 'zlcmqtt',
		password: 'zlc1002019',
	},
}