import { createStore } from 'vuex'; // Vuex 4 核心 API
import appPath from '@/plugins/app-path.js';
import utils from '@/plugins/utils';

// 保留原有的工具函数（setStorage/toPage 逻辑不变）
function setStorage(key, data) {
	if (data) {
		uni.setStorageSync(key, data);
	} else {
		uni.removeStorageSync(key);
	}
}

function toPage(callback) {
	let pages = getCurrentPages();
	if (pages.length == 0) {
		setTimeout(() => {
			toPage(callback);
		}, 100);
	} else {
		callback(pages.pop());
	}
}

// 2. 用 createStore 创建 Store 实例（替换 new Vuex.Store）
export default createStore({
	state: {
		nav: {},
		userInfo: null,
		studentInfo: null,
		studentList: [],
		toLoggingIn: false,
		live_room_id: 0,
		chat_room_id: 0,
		rotate: 0,
		playAudioSrc: null,
		student_id: null,
		key: 'userInfo',
		corp_id: '',
		appid: '' // 补充之前缺失的 appid 状态（之前在 HTTP 代码中用到 store.state.appid）
	},

	getters: {
		nav: state => state.nav,
		userInfo: state => state.userInfo || {
			photo: []
		},
		studentInfo: state => state.studentInfo || {
			student_photo: []
		},
		studentList: state => state.studentList || [],
	},

	mutations: {
		setCorpId: (state, data) => {
			state.corp_id = data
		},
		setStudentId: (state, data) => {
			state.student_id = data
		},
		setNav: (state, data) => {
			state.nav = data;
		},
		setUserInfo: (state, data) => {
			state.userInfo = data;
			setStorage('userInfo', data);
		},
		setStudentInfo: (state, data) => {
			state.studentInfo = data;
			setStorage('studentInfo', data);
		},
		setStudentList(state, data) {
			state.studentList = data;
			setStorage('studentList', data);
		},
		updateStudent(state, data) {
			this.commit('setStudentInfo', data);
			let studentList = this.getters.studentList.map(v => {
				if (v.student_id == data.student_id) {
					return data;
				}
				return v;
			});
			this.commit('setStudentList', studentList);
		},
		// 补充：设置 appid 的 mutation（之前 HTTP 代码中用到 store.state.appid，需支持修改）
		setAppId: (state, data) => {
			state.appid = data;
		}
	},

	actions: {
		// 原有 actions 逻辑完全不变，直接保留
		compareStudentId({ commit, state }, data) {
			if (Object.keys(data).length) {
				let student = state.studentList.find(v => v.student_id === +data.id);
				if (student) {
					commit('setStudentInfo', student);
					state.live_room_id = data.live;
					state.chat_room_id = data.chat;
					state.rotate = data.rotate;
					return Promise.resolve();
				} else {
					return Promise.reject();
				}
			} else {
				return Promise.resolve();
			}
		},

		loginOut({ commit }) {
			commit('setUserInfo', null);
			commit('setStudentInfo', null);
			commit('setStudentList', []);
			uni.clearStorageSync();
		},

		checkLogin({ commit, state, dispatch }) {
			const userInfo = uni.getStorageSync('userInfo');
			if (userInfo) {
				commit('setUserInfo', userInfo);
				const studentList = uni.getStorageSync('studentList');
				if (studentList && studentList.length > 0) {
					commit('setStudentList', studentList);
					let studentInfo = uni.getStorageSync('studentInfo');
					if (state.student_id) {
						studentInfo = studentList.find(v => v.student_id == state.student_id);
						commit('setStudentId', null);
					}
					if (studentInfo) {
						commit('setStudentInfo', studentInfo);
					}

					// // #ifdef MP-WEIXIN
					// var query = uni.getLaunchOptionsSync().query;
					// var paramValue = query.sweep_code;
					// // #endif
					// // #ifdef H5
					// var searchParams = new URLSearchParams(window.location.search);
					// var paramValue = searchParams.get('sweep_code');
					// // #endif

					// if (!paramValue) {
					// 	if (studentInfo) {
					// 		commit('setStudentInfo', studentInfo);
					// 	} else {
					// 		dispatch('toLoginPage');
					// 	}
					// } else {
					// 	let pathLsit = ['/pages/sweep-code/index', '/pages/sweep-code/phone'];
					// 	if (pathLsit.includes(window.location.pathname)) {
					// 		// #ifdef MP-WEIXIN
					// 		uni.reLaunch({ url: appPath.studentList + '?' + query });
					// 		// #endif
					// 		// #ifdef H5
					// 		uni.reLaunch({ url: appPath.studentList + '?' + searchParams.toString() });
					// 		// #endif
					// 	}
					// }
				} else {
					dispatch('toLoginPage');
				}
			} else {
				dispatch('toLoginPage');
			}
		},

		toLoginPage({ commit, dispatch }) {
			// var paramValue = '';
			// // #ifdef MP-WEIXIN
			// var query = uni.getLaunchOptionsSync().query;
			// var paramValue = query.sweep_code;
			// // #endif
			// // #ifdef H5
			// var searchParams = new URLSearchParams(window.location.search);
			// var paramValue = searchParams.get('sweep_code');
			// // #endif

			dispatch('loginOut');
			// if (paramValue) {
			// 	toPage((page) => {
			// 		if (!page || (appPath.login.indexOf(page.route) == -1 && appPath.liveVideo.indexOf(page.route) == -1)) {
			// 			// #ifdef MP-WEIXIN
			// 			uni.reLaunch({ url: appPath.sweepCode + '?' + query });
			// 			// #endif
			// 			// #ifdef H5
			// 			uni.reLaunch({ url: appPath.sweepCode + '?' + searchParams.toString() });
			// 			// #endif
			// 		}
			// 	});
			// } else {
			toPage((page) => {
				if (!page || (appPath.login.indexOf(page.route) == -1 && appPath.liveVideo.indexOf(page.route) == -1)) {
					uni.setStorageSync('redirect', page ? page.route : '');
					uni.reLaunch({ url: appPath.login });
				}
			});
			// }
		},

		toStudentPage({ commit, dispatch }) {
			// var paramValue = '';
			// // #ifdef MP-WEIXIN
			// var query = uni.getLaunchOptionsSync().query;
			// var paramValue = query.sweep_code;
			// // #endif
			// // #ifdef H5
			// var searchParams = new URLSearchParams(window.location.search);
			// var paramValue = searchParams.get('sweep_code');
			// // #endif

			commit('setStudentInfo', null);
			toPage((page) => {
				if (!page || appPath.studentList.indexOf(page.route) == -1) {
					// 统一逻辑：先判断环境，避免重复写 uni.reLaunch
					// let targetUrl = !paramValue ? appPath.studentList : `${appPath.sweepCode}?${paramValue ? (process.env.UNI_PLATFORM === 'mp-weixin' ? query : searchParams.toString()) : ''}`;
					uni.reLaunch({ url: appPath.studentList });
				}
			});
			if (paramValue) {
				dispatch('loginOut');
			}
		}
	}
});