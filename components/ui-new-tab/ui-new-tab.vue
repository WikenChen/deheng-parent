<template>
    <view class="absence-tab">
        <view class="absence-tab-item" v-for="(item, index) in tabs" :key="index" :class="{ active: modelValue === item.active }" @click="onTab(item.active)">{{ item.name }}</view>
    </view>
</template>

<script>
export default {
    props: {
        modelValue: {
            type: [String, Number],
            default: () => ''
        },
        tabs: {
            type: Array,
            default: () => []
        }
    },
    methods: {
        onTab(active) {
            if (active === this.modelValue) return
            this.$emit('update:modelValue', active)
            this.$emit('onChange', active)
        }
    }
}
</script>

<style lang="scss" scoped>
.absence-tab {
    display: flex;
    align-items: center;
    padding: 30rpx 0 30rpx 38rpx;
    width: 100%;

    &-item {
        font-size: 32rpx;
        color: #252d34;
        margin-right: 50rpx;
    }
}

.active {
    font-size: 36rpx;
    font-weight: 700;
    position: relative;

    &::after {
        content: '';
        display: inline-block;
        width: 40rpx;
        height: 6rpx;
        background-color: #45a5ff;
        border-radius: 3rpx;
        position: absolute;
        bottom: -8rpx;
        left: 50%;
        transform: translateX(-50%);
    }
}
</style>