<template>
    <view>
        <view @click="handleOpen">{{ dateText || '请选择' }}</view>
        <view v-if="visible" class="picker-view-mask" @click="handleClose"></view>
        <view class="picker-view-wrapper" :class="{ 'picker-view-wrapper--show': visible }" v-if="valueIndex.length">
            <view class="btn-wrapper">
                <view class="btn" @click="handleClose">取消</view>
                <view class="btn btn--primary" @click.stop="handleConfirm">确定</view>
            </view>
            <picker-view class="picker-view" :value="valueIndex" @change="handleChange">
                <picker-view-column>
                    <view class="picker-item" v-for="(item, index) in years" :key="index">{{ item }}年</view>
                </picker-view-column>
                <picker-view-column v-if="precision >= 1">
                    <view class="picker-item" v-for="(item, index) in months" :key="index">{{ item }}月</view>
                </picker-view-column>
                <picker-view-column v-if="precision >= 2">
                    <view class="picker-item" v-for="(item, index) in days" :key="index">{{ item }}日</view>
                </picker-view-column>
                <picker-view-column v-if="precision >= 3">
                    <view class="picker-item" v-for="(item, index) in hours" :key="index">{{ item }}时</view>
                </picker-view-column>
                <picker-view-column v-if="precision >= 4">
                    <view class="picker-item" v-for="(item, index) in minutes" :key="index">{{ item }}分</view>
                </picker-view-column>
                <picker-view-column v-if="precision >= 5">
                    <view class="picker-item" v-for="(item, index) in seconds" :key="index">{{ item }}秒</view>
                </picker-view-column>
            </picker-view>
        </view>
    </view>
</template>

