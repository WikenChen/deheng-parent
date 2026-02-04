<template>
	<view class="sample">
		<view style="text-align: center;">
			<image class="sample-img" src="/static/images/sample.jpg"></image>
			<view class="sample-img-title">照片示例</view>
		</view>
		<view class="sample-content">
			<view class="sample-info">1. 露出额头及耳朵，免冠近期大头照</view>
			<view class="sample-info">2. 无逆光、无PS，无过度美颜处理</view>
			<view class="sample-info">3. 照片保存为JPG格式，大小约150~300KB（可用画图软件调整为320*480）</view>
		</view>
	</view>
</template>

<script>
</script>

<style lang="scss" scoped>
	.sample {
		padding: 30rpx 0rpx;
		background-color: white;
		&-img {
			width: 230rpx;
			height: 300rpx;
			margin: 0 auto 12rpx;
		}
		
		&-ima-title {
			font-size: 24rpx;
			font-family: PingFang SC;
			font-weight: 400;
			color: #303030;
		}
		
		&-content {
			padding: 20rpx 60rpx;
		}
		
		&-info {
			font-size: 24rpx;
			font-family: PingFang SC;
			font-weight: 400;
			color: #A0A4A9;
			line-height: 36rpx;
		}
	}
</style>
