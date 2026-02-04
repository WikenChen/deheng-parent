<template>
    <view class="footer">
        <view class="footer-item" @click="onJump(library.path)">
            <image class="footer-icon" :src="currPath === library.path ? library.selected : library.default" />
            <view class="footer-text" :style="{ color: currPath === library.path ? '#3395FF' : '' }">借阅记录</view>
        </view>
        <view class="footer-item" @click="onJump(inspiration.path)">
            <image class="footer-icon" :src="currPath === inspiration.path ? inspiration.selected : inspiration.default" />
            <view class="footer-text" :style="{ color: currPath === inspiration.path ? '#3395FF' : '' }">读书心得</view>
        </view>
        <navigator :url="$path.inspirationCreate" class="footer-center">
            <uni-icons type="plusempty" color="#fff" size="27"></uni-icons>
        </navigator>
    </view>
</template>

<script>
import borrowDefault from '@/static/images/borrow_default.png'
import borrowSelected from '@/static/images/borrow_selected.png'
import tipsDefault from '@/static/images/tips_default.png'
import tipsSelected from '@/static/images/tips_selected.png'
export default {
    data() {
        return {
            menus: [
            ],
            library: {
                text: '借阅记录',
                path: '/pages/library/index',
                default: borrowDefault,
                selected: borrowSelected
            },
            inspiration: {
                text: '读书心得',
                path: '/pages/library/inspiration',
                default: tipsDefault,
                selected: tipsSelected
            },
            currPath: '',
        }
    },
    mounted() {
        const pages = getCurrentPages()
        this.currPath = pages[pages.length - 1].$page.fullPath
        console.log('this.currPath', this.currPath)
    },
    methods: {
        onJump(href) {
            if (this.currPath === href) return
            uni.redirectTo({
                url: href
            })
        }
    },
}
</script>

<style lang="scss" scoped>
.footer {
    position: fixed;
    bottom: 0;
    left: 0;
    box-sizing: border-box;
    background-color: #fff;
    border-top: 1px solid #eee;
    display: flex;
    width: 100%;
    height: 88rpx;

    &-item {
        flex-grow: 1;
        align-items: center;
        justify-content: center;
        position: relative;
        display: flex;
    }

    &-center {
        position: absolute;
        border-radius: 50%;
        background: linear-gradient(180deg, #98e1c9, #57a8fe);
        width: 120rpx;
        height: 120rpx;
        top: -40rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        left: 50%;
        transform: translateX(-50%);
    }

    &-icon {
        width: 40rpx;
        height: 40rpx;
    }

    &-text {
        font-size: 28rpx;
    }
}
</style>