<script>
export default {
    props: {
        // 默认时间
        value: {
            type: [String, Object, Date],
            default: ''
        },

        // 最小可以选中的时间
        min: {
            type: Number,
            default: 1970
        },

        // 最大可以选中的时间
        max: {
            type: Number,
            default: 2100
        },

        // 时间精度 年0 月1 日2 时3 分4 秒5
        precision: {
            type: Number,
            default: 5
        }
    },

    data() {
        return {
            statusHeight: 0,
            date: null,
            dateText: '',
            formats: {
                '0': 'yyyy',
                '1': 'yyyy-MM',
                '2': 'yyyy-MM-dd',
                '3': 'yyyy-MM-dd HH',
                '4': 'yyyy-MM-dd HH:mm',
                '5': 'yyyy-MM-dd HH:mm:ss'
            },
            visible: false,
            valueIndex: [],
            year: '1993',
            month: '02',
            day: '21',
            hour: '00',
            minute: '00',
            second: '00',

            years: [],
            months: [],
            days: [],
            hours: [],
            minutes: [],
            seconds: []
        }
    },

    watch: {
        value(to) {
            // 监听父组件传入值，空值时重置 dateText
            if (to === null || to === '' || to === undefined) {
                this.dateText = '';
            } else {
                this.dateText = to;
            }
            this.init(to);
        }
    },

    created() {
        this.init();
        // 初始化时如果父组件传空值，不触发确认（避免自动生成时间）
        if (this.value !== null && this.value !== '' && this.value !== undefined) {
            this.handleConfirm();
        }
    },

    methods: {
        init(to) {
            // 关键修改：无值时使用当天日期，有值时使用传入值
            if (!to) {
                this.date = new Date(); // 没有值时默认当天
            } else {
                this.date = this.getReplaceDate(to); // 有值时使用传入值
            }
            this.setDateTime();
            this.setDateArrays();
            this.setValueIndex();
        },

        setDateArrays() {
            this.getYears();
            if (this.precision == 0) return;
            this.getMonths();
            if (this.precision == 1) return;
            // 处理空日期时的默认值，避免 getDays 报错
            this.getDays(this.year || new Date().getFullYear(), this.month || 1);
            if (this.precision == 2) return;
            this.getHours();
            if (this.precision == 3) return;
            this.getMinutes();
            if (this.precision == 4) return;
            this.getSeconds();
        },

        setDateTime() {
            this.year = this.date.getFullYear();
            this.month = this.date.getMonth() + 1;
            this.day = this.date.getDate();
            this.hour = this.date.getHours();
            this.minute = this.date.getMinutes();
            this.second = this.date.getSeconds();
        },

        setValueIndex() {
            // 空日期时默认选中当前时间对应索引
            const defaultDate = new Date();
            let yearIndex = this.years.findIndex(elm => elm == (this.year || defaultDate.getFullYear()));
            let monthIndex = this.months.findIndex(elm => elm == (this.month || defaultDate.getMonth() + 1));
            let dayIndex = this.days.findIndex(elm => elm == (this.day || defaultDate.getDate()));
            let hourIndex = this.hours.findIndex(elm => elm == (this.hour || defaultDate.getHours()));
            let minuteIndex = this.minutes.findIndex(elm => elm == (this.minute || defaultDate.getMinutes()));
            let secondIndex = this.seconds.findIndex(elm => elm == (this.second || defaultDate.getSeconds()));
            this.valueIndex = [yearIndex, monthIndex, dayIndex, hourIndex, minuteIndex, secondIndex].filter(elm => elm >= 0);
            // 移除强制更新，避免空值时渲染异常
            // this.$forceUpdate();
        },

        setDateText() {
            let dateText = `${this.year}-${this.month}-${this.day} ${this.hour}:${this.minute}:${this.second}`;
            let formatDate = this.formatDate(dateText, this.formats[this.precision]);
            this.dateText = formatDate;
            this.date = this.getReplaceDate(this.dateText);
        },

        getYears() {
            let differ = this.max - this.min;
            let years = [];
            for (let i = 0; i < differ; i++) {
                years.push(i + this.min);
            }
            this.years = years;
        },

        getMonths() {
            let differ = 12;
            let months = [];
            for (let i = 0; i < differ; i++) {
                months.push(i + 1);
            }
            this.months = months;
        },

        getDays(year, month) {
            let startTime = new Date(year + '/' + month + '/01 00:00:00').getTime();
            if (month == 12) {
                year++;
                month = 1;
            } else {
                month++;
            }
            let endTime = new Date(year + '/' + month + '/01 00:00:00').getTime();
            let diffTime = endTime - startTime;
            // 一个月有多少天
            let differ = Math.ceil(diffTime / (24 * 60 * 60 * 1000));
            let days = [];
            for (let i = 0; i < differ; i++) {
                days.push(i + 1);
            }
            this.days = days;
        },

        getHours() {
            let differ = 24;
            let hours = [];
            for (let i = 0; i < differ; i++) {
                hours.push(i);
            }
            this.hours = hours;
        },

        getMinutes() {
            let differ = 60;
            let minutes = [];
            for (let i = 0; i < differ; i++) {
                minutes.push(i);
            }
            this.minutes = minutes;
        },

        getSeconds() {
            let differ = 60;
            let seconds = [];
            for (let i = 0; i < differ; i++) {
                seconds.push(i);
            }
            this.seconds = seconds;
        },

        getReplaceDate(date) {
            date = date || new Date();
            if (typeof date == 'string') {
                let reg = /-/g;
                date = date.replace(reg, '/');
            }
            return new Date(date);
        },

        /**
         * 日期格式化
         * @param {Date} date
         * @param {String} format 格式 yyyy-MM-dd HH:mm:ss
         */
        formatDate(date, format = 'yyyy-MM-dd HH:mm:ss') {
            date = this.getReplaceDate(date);
            let dateObj = {
                'M+': date.getMonth() + 1, // 月份
                'd+': date.getDate(), // 日
                'H+': date.getHours(), // 小时
                'm+': date.getMinutes(), // 分
                's+': date.getSeconds(), // 秒
                'q+': Math.floor((date.getMonth() + 3) / 3), // 季度
                'S': date.getMilliseconds() // 毫秒
            };

            // 年份
            if (/(y+)/.test(format)) {
                let year = date.getFullYear() + '';
                format = format.replace(RegExp.$1, year.substr(4 - RegExp.$1.length));
            }
            for (let key in dateObj) {
                if (new RegExp('(' + key + ')').test(format)) {
                    let value = dateObj[key] + '';
                    format = format.replace(
                        RegExp.$1, RegExp.$1.length === 1 ? value : ('00' + value).substr('' + value.length)
                    );
                }
            }
            return format;
        },

        handleChange(e) {
            const val = e.detail.value;
            this.year = this.years[val[0]] || 0;
            this.month = this.months[val[1]] || 0;
            this.day = this.days[val[2]] || 0;
            this.hour = this.hours[val[3]] || 0;
            this.minute = this.minutes[val[4]] || 0;
            this.second = this.seconds[val[5]] || 0;
            this.getDays(this.year, this.month);
        },

        handleConfirm() {
            this.setDateText();
            this.$emit('on-change', this.dateText);
            this.handleClose();
        },

        handleOpen() {
            this.visible = true;
        },

        handleClose() {
            this.visible = false;
        }
    }
}
</script>

<style lang="scss" scoped>
.picker-view-mask {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 1000;
    background-color: rgba(0, 0, 0, 0.5);
}

.picker-view {
    width: 100%;
    height: 460rpx;

    &-wrapper {
        position: fixed;
        top: 100%;
        left: 0;
        z-index: 1100;
        width: 100%;
        background-color: white;
        transform: translateY(20rpx);
        box-shadow: 0 -6rpx 20rpx 0 rgba($color: #000000, $alpha: 0.08);
        transition: all linear 0.15s;

        &--show {
            transform: translateY(-100%);
        }
    }
}

.picker-item {
    text-align: center;
}

.btn-wrapper {
    display: flex;
    justify-content: space-between;
    border-bottom: 1rpx solid #f0f0f0;
    border-top: 1rpx solid #f0f0f0;
}

.btn {
    width: 120rpx;
    line-height: 80rpx;
    text-align: center;
    font-size: 28rpx;
    color: #666;

    &--primary {
        color: #1290ef;
    }
}
</style>
