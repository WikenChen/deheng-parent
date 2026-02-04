<template>
    <!-- 悬浮菜单组件 -->
    <view>
        <!-- 遮罩 -->
        <view class="mask" v-if="isOpen || isDown" @tap="toggleMenu(false)"></view>
        <view class="fixed-menu-wrapper" :style="{
            zIndex: 99,
            left: left + 'px',
            top: top + 'px',
            transform: `translate3d(${x}px,${y}px, 0)`,
        }" @touchstart="onTouchStart" @touchmove.prevent="onTouchMove" @touchend="onTouchEnd">
            <view class="fixed-size">
                <view v-if="type == 1" ref="fixedMenu" class="fixed-menu" @tap.stop="handleClick(menuList[0])">
                    <view v-if="loaded" class="fixed-menu-btn fixed-menu-btn--primary" style="background: linear-gradient(0deg, #3395FF, #2FBFF5);box-shadow: 0px 1px 35px 0px rgba(91, 108, 127, 0.5);">
                        <view class="content">
                            <i v-if="menuList[0].icon" :class="['fa', menuList[0].icon]" aria-hidden="true"></i>
                            <span v-if="menuList[0].title">{{ menuList[0].title }}</span>
                        </view>
                    </view>
                </view>
            </view>
            <view class="fixed-size">
                <view v-if="type == 2" ref="fixedMenu" class="menu-list-2">
                    <view v-if="loaded" class="menu-item" v-for="(item, index) in menuList" :key="index" @tap.stop="handleClick(item)">
                        <i v-if="item.icon" :class="['fa', item.icon]" aria-hidden="true"></i>
                        <span v-if="item.title">{{ item.title }}</span>
                    </view>
                </view>
            </view>
            <view class="fixed-size">
                <view ref="fixedMenu" v-if="type == 3" class="fixed-menu" @tap.stop="toggleMenu(true)">
                    <view v-if="loaded" class="fixed-menu-btn fixed-menu-btn--primary" style="background: linear-gradient(0deg, #3395FF, #2FBFF5);box-shadow: 0px 1px 35px 0px rgba(91, 108, 127, 0.5);">
                        <view class="content">
                            <!-- <i :class="['fa', 'fa-th-large']" aria-hidden="true"></i> -->
                            <span>菜单</span>
                        </view>
                    </view>
                </view>
                <view class="fixed-menu-list" v-if="type == 3" :class="{ 'fixed-menu-list--open': isOpen }">
                    <view v-if="loaded" class="fixed-menu-item" v-for="(item, index) in menuList" :key="index" :style="item.itemStyle" @tap="handleClick(item)">
                        <view class="item-btn-wrapper">
                            <view class="fixed-menu-btn" :style="item.itemBtnStyle">
                                <view class="content">
                                    <i v-if="item.icon" :class="['fa', item.icon]" aria-hidden="true" :style="{ color: item.color }"></i>
                                    <span v-if="item.title">{{ item.title }}</span>
                                </view>
                            </view>
                        </view>
                    </view>
                </view>
            </view>
        </view>
    </view>
</template>

