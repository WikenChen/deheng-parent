<template>
	<view class="app-card mb20 ph20 pt20 pb0">
		<view class="app-card-top">
			<view class="app-card-top__title">{{ item.book_name }}</view>
			<view class="app-card-top__text">
				<navigator class="app-btn app-btn--primary app-btn--small"
					:url="$path.inspirationCreate + '?id=' + item.id">
					<uni-icons type="compose" size="12" color="#FFFFFF"></uni-icons>写心得
				</navigator>
			</view>
		</view>
		<view class="app-card-middle">
			<view class="app-card-middle__text">作者：{{ item.book_author }}</view>
			<view class="app-card-middle__text">出版社：{{ item.book_publisher }}</view>
		</view>
		<view class="app-card-content">
			<view class="app-card-content__text">
				<view class="app-card-content__label">书籍序号：</view>
				<view class="app-card-content__value">{{ item.book_no }}</view>
			</view>
			<view class="app-card-content__text">
				<view class="app-card-content__label">借阅时间：</view>
				<view class="app-card-content__value">{{ item.borrow_time }}</view>
			</view>
			<view class="app-card-content__text" v-if="item.should_time">
				<view class="app-card-content__label">应还时间：</view>
				<view class="app-card-content__value">{{ item.should_time }}</view>
			</view>
			<view class="app-card-content__text" v-if="item.confirm_time">
				<view class="app-card-content__label">归还时间：</view>
				<view class="app-card-content__value">{{ item.confirm_time }}</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	props: {
		item: {
			type: Object,
			default: () => ({})
		}
	},
	data() {
		return {}
	},
}
</script>

<style lang="scss"></style>
