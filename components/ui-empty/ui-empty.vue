<template>
	<view class="empty-component">
		<image class="empty-component-img" src="/static/images/bg_top_1@2x.png" mode=""></image>
		<text class="empty-component-text">{{ content }}</text>
	</view>
</template>

<script>
export default {
	props: {
		content: {
			type: String,
			default: "暂无数据"
		},
	},
}
</script>

<style lang="scss" scoped>
.empty-component {
	padding: 50rpx 0;
	text-align: center;

	&-img {
		width: 300rpx;
		height: 190rpx;
	}

	&-text {
		display: block;
		width: 100%;
		font-size: 24rpx;
		font-family: PingFang SC;
		font-weight: 400;
		color: #a0a4a9;
		line-height: 1;
		margin-top: 28rpx;
	}
}
</style>