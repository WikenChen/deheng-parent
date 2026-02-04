<template>
    <view class="list-item">
        <view class="list-item-top list-item__text">
            <text class="list-item-top__title">扣费类型：{{ item.remark }}</text>
        </view>
        <view class="list-item-content">
            <view class="list-item__text" v-if="item.type == 2 || item.type == 3">
                <view class="list-item__label">{{ item.type == 3 ? '通话号码' : '通话对象' }}</view>
                <view class="list-item__m">：</view>
                <view class="list-item__value">{{ (item.type == 3 ? item.phone_number : item.to_user_name) || '--' }}</view>
            </view>
            <view class="list-item__text">
                <view class="list-item__label">{{ item.type == 4 ? '赠送话费' : '消费金额' }}</view>
                <view class="list-item__m">：</view>
                <view class="list-item__value">{{ item.use_money || '0.00' }} 元</view>
            </view>
            <view class="list-item__text">
                <view class="list-item__label">消费时间</view>
                <view class="list-item__m">：</view>
                <view class="list-item__value">{{ item.create_time || '--' }}</view>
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

    // filters: {
    // 	formatDuration(duration = 0) {
    // 		let h = Math.floor(duration / 60 / 60);
    // 		let m = Math.floor(duration / 60) % 60;
    // 		let s = duration % 60;
    // 		let str = '通话 ';
    // 		let time = '';
    // 		if (h) time += h + ' 小时 ';
    // 		if (m || time) time += m + ' 分钟 ';
    // 		if (s || time) time += s + ' 秒';
    // 		str += time;
    // 		return str;
    // 	}
    // }
}
</script>

<style lang="scss" scoped>
@import '../style/chat-service.scss';
</style>
