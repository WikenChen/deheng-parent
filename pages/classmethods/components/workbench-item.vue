<template>
	<view class="list-item">
		<view class="list-item-top">
			<text class="list-item__title">{{ item.remark }}</text>
			<view class="list-item__text">
				<view class="circle"
					:class="{ 'circle--success': item.score > 0, 'circle--error': item.score <= 0 }">
				</view>

			</view>
			<view class="list-item__score">{{ item.score }}</view>
		</view>
		<view class="list-item__date">{{ item.occurrence }}</view>
	</view>
</template>

<script>
export default {
	props: {
		item: {
			type: Object,
			default: () => ({})
		}
	}
}
</script>

<style lang="scss" scoped>
.list-item {
	background: #ffffff;
	border-radius: 10rpx;
	padding: 36rpx 30rpx;

	&-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 24rpx;
	}

	&__title {
		font-size: 28rpx;
		font-family: Source Han Sans CN;
		font-weight: 400;
		color: #353e47;
		flex-grow: 1;
	}

	&__date {
		font-size: 24rpx;
		font-family: Source Han Sans CN;
		font-weight: 400;
		color: #9aa4b7;
	}

	&__text {
		font-size: 26rpx;
		font-family: Source Han Sans CN;
		font-weight: 400;
		color: #a0a4a9;
		// margin-right: 10rpx;
	}

	&__score {
		font-size: 30rpx;

		font-weight: 500;
		color: #353e47;
		width: 70rpx;
		text-align: right;
	}

	.circle {
		display: inline-block;
		width: 14rpx;
		height: 14rpx;
		border-radius: 50%;
		margin-right: 8rpx;

		&--success {
			background: $app-color-success;
		}

		&--error {
			background: $app-color-error;
		}
	}
}
</style>
