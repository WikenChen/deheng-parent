<template>
	<view>
		<view class="login-page">
			<view>
				<view class="desc-title">
					<p class="small">Hello!</p>
					<p>欢迎登录~</p>
				</view>
			</view>
			<view class="login-form">
				<view class="form-item">
					<view class="label">手机号</view>
					<view class="form-item-input-wrap">
						<input type="number" v-model="formData.mobile" class="form-item-input" placeholder="请输入您的手机号" />
					</view>
				</view>
				<view class="form-item">
					<view class="label">密码</view>
					<view class="form-item-input-wrap">
						<input v-model="formData.password" :password="isPassword" class="form-item-input" placeholder="请输入您的密码" />
						<image v-if="isPassword" class="app-input__icon" src="/static/images/login/load_eye_open.png"
							@tap.stop="togglePassword(false)" />
						<image v-else class=" app-input__icon" src="/static/images/login/load_eye_close.png"
							@tap.stop="togglePassword(true)" />
					</view>
				</view>
				<view class=" form-item">
					<view class="label">验证码</view>
					<view class="form-item-input-wrap">
						<input type="number" v-model="formData.verify_code" class="form-item-input verify" placeholder="请输入验证码" />
						<view v-if="!verifyCodeUrl" class="app-input__icon verify-wrap"></view>
						<image v-if="verifyCodeUrl" class="app-input__icon verify-wrap"
							:src="verifyCodeUrl" @tap="getVerifyCode">
						</image>
					</view>
				</view>
				<view class="agreement">
					<checkbox-group @change="handleChange">
						<label>
							<checkbox value="1" activeBackgroundColor="#3395ff" iconColor="#fff" />阅读并同意
						</label>
					</checkbox-group>
					<text class="info" @click="handleAgreement('parent_privacy_agreement')">《隐私协议》</text>和
					<text class="info" @click="handleAgreement('parent_user_agreement')">《用户协议》</text>
				</view>
				<view class="login-btn-wrap">
					<button class="login-btn" @tap="valieFormData">登录</button>
				</view>
				<view class="remember-wrapper">
					<text @click="handleForget">忘记密码?</text>
				</view>
			</view>
		</view>
		<view class="copyright">由校讯安提供技术支持</view>
	</view>
</template>