<script>
export default {
    name: 'FixedMenu',
    props: {
        isRangList: {
            type: [Boolean],
            default: false
        },

        orientation: {
            type: String,
            default: 'right',
        },

        horizontal: {
            type: [Number, String],
            default: 10
        },

        vertical: {
            type: [Number, String],
            default: '95%'
        },

        menus: {
            type: Array,
            default: () => ([
                // { title: '菜单1', icon: 'fa-search', color: '#2c91ee', path: '', handle: () => {} },
                // { title: '菜单1', icon: 'fa-search', color: '#2c91ee', path: '', handle: () => {} },
                // { title: '菜单1', icon: 'fa-search', color: '#2c91ee', path: '', handle: () => {} },
            ])
        }
    },

    data() {
        return {
            isOpen: false, // 是否打开菜单列表
            isDown: false, // 是否按下

            popupOrientation: 0, // 0：中，1：左, 2：右, 3：上， 4：下， 13：左上，14：左下，23：右上，24：右下

            menuWidth: 0, // 按钮宽度
            menuHeight: 0, // 按钮高度
            windowWidth: 0, // 窗口宽度
            windowHeight: 0, // 窗口高度

            left: 0, // 按钮初始位置
            top: 0, // 按钮初始位置

            x: 0, // 触摸位置x
            y: 0, // 触摸位置y

            minX: 0, // 最小位置x
            minY: 0, // 最小位置y
            maxX: 0, // 最大位置x
            maxY: 0, // 最大位置y

            type: 0, // 菜单类型，1：只有一个菜单，2：只有两个菜单，3：两个以上的菜单
            margin: 2, // 边距
            minRotate: 60, // 最小角度
            maxRotate: 90, // 最大角度
            menuList: [],

            loaded: false,
        }
    },

    mounted() {
        this.popupOrientation = this.orientation == 'right' ? 0 : 1;
        this.computedRotate();
        this.initType();
        this.$nextTick(() => {
            setTimeout(() => {
                this.initSize();
            })
        });
    },

    methods: {
        initType() {
            if (this.isRangList) {
                this.type = 4;
            } else if (this.menus.length == 1) {
                this.type = 1;
            } else if (this.menus.length == 2) {
                this.type = 2;
            } else {
                this.type = 3;
            }
        },

        initSize() {
            try {
                const {
                    windowWidth,
                    windowHeight
                } = uni.getSystemInfoSync();
                this.windowWidth = windowWidth;
                this.windowHeight = windowHeight;

                //#ifdef MP-WEIXIN
                const query = uni.createSelectorQuery().in(this);
                query.selectAll('.fixed-size').boundingClientRect(
                    mainData => { //data - 各种参数
                        this.menuWidth = mainData[this.type - 1].width;
                        this.menuHeight = mainData[this.type - 1].height;
                        this.minX = this.menuWidth + this.margin;
                        this.minY = this.menuHeight + this.margin;
                        this.maxX = this.windowWidth - this.menuWidth - this.margin;
                        this.maxY = this.windowHeight - this.menuHeight - this.margin;
                        this.initPosition();
                    }).exec();
                //#endif


                //#ifdef H5
                const fixedMenu = this.$refs.fixedMenu.$el;
                this.menuWidth = fixedMenu.offsetWidth;
                this.menuHeight = fixedMenu.offsetHeight;

                // 初始位置设置为按钮大小的负一半，保持按钮中心点在页面左上角
                this.minX = this.menuWidth + this.margin;
                this.minY = this.menuHeight + this.margin;
                this.maxX = this.windowWidth - this.menuWidth - this.margin;
                this.maxY = this.windowHeight - this.menuHeight - this.margin;

                this.initPosition();
                //#endif

                // this.minX = 0;
                // this.minY = 0;
                // this.maxX = this.windowWidth;
                // this.maxY = this.windowHeight;

            } catch (e) {
                //TODO handle the exception
            }

        },

        onTouchStart(e) {
            this.isDown = true;
            // this.isOpen = false;
        },

        onTouchMove(e) {
            let touch = e.touches[0];

            let x = touch.clientX;
            let y = touch.clientY;
            if (x < this.minX) x = this.minX;
            if (y < this.minY) y = this.minY;
            if (x > this.maxX) x = this.maxX;
            if (y > this.maxY) y = this.maxY;

            this.x = x - this.menuWidth / 2;
            this.y = y - this.menuHeight / 2;
        },

        onTouchEnd(e) {
            let type = 1;
            let w = this.menuWidth + 40;
            let h = this.menuHeight + 40;
            if (this.x < w) {
                // 左上角
                if (this.y < h) {
                    this.popupOrientation = 13;
                }
                // 左下角
                else if (this.y > this.windowHeight - h) {
                    this.popupOrientation = 14;
                }
                // 左
                else {
                    this.popupOrientation = 1;
                }
            } else if (this.x > this.windowWidth - w) {
                // 右上角
                if (this.y < h) {
                    this.popupOrientation = 23;
                }
                // 右下角
                else if (this.y > this.windowHeight - h) {
                    this.popupOrientation = 24;
                }
                // 右
                else {
                    this.popupOrientation = 2;
                }
            } else {
                // 上
                if (this.y < h) {
                    this.popupOrientation = 3;
                }
                // 下
                else if (this.y > this.windowHeight - h) {
                    this.popupOrientation = 4;
                }
                // 中
                else {
                    this.popupOrientation = 0;
                }
            }

            this.isDown = false;
            this.computedRotate();
            // const types = {
            //     '0': '中',
            //     '1': '左',
            //     '2': '右',
            //     '3': '上',
            //     '4': '下',
            //     '13': '左上',
            //     '14': '左下',
            //     '23': '右上',
            //     '34': '右下'
            // }
            // console.log(this.popupOrientation);
            // console.log(types[this.popupOrientation]);
        },

        initPosition() {
            let {
                horizontal,
                vertical
            } = this;


            // 判断是否带有百分号，有的就是百分比
            let reg = /%/;
            let hIsPercent = reg.test(horizontal);
            let vIsPercent = reg.test(vertical);

            let x = 0;
            let y = 0;

            if (hIsPercent) {
                horizontal = this.windowWidth * (parseInt(horizontal) / 100);
            }

            if (vIsPercent) {
                vertical = this.windowHeight * (parseInt(vertical) / 100);
            }

            if (this.orientation == 'left') {
                x = this.minX + horizontal;
                y = vertical;
            } else {
                x = this.maxX - horizontal;
                y = vertical;
            }

            if (x < this.minX) x = this.minX;
            if (y < this.minY) y = this.minY;
            if (x > this.maxX) x = this.maxX;
            if (y > this.maxY) y = this.maxY;


            //#ifdef MP-WEIXIN
            this.x = x - 30;
            this.y = y - 30;
            if (this.type == 2) {
                this.y = this.maxY - 50;
            }
            //#endif

            //#ifdef H5
            this.x = x;
            this.y = y;
            if (this.type == 2) {
                this.y = this.maxY - 20;
            }
            //#endif

            this.loaded = true;
        },

        toggleMenu(isOpen) {
            this.isOpen = isOpen;
        },

        computedRotate() {
            let start = 0;
            let end = 360;
            switch (this.popupOrientation) {
                // 中
                case 0:
                    start = -180;
                    end = 180;
                    break;
                // 上
                case 3:
                    start = 90;
                    end = 270;
                    break;
                // 左上
                case 13:
                    start = 90;
                    end = 180;
                    break;
                // 左
                case 1:
                    start = 0;
                    end = 180;
                    break;
                // 左下
                case 14:
                    start = 0;
                    end = 90;
                    break;
                // 右上
                case 23:
                    start = -90;
                    end = -180;
                    break;
                // 右
                case 2:
                    start = -180;
                    end = 0;
                    break;
                // 右下
                case 24:
                    start = -90;
                    end = 0;
                    break;
                // 下
                case 4:
                    start = -90;
                    end = 90;
                    break;
            }

            let totalRotate = end - start;
            let rotate = totalRotate / this.menus.length;
            if (rotate < this.minRotate) {
                start -= (this.minRotate - rotate) * this.menus.length / 2;
                rotate = this.minRotate;
            }
            if (rotate > this.maxRotate) {
                start -= (this.minRotate - rotate) * this.menus.length / 2;
                rotate = this.maxRotate;
            }

            this.menuList = this.menus.map((menu, index) => {
                menu = {
                    ...menu
                };
                menu.rotate = (index + 0.5) * rotate + start;
                menu.itemStyle = {
                    transform: `rotate(${menu.rotate}deg)`
                };
                menu.itemBtnStyle = {
                    transform: `rotate(${-menu.rotate}deg)`
                }
                return menu;
            });
        },

        handleClick(menu) {
            //#ifdef MP-WEIXIN
            // (this.$parent[menu.handleName] && this.$parent[menu.handleName]()) ||
            // (this.$parent.$parent[menu.handleName] && this.$parent.$parent[menu.handleName]());
            //#endif
            if (this.$parent[menu.handleName]) {
                this.$parent[menu.handleName]()
            } else if (this.$parent.$parent[menu.handleName]) {
                this.$parent.$parent[menu.handleName]()
            }
            //#ifdef H5
            if (menu.handle) {
                menu.handle();
            }
            //#endif

            if (menu.path) {
                uni.navigateTo({
                    url: menu.path
                });
            }
            this.isOpen = false;
        }
    }
}
</script>

