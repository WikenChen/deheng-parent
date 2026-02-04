<template>
	<view>
		<!-- <template v-if="pageType==='scroll-view'">
            <view class="custom-page" :class="className">
                <view class="custom-page-top">
                    <slot name="nav">
                        <ui-nav :nav="nav" />
                    </slot>
                    <slot name="header"></slot>
                </view>
                <scroll-view v-if="scroll" class="custom-page-scroll" scroll-y enable-flex scroll-anchoring enable-back-to-top refresher-enabled refresher-background="transparent" :refresher-triggered="triggered" :refresher-threshold="45" :upper-threshold="0" :lower-threshold="100" @scrolltoupper="scrollToUpper" @scrolltolower="scrollToLower" @refresherpulling="refresherPulling" @refresherrefresh="refresherRefresh" @refresherrestore="refresherRestore" @refresherabort="refresherAbort">
                    <slot></slot>
                </scroll-view>
                <view v-else class="custom-page-scroll">
                    <slot></slot>
                </view>
                <view class="custom-page-footer">
                    <slot name="footer"></slot>
                </view>
            </view>
        </template> -->
		<!--  ------------下面是用原生下拉刷新 -->
		<template v-if="pageType === 'ui-page'">
			<view class="ui-page" :class="className">
				<slot name="nav">
					<!-- #ifdef MP-WEIXIN -->
					<view class="ui-nav" :style="{
						background: background,
						paddingTop: statusBarHeight + 'px',
						height: navHeight + 'px',
					}">
						<view class="ui-nav-back" v-if="showBack && control" @click="onBack">
							<uni-icons type="back" size="20" :color="color" />
						</view>
						<view class="ui-nav-back" @click="onHome" v-if="(!showBack && showHome) && control">
							<uni-icons type="home" color="#fff" size="20" />
						</view>
						<view class="ui-nav-title" :style="{
							color: color
						}">{{ title }}</view>
					</view>
					<!-- #endif -->
				</slot>
				<view class="ui-page-body" :style="[bodyStyle]">
					<slot name="header"></slot>
					<slot></slot>
				</view>
				<slot name="footer"></slot>
			</view>
		</template>
	</view>
</template>

<script>
/**
 * 公共页
 * 
 * @property {String} navStyle = [light|dark|transparent] 样式
 * @property {String} scrollContent = [true|false] 内容框滚动
 * @event {Function} upper	滚动到顶部时触发
 * @event {Function} lower 滚动到底部时触发
 * @event {Function} refresh 下拉刷新时触发
 */
export default {
	props: {
		className: String,

		// logo: {
		//     type: Boolean,
		//     default: true
		// },

		// bg: {
		//     type: Boolean,
		//     default: true
		// },

		// scroll: Boolean,

		// nav: {
		//     type: Object,
		//     default: () => null
		// },
		//------------下面是用原生下拉刷新
		pageType: {
			type: String,
			default: 'scroll-view'
		},
		title: {
			type: String,
			default: ""
		},
		navStyle: {
			type: String,
			default: "light"
		},
		backgroundColor: {
			type: String,
			default: ''
		},
		back: {
			type: Boolean,
			default: false
		},
		scrollContent: {
			type: [Boolean, String],
			default: false
		},
		marginTop: {
			type: String,
			default: ''
		},
		showHome: {
			type: Boolean,
			default: true
		},
		// 控件
		control: {
			type: Boolean,
			default: true
		},
	},

	data() {
		return {
			// triggered: true,
			// timer: null,
			//------------下面是用原生下拉刷新
			navHeight: 0,
			statusBarHeight: 0,
			background: "transparent",
			color: "#333333",
			showBack: true,
			bodyStyle: {}
		}
	},
	watch: {
		//------------下面是用原生下拉刷新
		navStyle(val) {
			this.setNavStyle(val)
		},
		back(val) {
			this.showBack = val;
		},
		scrollContent(val) {
			this.setBodyStyle();
		}
	},
	created() {
		// this._freshing = false;
		//------------下面是用原生下拉刷新
		this.showBack = this.back;
		// #ifdef MP-WEIXIN
		this.setNavbar();
		// #endif
	},
	mounted() {
		//-------下面是用原生下拉刷新
		var pages = getCurrentPages();
		if (pages.length > 1 || this.back) {
			this.showBack = true;
		}
		this.setNavStyle(this.navStyle);
	},
	methods: {
		// scrollToUpper(e) {
		//     this.$emit('upper');
		// },

		// scrollToLower(e) {
		//     this.$emit('lower');
		// },

		// refresherPulling(e) {
		//     this.$emit('pulling');
		// },

		// refresherRefresh(e) {
		//     if (this._freshing) return;
		//     this._freshing = true;
		//     this.$emit('refresh', this.closeRefresh);
		// },

		// refresherRestore(e) {
		//     this.triggered = 'restore';
		//     this.$emit('restore');
		// },

		// refresherAbort(e) {
		//     this.$emit('abort');
		// },

		// closeRefresh() {
		//     setTimeout(() => {
		//         this.triggered = false;
		//         this._freshing = false;
		//     }, 300)
		// },
		//------------下面是用原生下拉刷新
		onHome() {
			uni.switchTab({
				url: '/pages/home/index'
			})
		},
		setBodyStyle() {
			this.bodyStyle.marginTop = this.navHeight + 'px';
			if (this.marginTop) {
				this.bodyStyle.marginTop = this.marginTop
			}
			if (this.scrollContent || this.scrollContent == 'true') {
				this.bodyStyle.overflowY = 'scroll';
			}
		},
		setNavbar() {
			//状态栏高度
			this.statusBarHeight = uni.getSystemInfoSync().statusBarHeight;
			//胶囊位置
			const menuButton = uni.getMenuButtonBoundingClientRect();
			//导航栏高度
			this.navHeight = menuButton.height + (menuButton.top - this.statusBarHeight) * 2 + this.statusBarHeight;
			this.setBodyStyle();
		},
		setNavStyle(type) {
			switch (type) {
				case "dark":
					this.background = "#287FF9";
					this.color = "#FFFFFF";
					break;
				case "light":
					this.background = "#F8F8F8";
					this.color = "#333333";
					break;
				default:
					this.background = "transparent";
					this.color = "#333333";
			}
			if (this.backgroundColor) {
				this.background = this.backgroundColor
			}
		},
		onBack() {
			var pages = getCurrentPages();
			if (pages.length > 1) {
				uni.navigateBack({
					delta: 1,
				});
			} else {
				uni.switchTab({
					url: "/pages/tabbar/home"
				})
			}
		},
	}
}
</script>

<style lang="scss" scoped>
// .custom-page {
//     height: 100vh;
//     width: 100%;
//     display: flex;
//     flex-direction: column;

//     &-scroll {
//         overflow: auto;
//         height: 100%;
//         flex-grow: 1;
//     }
// }
//------------下面是用原生下拉刷新
.ui-page {
	display: flex;
	flex-direction: column;
	min-height: calc(100vh - var(--window-bottom));
	position: relative;

	&-header {
		width: 100%;
		position: fixed;
	}

	// 内容框样式
	&-body {
		flex-grow: 1;
		flex: 1;
		box-sizing: border-box;
		// padding-bottom: 50rpx;
	}
}

.ui-nav {
	width: 100%;
	position: fixed;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	z-index: 999999;
	justify-content: center;

	&-title {
		font-size: 32rpx;
	}

	&-back {
		margin-left: 20rpx;
		position: absolute;
		left: 0;
	}
}
</style>