import store from '@/store';
import config from '@/plugins/config.js';
import md5 from 'js-md5';

// 不用登录就可以调用的接口
let whiteNames = ['/passport/login/wx', '/passport/login/pwd', '/passport/login/mini', '/passport/verify', '/parent/exempt/chat/play/stream'];
let http = {
	async request(method, url, data, showLoading = true) {
		let studentInfo = uni.getStorageSync('studentInfo') || {};
		let corpId = uni.getStorageSync('corpId') || 0;
		let timestamp = Date.parse(new Date()).toString();
		let header = {
			'content-type': 'application/json', //自定义请求头信息
			'X-Requested-With': 'xmlhttprequest',
			'User-Platform': 'parent',
			'User-Corp-Id': store.getters.studentInfo.corp_id || studentInfo.corp_id || corpId || 0,
			'User-Token': store.getters.userInfo.token || 0,
			'User-Timestamp': timestamp,
			'User-Sign': md5(config.appId + md5(config.appSecret) + timestamp),
			'User-App-Id': config.appId
		};
		let load = '';
		if (showLoading) {
			load = uni.showLoading({
				mask: true,
				icon: 'none',
				title: '数据加载中...'
			});
		}
		// 有传学生id则用传过来的id，没有则拿本地的id;
		if (!data.student_id && store.getters.studentInfo.student_id) {
			data.student_id = store.getters.studentInfo.student_id;
		} else {
			if (data.student_id != '') {
				data.student_id = studentInfo.student_id;
			}
		}

		const wxAppId = uni.getStorageSync('wxAppId');
		// #ifdef MP-WEIXIN
		store.state.appid = wxAppId || uni.getAccountInfoSync().miniProgram.appId;
		// #endif
		// #ifdef H5
		store.state.appid = wxAppId || config.weixin.appId;
		// #endif

		const res = await uni.request({
			url: config.apiUrl + url, //仅为示例，并非真实接口地址。
			method: method,
			data: data ? {
				...data,
				version: config.version,
				appid: store.state.appid
			} : {
				version: config.version,
				appid: store.state.appid
			},
			header: header
		});

		load && uni.hideLoading();

		if (res.statusCode !== 200) {
			uni.showToast({
				title: res.errMsg,
				icon: 'none',
				duration: 2000
			});
			return;
		}

		// 没有单位信息
		if (res.data.code === 80005) {
			store.dispatch('toStudentPage');
		}

		const resErrorCode = [10002, 10003, 10073, 10074, 80001, 80005, 80006, 80007].includes(res.data.code);
		if (resErrorCode) {
			store.dispatch('toLoginPage');
		}
		return Promise.resolve(res);
	},

	async upload(file, data, url) {
		store.dispatch('checkLogin');

		let timestamp = Date.parse(new Date()).toString();
		let header = {
			'User-Platform': 'parent',
			'User-Corp-Id': store.state.studentInfo.corp_id || 0,
			'User-Token': store.state.userInfo.token || 0,
			'User-Timestamp': timestamp,
			'User-Sign': md5(config.appId + md5(config.appSecret) + timestamp),
			'User-App-Id': config.appId
		};
		const res = await uni.uploadFile({
			url: config.apiUrl + (url || '/upload/file'),
			name: 'file',
			header: {
				...header
			},
			filePath: file,
			formData: data
		});
		return Promise.resolve(res);
	},

	async post(url, data = {}, showLoading = true) {
		return this.request('POST', url, data, showLoading);
	},
	// user_type==2
	postUserType(url, data = {}) {
		data.user_type = 2
		return this.request('POST', url, data);
	},
	postByToken: (url, data) => {
		return http.post(url, data)
	},
	get(url, data = {}) {
		return this.request('GET', url, data);
	}
}

export default http;