<template>
	<view class="list-item">
		<view class="list-item__left" :style="leftStyle">{{ index + 1 }}</view>
		<view class="list-item__right" :style="rightStyle">
			<template v-if="item.course">
				<view v-if="item.course.status > 0" class="list-item__status" :style="statusStyle">
					{{ statusText[item.course.status] }}</view>
				<view class="list-item__course-name">{{ item.course.course_name }}</view>
				<view class="list-item__line">-</view>
				<view class="list-item__teacher-name">{{ item.course.teacher_name }}</view>
				<view class="list-item__date">（{{ item.start_time }}-{{ item.end_time }}）</view>
			</template>
			<image class="list-item__icon" :src="bgItem.icon" mode="widthFix" />
		</view>
	</view>
</template>

<script>
import img1 from '@/static/images/timetable/img_1.png';
import img2 from '@/static/images/timetable/img_2.png';
import img3 from '@/static/images/timetable/img_3.png';
import img4 from '@/static/images/timetable/img_4.png';
import img5 from '@/static/images/timetable/img_5.png';
import img6 from '@/static/images/timetable/img_6.png';
export default {
	props: {
		item: {
			type: Object,
			default: () => ({})
		},
		index: Number
	},

	data() {
		return {
			leftStyle: '',
			rightStyle: '',
			statusStyle: '',
			bgItem: {},
			statusText: {
				'1': '单周',
				'2': '双周'
			},
			bgList: [{
				startColor: '#75B1FF',
				endColor: '#A4C5F5',
				statusColor: '#4D9AFF',
				icon: img1
			},
			{
				startColor: '#AFB9CE',
				endColor: '#DFE5F3',
				statusColor: '#8995B1',
				icon: img2
			},
			{
				startColor: '#FEB641',
				endColor: '#FECD74',
				statusColor: '#FF9C00',
				icon: img3
			},
			{
				startColor: '#8CD9E8',
				endColor: '#85F4BB',
				statusColor: '#4DD0E9',
				icon: img4
			},
			{
				startColor: '#F97364',
				endColor: '#FFD9CC',
				statusColor: '#FF4833',
				icon: img5
			},
			{
				startColor: '#6C86E3',
				endColor: '#889EF1',
				statusColor: '#4B6EEB',
				icon: img6
			},
			]
		}
	},

	created() {
		let bgItem = this.bgList[this.index % this.bgList.length];
		this.leftStyle = `background: ${bgItem.startColor};`;
		this.rightStyle = `background: linear-gradient(90deg, ${bgItem.startColor}, ${bgItem.endColor});`;
		this.statusStyle = `background: ${bgItem.statusColor};`;
		bgItem.icon = bgItem.icon;
		this.bgItem = bgItem;
	}
}
</script>

<style lang="scss" scoped>
.list-item {
	display: flex;
	align-items: center;
	margin-bottom: 20rpx;

	&__left {
		width: 100rpx;
		height: 100rpx;
		line-height: 100rpx;
		text-align: center;
		border-radius: 5rpx;
		font-size: 48rpx;

		font-weight: bold;
		color: #fefefe;
		flex-shrink: 0;
		margin-right: 20rpx;
	}

	&__right {
		position: relative;
		display: flex;
		align-items: center;
		flex-grow: 1;
		height: 100rpx;
		line-height: 100rpx;
		border-radius: 5rpx;
	}

	&__status {
		position: absolute;
		left: 0;
		top: 50%;
		transform: translateY(-50%);
		width: 40rpx;
		height: 76rpx;
		line-height: 40rpx;
		background: #ff4833;
		border-radius: 0rpx 20rpx 20rpx 0rpx;
		font-size: 24rpx;
		font-family: PingFang SC;
		font-weight: 400;
		color: #ffffff;
		writing-mode: tb;
		text-align: center;
	}

	&__course-name {
		font-size: 36rpx;
		font-family: PingFang SC;
		font-weight: 500;
		color: #ffffff;
		padding-left: 48rpx;
	}

	&__line {
		font-size: 24rpx;
		font-family: PingFang SC;
		font-weight: 400;
		color: #fefefe;
		margin: 0 8rpx;
	}

	&__teacher-name {
		font-size: 24rpx;
		font-family: PingFang SC;
		font-weight: 400;
		color: #fefefe;
	}

	&__date {
		font-size: 24rpx;
		font-family: PingFang SC;
		font-weight: 400;
		color: #fefefe;
	}

	&__icon {
		position: absolute;
		right: 16rpx;
		bottom: 0;
		width: 80rpx;
		height: 80rpx;
	}
}
</style>