<script>
import config from '@/plugins/config.js';
import * as loginApi from '@/plugins/api/login.js';
import * as wxUtils from '@/plugins/wxutils.js';
export default {
	data() {
		return {
			// 是否显示密码
			isPassword: true,

			// 是否记住密码
			remember: false,

			// 账号登录信息
			formData: {
				mobile: '',
				verify_code: '',
				password: '',
				platform: 'parent',
				code: ''
			},

			miniUserInfo: {},

			agreement: 0,

			// 小程序登录信息
			loginData: {
				code: '',
				platform: 'parent'
			},

			verifyCodeUrl: '',
			isWeiXinBrower: false
		};
	},

	watch: {
		'formData.mobile'(to) {
			let reg = /^1[0-9]{10}$/;
			if (reg.test(to)) {
				this.getVerifyCode();
			} else {
				this.verifyCodeUrl = '';
			}
		}
	},

	onLoad(options) {
		// // #ifdef APP-PLUS
		// plus.screen.lockOrientation('portrait-primary');//强制竖屏
		// // #endif
		// #ifdef H5
		// this.isWeiXinBrower = wxUtils.isWeiXinBrower();
		// if (this.isWeiXinBrower) {
		// 	const params = wxUtils.getAuthCode();
		// 	// // 先看路由有没有code，没有先到授权页面获取code， 有就根据code获取微信授权信息
		// 	if (params.code) {
		// 		this.loginData.code = params.code;
		// 		this.wxLogin(params);
		// 	} else {
		// 		wxUtils.wxAuth2();
		// 	}
		// }
		// #endif
		// 获取记住密码的信息
		const rememberData = uni.getStorageSync('rememberData');
		if (rememberData) {
			this.formData.mobile = rememberData.mobile;
			this.formData.password = rememberData.password;
			this.remember = rememberData.remember;
		}
	},

	methods: {
		// 公众号登录
		async wxLogin(params) {
			const {
				data
			} = await loginApi.wxLogin(this.loginData);
			const info = data.data;
			if (data.code == 40163 || data.code == 40029) {
				wxUtils.wxAuth2();
				return;
			}
			// 该微信未绑定账号，转为账号登录
			if (data.code == 10087) {
				this.formData.openid = data.data.openid || '';
				this.formData.unionid = data.data.unionid || '';
				uni.setStorageSync('wxInfo', {
					openid: data.data.openid,
					unionid: data.data.unionid,
					session_key: data.data.session_key
				});
			} else {
				this.handleJump(data.data);
			}
		},
		// 账号登录
		async login() {
			try {
				let wxInfo = uni.getStorageSync('wxInfo');

				if (wxInfo) {
					if (wxInfo.openid) this.formData.openid = wxInfo.openid;
					if (wxInfo.unionid) this.formData.unionid = wxInfo.unionid;
					if (wxInfo.session_key) this.formData.session_key = wxInfo.session_key;
					if (wxInfo.photo) this.formData.photo = wxInfo.photo;
				}

				const {
					data
				} = await loginApi.login(this.formData);
				if (data.code == 1) {
					this.handleJump(data.data);
				} else {
					uni.showToast({
						title: data.message,
						icon: 'none',
						duration: 2000
					});
					this.formData.verify_code = '';
					this.getVerifyCode();
				}
			} catch (e) {
				console.error(e);
			}
		},

		getVerifyCode() {
			if (!this.formData.mobile) {
				uni.showToast({
					title: '请填写账号！',
					duration: 3000,
					icon: 'none'
				});
				return;
			}
			this.verifyCodeUrl = `${config.apiUrl}/passport/verify?mobile=${this.formData.mobile}&t=${new Date().getTime()}`;
		},

		// 检验数据
		valieFormData() {
			if (!this.formData.mobile) {
				uni.showToast({
					title: '请输入账号！',
					icon: 'none'
				});
				return;
			}
			if (!this.formData.verify_code) {
				uni.showToast({
					title: '请输入验证码！',
					icon: 'none'
				});
				return;
			}
			if (!this.formData.password) {
				uni.showToast({
					title: '请输入密码！',
					icon: 'none'
				});
				return;
			}

			if (!this.agreement) {
				uni.showToast({
					title: '请先阅读并同意协议！',
					duration: 3000,
					icon: 'none'
				});
				return;
			}

			this.login();
		},

		// 登录跳转
		handleJump(data) {
			// 记住密码
			uni.setStorageSync('rememberData', this.remember ? {
				mobile: this.formData.mobile,
				password: this.formData.password,
				remember: this.remember
			} : null);

			// 修改用户头像信息，后端返回的头像是个数组，这里改为对象，方便获取
			if (data && data.photo) {
				data.photo = data.photo[0] || {};
			} else {
				data && (data.photo = {});
			}

			let studentList = data && data.student_list;
			data && delete data.student_list;

			if (studentList && studentList.length) {

				studentList.forEach(v => {
					if (v.student_photo) {
						v.student_photo = v.student_photo[0] || {};
					} else {
						v.student_photo = {};
					}
				});

				this.$store.commit('setStudentList', studentList);
				this.$store.commit('setUserInfo', data);
				uni.navigateTo({
					url: this.$path.studentList
				});

			} else {
				uni.showToast({
					title: '暂无学生信息',
					icon: 'none'
				});
			}
		},

		// 切换显示隐藏密码
		togglePassword(isPassword) {
			this.isPassword = isPassword;
			this.$forceUpdate();
		},
		handleForget() {
			uni.navigateTo({
				url: '/pages/forget/forget'
			});
		},
		handleChange() {
			this.agreement = this.agreement === 0 ? 1 : 0;  //非app
		},
		handleAgreement(key) {
			uni.navigateTo({
				url: `${this.$path.privacy}?key=${key}`
			});
		},
	}
}
</script>

<style lang="scss">
@import './login.scss';
</style>