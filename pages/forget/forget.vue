<template>
	<view>
		<view class="forget-bg">
			<view>
				<view class="desc-title">
					<p class="forget-text">重置登录密码</p>
					<p class="forget-small">设置密码后，您可以使用密码登录</p>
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
					<view class="label">验证码</view>
					<view class="form-item-input-wrap">
						<input type="number" v-model="formData.verify_code" class="form-item-input verify" placeholder="请输入验证码" />
						<view class="app-input__icon app-input--suffix__icon verify-wrap"
							:class="!isCounting && 'active-color'"
							@click="getVerificationCode">{{ buttonText }}</view>
					</view>
				</view>
				<view class="form-item">
					<view class="label">新密码</view>
					<view class="form-item-input-wrap">
						<input v-model="formData.password" :password="isPassword" class="form-item-input" placeholder="请输入新密码" />
						<image v-if="isPassword" class="app-input__icon app-input--suffix__icon" src="/static/images/login/load_eye_open.png" @click.stop="togglePassword('isPassword')" />
						<image v-else class=" app-input__icon app-input--suffix__icon" src="/static/images/login/load_eye_close.png" @click.stop="togglePassword('isPassword')" />
					</view>
				</view>
				<view class="form-item">
					<view class="label">确认密码</view>
					<view class="form-item-input-wrap">
						<input v-model="formData.again_password" :password="isAgainPassword" class="form-item-input" placeholder="请输入新密码" />
						<image v-if="isAgainPassword" class="app-input__icon app-input--suffix__icon" src="/static/images/login/load_eye_open.png" @tap.stop="togglePassword('isAgainPassword')" />
						<image v-else class=" app-input__icon app-input--suffix__icon" src="/static/images/login/load_eye_close.png" @tap.stop="togglePassword('isAgainPassword')" />
					</view>
				</view>

				<view class=" login-btn-wrap">
					<button class="login-btn" @tap="onSubmit">确认</button>
				</view>
				<view class="remember-wrapper">
					<text @click="handleBack">返回登录</text>
				</view>
			</view>
		</view>
		<view class="copyright">由校讯安提供技术支持</view>
	</view>
</template>

<script>
import request from '@/plugins/http.js';
export default {
	data() {
		return {
			// 是否显示密码
			isPassword: true,
			isAgainPassword: true,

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

			isCounting: false, // 是否正在倒计时
			countdown: 120, // 倒计时时间
			buttonText: '获取验证码', // 按钮文本
		};
	},

	onLoad(options) { },

	methods: {
		// 切换显示密码否
		togglePassword(t) {
			this[t] = !this[t];
		},
		// 获取验证码
		async getVerificationCode() {
			if (this.isCounting) return;
			const phoneRegex = /^1[0-9]{10}$/;
			if (!this.formData.mobile) {
				uni.showToast({
					title: '请输入手机号',
					duration: 3000,
					icon: 'none'
				});
				return;
			}
			if (!phoneRegex.test(this.formData.mobile)) {
				uni.showToast({
					title: '请输入有效的手机号码',
					duration: 3000,
					icon: 'none'
				});
				return;
			}
			request.post('/passport/forget/verify_code/send', { mobile: this.formData.mobile }, false).then(res => {
				if (res.data.code === 1) {
					// 开始倒计时
					this.isCounting = true;
					this.startCountdown();
				} else {
					uni.showToast({
						title: res.data.message,
						duration: 3000,
						icon: 'none'
					});
				}
			});
		},
		startCountdown() {
			this.buttonText = `${this.countdown}秒后重新获取`;
			const timer = setInterval(() => {
				if (this.countdown > 0) {
					this.countdown--;
					this.buttonText = `${this.countdown}秒后重新获取`;
				} else {
					clearInterval(timer);
					this.isCounting = false;
					this.countdown = 120;
					this.buttonText = '获取验证码';
				}
			}, 1000);
		},
		onSubmit() {
			const obj = {
				mobile: '请输入手机号！',
				verify_code: '请输入验证码！',
				password: '请输入新密码！',
			}
			for (let el in obj) {
				if (!this.formData[el]) {
					uni.showToast({
						title: obj[el],
						duration: 3000,
						icon: 'none'
					});
					return;
				}
			}
			const reg = /(?=.*[a-zA-Z])(?=.*[0-9])^[a-zA-Z0-9]{8,16}$/;
			if (!reg.test(this.formData.password)) {
				uni.showToast({
					title: '密码长度为8-16位,且必须包含字母和数字！',
					duration: 3000,
					icon: 'none'
				});
				return;
			}
			if (!this.formData.again_password) {
				uni.showToast({
					title: '请再次输入新密码！',
					duration: 3000,
					icon: 'none'
				});
				return;
			}
			if (this.formData.password !== this.formData.again_password) {
				uni.showToast({
					title: '两次密码不一致！',
					duration: 3000,
					icon: 'none'
				});
				return;
			}
			this.updatePwd();
		},
		// 修改密码
		updatePwd() {
			request.post('/passport/forget/password_update', {
				mobile: this.formData.mobile,
				vcode: this.formData.verify_code,
				password: this.formData.password
			}).then(res => {
				if (res.data.code === 1) {
					uni.showToast({
						icon: "none",
						title: "修改成功"
					});
					setTimeout(() => {
						this.handleBack();
					}, 1000)
				} else {
					uni.showToast({
						title: res.data.message,
						duration: 3000,
						icon: 'none'
					});
				}
			});
		},
		handleBack() {
			uni.reLaunch({
				url: '/pages/login/index'
			});
		},
	}
}
</script>

<style lang="scss" scoped>
@import '~@/pages/login/login.scss';

.active-color {
	color: #3395ff !important;
}
</style>