<style lang="scss" scoped>
/* 遮罩 */
.mask {
    position: fixed;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    z-index: 10000;
    touch-action: none;
}

$size: 100rpx;
$mg: 10rpx;
$item-size: $size - 2 * $mg;

.fixed-menu {
    position: relative;
    width: $size;
    height: $size;

    &-wrapper {
        position: fixed;
        z-index: 10001;
        top: 50%;
    }

    &-btn {
        position: relative;
        z-index: 200;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background: white;
        color: #888;
        text-align: center;
        border-radius: 50%;
        box-shadow: 0 0 8rpx 0 rgba($color: #000000, $alpha: 0.3);

        .content {
            position: relative;
            top: 50%;
            transform: translateY(-50%);
            font-size: 24rpx;
            background-color: transparent;

            .fa,
            span {
                display: block;
                font-size: inherit;
                color: inherit;
            }

            .fa {
                font-size: 36rpx;
            }
        }

        &--primary {
            box-shadow: 0 0 8rpx 0 rgba($color: #2a96f9, $alpha: 0.3);
            background-color: #2a96f9;
            color: white;
        }
    }

    &-list {
        position: absolute;
        top: $mg;
        left: $mg;
        z-index: 100;
        width: $item-size;
        height: $item-size;
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;

        &--open {
            .fixed-menu-item {
                transform-origin: bottom;
                bottom: $item-size * 0.5;
                height: $item-size * 2;
            }
        }
    }

    &-item {
        position: absolute;
        bottom: 0;
        left: 0;
        z-index: 100;
        width: $item-size;
        height: $item-size;
        transform: rotate(0);
        transform-origin: center;
        transition: all 0.1s cubic-bezier(0.3, 0.25, 0.345, 0.125);

        .item-btn-wrapper {
            width: $item-size;
            height: $item-size;
        }
    }
}

.menu-list-2 {
    border-radius: 10rpx;
    background-color: rgba($color: #000000, $alpha: 0.5);
    display: flex;
    width: 260rpx;
    height: 60rpx;
    padding: 0 10rpx;

    .menu-item {
        box-sizing: border-box;
        width: 120rpx;
        color: white;
        font-size: 24rpx;
        text-align: center;
        line-height: 60rpx;

        .fa {
            font-size: 28rpx;
            margin-right: 10rpx;
        }

        span {
            font-size: 26rpx;
        }
    }
}
</style>
