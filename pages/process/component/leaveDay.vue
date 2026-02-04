<template>
    <view class="uni-list-cell">
        <view class="uni-list-cell-db">
            <input class="uni-input" v-model="form.leaveDays" placeholder="请假天数" @blur="onBlur" />
            <text>天</text>
            <picker :range="HoursList" @change="selectHours" :disabled="!form.leaveDays">
                <input :style="disabled ? 'pointer-events: none' : ''" :disabled="disabled" class="uni-input" v-model="form.leaveType" readonly placeholder="请假小时" />
            </picker>
            <text>小时</text>
        </view>
        <uni-icons type="arrowright" size="20" style="margin-right:20rpx;" />
    </view>
</template>

<script>
import Bus from '@/plugins/eventBus.js';

export default {
    name: 'leaveDay',
    props: {
        value: [Object, String, Number],
        disabled: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            HoursList: [],
            form: {
                leaveDays: '0',
                leaveType: ''
            }
        };
    },
    watch: {
        form: {
            handler: function (newValue) {
                let m_num = null
                if (newValue.leaveType == 24) {
                    m_num = Number(newValue.leaveDays) + 1
                } else {
                    m_num = newValue.leaveType ? newValue.leaveDays + '.' + newValue.leaveType : newValue.leaveDays
                }
                this.$emit('selectLeaveDayItem', m_num)
            },
            deep: true
        }
    },
    created() {
        Bus.on('resetEvent', () => {
            this.form = {
                leaveDays: '0',
                leaveType: ''
            }
        })
        for (let index = 1; index <= 24; index++) {
            this.HoursList.push(index)
        }
        if (this.value) {
            this.form.leaveDays = this.value.split('.')[0]
            this.form.leaveType = this.value.split('.')[1]
        }
    },
    components: {},

    computed: {},

    methods: {
        // 请假天数输入
        onBlur() {
            var regNumber = /^(?:0|[1-9][0-9]*)$/;
            if (!regNumber.test(this.form.leaveDays)) {
                uni.showToast({
                    title: "请合理填入请假天数",
                    icon: "none",
                    duration: 2000,
                });
                this.form.leaveDays = '0'
            }
        },
        // 请假天数小时选择
        selectHours(val) {
            let index = val.detail.value + 1
            // let time = ''
            // if (index == 24) {
            //     time = Number(this.form.leaveDays) + 1
            // } else {
            //     time = this.form.leaveDays + '.' + index
            // }
            this.form.leaveType = index
            // console.log(time);
            return
            this.$emit('selectLeaveDay', time)
        }
    }
}
</script>
<style lang='less' scoped>
.uni-list-cell-db {
    display: flex;
    align-items: baseline;

    uni-input {
        width: 120rpx;
        height: 70rpx;
        border: 1rpx solid #ccc;
        border-radius: 10rpx;
        margin: 0 10rpx;
        text-align: center;
    }

    &>.uni-input {
        margin-left: 0;
    }
}
</style>