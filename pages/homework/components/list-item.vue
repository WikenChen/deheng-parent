<template>
	<view class="item" @click="onDetail(item)">
		<!-- 学生信息 -->
		<view class="item-info">
			<image v-if="item.teacher_photo[0] && item.teacher_photo[0].file_path" mode="aspectFit"
				class="item-info__head" :src="item.teacher_photo[0].file_path"></image>
			<image class="item-info__head" v-else src="/static/images/default_head.png" mode="aspectFit"></image>
			<view class="item-info-content">
				<view class="item-info__name">
					{{ item.create_uname }}
				</view>
				<view>
					<view class="item__tag course" v-if="item.course_name">{{ item.course_name }}</view><span class="item-info__time">{{ item.create_time }}</span>
				</view>
			</view>
		</view>
		<!-- 作业标题 -->
		<view class="item-title" :class="{ textOv: showBtn }">{{ item.title }}</view>
		<!-- 作业内容 -->
		<view class="item-word" :class="{ textOv: showBtn }" v-text="item.content"></view>
		<upload-file :fileList="item.attachments" :isView="true" />

		<!-- 操作 -->
		<view class="item-action">
			<view class="item-block">
				<view class="item__tag">{{ item.type === 1 ? '作业' : '打卡' }}</view>
				<view class="item__tag" v-if="item.type === 2">结束时间：{{ item.end_time }}</view>
			</view>
			<view class="item-action-r" @click.stop="onCreate(item)" v-if="effective(item)">{{ item.is_complete ? '重新提交' : '立即提交' }}</view>
		</view>

		<ui-player-video ref="playerVideo" />
	</view>
</template>

<script>
export default {
	props: {
		item: {
			type: Object,
			required: true
		},
		showBtn: {
			type: Boolean,
			default: true
		}
	},

	methods: {
		effective(v) {
			return v.type != 2 ? true : new Date().getTime() < new Date(`${v.end_time} 23:59:59`)
		},
		previewImg(imgs, index) {
			const urls = imgs.map(elm => elm.file_path);
			uni.previewImage({
				urls: urls,
				current: index
			});
		},

		onCreate(item) {
			uni.navigateTo({
				url: `${this.$path.homeworkAdd}?id=${item.id}` + (item.is_complete ? `&resubmit_id=${item.record_id}` : '')
			});
		},

		onDetail(item) {
			if (!this.showBtn) return
			// uni.setStorageSync('homeworkData', item);
			uni.navigateTo({
				url: `${this.$path.homeworkDetail}?id=${item.id}`
			});
		},

		handleVideo(data) {
			this.$refs.playerVideo.open({ ...data, url: data.file_path });
		}
	}
}
</script>

<style lang="scss" scoped>
.item {
	background: white;
	padding: 0 30rpx 24rpx;
	margin-bottom: 20rpx;
	border-radius: 10rpx;

	&-info {
		display: flex;
		align-items: center;
		padding: 20rpx 0;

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
			color: #252d34;
			display: flex;
			align-items: center;
			// margin-bottom: 16rpx;
			font-size: 28rpx;
			font-weight: 700;
			margin-bottom: 5rpx;
		}

		&__time {
			color: #808a93;
			font-size: 24rpx;
		}
	}

	&-block {
		display: flex;
		align-items: center;
	}

	&__tag {
		display: inline-block;
		padding: 5rpx 10rpx 7rpx;
		color: #50565d;
		font-size: 24rpx;
		margin-right: 20rpx;
		background: #f2f4f8;
		border-radius: 5rpx;
		line-height: 1;
	}

	.course {
		background: linear-gradient(to right, #7def93, #5ed589);
		color: #fff;
	}

	&-title {
		font-size: 32rpx;
		color: #252d34;
		margin-bottom: 24rpx;
		font-weight: 700;
		word-break: break-all;
		word-wrap: break-word;
	}

	&-word {
		font-size: 28rpx !important;
		color: #293138;
		margin-bottom: 25rpx;
		word-break: break-all;
		word-wrap: break-word;
		white-space: pre-line;
	}

	&-image {
		&-list {
			display: inline-flex;
			align-items: center;
			flex-wrap: wrap;
			margin-bottom: 20rpx;
			// margin: -10rpx -10rpx 10rpx;
			// margin-right: 10rpx;
		}

		&-item {
			width: 180rpx;
			height: 180rpx;
			margin-right: 20rpx;
			// padding: 6rpx 10rpx;

			&__img {
				width: 100%;
				height: 100%;
				border: 1rpx solid #f0f0f0;
			}
		}
	}

	&-video-list {
		color: #666;
		margin-bottom: 20rpx;
		display: inline-flex;
		align-items: center;
		flex-wrap: wrap;

		.item-video-item {
			width: 180rpx;
			height: 180rpx;
			border: 1rpx solid #f0f0f0;
			margin-right: 20rpx;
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

			img {
				width: 60rpx;
				height: 60rpx;
			}
		}
	}

	&-action {
		display: flex;
		align-items: center;
		margin-top: 20rpx;
		position: relative;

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
			position: absolute;
			right: 0;
			border-radius: 23rpx;
			height: 46rpx;
			font-size: 24rpx;
			background: $app-color-primary;
			color: white;
			padding: 0 20rpx;
			line-height: 46rpx;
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

.textOv {
	overflow: hidden;
	word-break: break-all;
	/* break-all(允许在单词内换行。) */
	text-overflow: ellipsis;
	/* 超出部分省略号 */
	display: -webkit-box;
	/** 对象作为伸缩盒子模型显示 **/
	-webkit-box-orient: vertical;
	/** 设置或检索伸缩盒对象的子元素的排列方式 **/
	-webkit-line-clamp: 1;
	/** 显示的行数 **/
}
</style>
