<template>
	<view class="item">
		<!-- 学生信息 -->
		<view class="item-info">
			<image class="item-info__head"
				:src="studentInfo.student_photo.file_path || '/static/images/default_head.png'" mode="aspectFill">
			</image>
			<view class="item-info-content">
				<view class="item-info__name">
					{{ studentInfo.student_name }}
				</view>
				<view class="item-info__time">{{ item.create_time }}</view>
			</view>
		</view>
		<!-- 作业内容 -->
		<view class="item-word" v-text="item.remark"></view>

		<upload-file :fileList="item.attachments" :isView="true" />

		<!-- 教师点评 -->
		<view class="item-teacher" v-if="item.comment_status === 1">
			<view class="index-module-head">
				<view class="index-module-title">教师点评</view>
			</view>
			<view class="item-teacher-info">打分：{{ item.comment_score }}</view>
			<view class="item-teacher-info flex">
				<view style="width: 85rpx;">评语：</view><span style="white-space: pre-line; word-break: break-all;flex: 1;">{{ item.comment_desc }}</span>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	props: {
		item: {
			type: Object,
			required: true
		}
	},

	data() {
		return {

		}
	},

	computed: {
		userInfo() {
			return this.$store.getters.userInfo;
		},
		studentInfo() {
			return this.$store.getters.studentInfo;
		}
	},
}
</script>

<style lang="scss" scoped>
.item {
	background: white;
	padding: 0 20rpx 30rpx;
	margin-bottom: 20rpx;
	border-radius: 20rpx;

	&-teacher {
		border-top: 1px solid #F1F1F1;

		&-title {
			color: #222;
		}

		&-info {
			margin-bottom: 10rpx;
			color: #555;
		}
	}

	&-info {
		display: flex;
		align-items: center;
		padding: 20rpx 0;
		margin-bottom: 20rpx;

		&__head {
			width: 90rpx;
			height: 90rpx;
			border-radius: 50%;
			background-color: #f0f0f0;
		}

		&-content {
			padding-left: 20rpx;
			font-size: 24rpx;
		}

		&__name {
			color: #333;
			display: flex;
			align-items: center;
		}

		&__time {
			color: #808a93;
			font-size: 24rpx;
		}
	}

	&-block {
		display: flex;
		align-items: center;
		margin-left: 20rpx;
	}

	&__tag {
		padding: 4rpx 12rpx;
		border: 1rpx solid #007AFF;
		color: #007AFF;
		font-size: 20rpx;
		margin-right: 20rpx;
		background: white;
		border-radius: 100rpx;
	}

	&-title {
		font-size: 32rpx;
		color: #333;
		margin-bottom: 20rpx;
	}

	&-word {
		font-size: 28rpx !important;
		color: #666;
		margin-bottom: 20rpx;
		word-break: break-all;
		white-space: pre-line;
	}

	&-image {
		&-list {
			display: flex;
			align-items: start;
			flex-wrap: wrap;
			margin: -10rpx -10rpx 10rpx;
		}

		&-item {
			// width: 33.33%;
			padding: 6rpx 10rpx;

			&__img {
				width: 180rpx;
				height: 180rpx;
				border: 1rpx solid #f0f0f0;
				border-radius: 10rpx;
				overflow: hidden;
				position: relative;

				.video {
					width: 100%;
					height: 100%;
				}

				.play {
					position: absolute;
					left: 0;
					bottom: 0;
					right: 0;
					top: 0;
					z-index: 1;
				}
			}
		}

		&-video-list {
			font-size: 24rpx;
			color: #666;
			margin-bottom: 20rpx;
		}

		&-action {
			display: flex;
			align-items: center;
			margin-bottom: 20rpx;

			&-l {
				display: flex;
				align-items: center;
				width: 200rpx;
				flex-shrink: 0;
			}

			&-c {
				flex-grow: 1;
			}

			&-r {
				border-radius: 100rpx;
				font-size: 24rpx;
				background: $app-color-primary;
				color: white;
				padding: 8rpx 20rpx;
			}

			&__icon {
				width: 30rpx;
				height: 30rpx;
				margin-right: 8rpx;
			}

			&__more {
				color: $app-color-primary;
				font-size: 20rpx;
			}

			&__text {
				color: #888;
				font-size: 24rpx;
			}
		}

		&-comment {
			display: flex;
			align-items: center;
			background-color: #f0f0f0;
			padding: 10rpx;
			border-radius: 8rpx;

			&__icon {
				width: 40rpx;
				height: 40rpx;
				margin-right: 10rpx;
			}

			&__desc {
				font-size: 24rpx;
				color: #333;
			}
		}
	}
}
</style>
