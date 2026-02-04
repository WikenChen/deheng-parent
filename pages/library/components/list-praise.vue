<template>
	<view>
		<view class="app-card ph20 pt20 mb20">
			<view class="app-card-user">
				<view class="app-card-user__left">
					<image class="app-card__avatar small-avatar" mode="aspectFit"
						:src="item.user_photo.length > 0 ? item.user_photo[0].file_path : defaultAvatar" />
					<view class="app-card-user__name">
						{{ item.user_name }}
					</view>
				</view>
				<view class="app-card-user__right">
					{{ item.create_time }}
				</view>
			</view>
			<view class="app-card-content">
				给TA点了赞
			</view>
		</view>
	</view>
</template>

<script>
import defaultAvatar from '@/static/images/default_head.png';
export default {
	props: {
		item: {
			type: Object,
			default: () => ({})
		}
	},
	data() {
		return {
			defaultAvatar
		}
	},
}
</script>

<style lang="scss">
.small-avatar {
	width: 60rpx;
	height: 60rpx;
}
</style>
