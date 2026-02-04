<template>
    <view class="uni-list-cell">
        <view class="uni-list-cell-db">
            <picker :range="pickList" @change="changePick">
                <input :style="disabled ? 'pointer-events: none' : ''" :disabled="disabled" class="uni-input" v-model="leaveType" readonly placeholder="请选择请假类型" />
            </picker>
        </view>
        <uni-icons type="arrowright" size="20" style="margin-right:20rpx;" />
    </view>
</template>

<script>
import http from '@/plugins/http.js';
import * as attendanceApi from '@/plugins/api/attendance.js';

export default {
    props: {
        value: [Object, String],
        disabled: {
            type: Boolean,
            default: false
        },
        childEvent: [Object, String]
    },
    data() {
        return {
            pickList: [],
            pickId: [],
            leaveType: '',
        }
    },
    mounted() {
        this.getRepairTypeList();
        this.leaveType = this.value
    },
    watch: {
        leaveType: {
            handler: function (newValue) {
                this.$emit('input', newValue);
            },
            deep: true
        },
        value() {
            this.leaveType = this.value
        }
    },
    methods: {

        getRepairTypeList() {
            // 常规请假类型
            if (this.childEvent == 'leaveEvent') {
                http.postByToken('/parent/oa/setting/school', {}).then(res => {
                    if (res.data.data.kaoqin_holidays !== '[]') {
                        var _arr = []
                        _arr = JSON.parse(res.data.data.kaoqin_holidays);
                        _arr.forEach((item, index) => {
                            this.pickList.push(item.kaoqin_holidays_name)
                        })
                    } else {
                        this.pickList = ['暂无类型'];
                    }
                })
            } else {
                // 学生请假类型
                attendanceApi.getConfigList({ name: 'student_leave_type' }).then(res => {
                    if (res.data.data !== '[]') {
                        var _arr = JSON.parse(res.data.data.filter(i => i.name == 'student_leave_type')[0].value)
                        _arr.forEach((item, index) => {
                            this.pickList.push(item.name)
                        })
                    } else {
                        this.pickList = ['暂无类型'];
                    }
                })
            }

        },

        changePick(e) {
            let index = e.detail.value;
            this.leaveType = this.pickList[index]
            this.$emit('changePick', this.pickList[index])
            console.log(this.pickList[index])
        },


    }
}
</script>

<style lang="scss" scoped="scoped">
.goods-container {
    width: 100%;

    .goods-list:not(:first-child) {
        margin-top: 20px;
    }

    .goods-list {
        display: flex;
        align-items: center;

        .goods-position {
            width: 100%;
            display: flex;
            justify-content: flex-start;

            .goods-title {
                width: 100px;
                display: flex;
                align-items: center;
                justify-content: flex-end;
                padding-right: 20px;
                box-sizing: border-box;
            }

            .goods-items {
                width: calc(100% - 100px);
                clear: both;

                .goods-number-pub:not(:first-child) {
                    margin-top: 5px;
                }

                .goods-number-pub {
                    display: flex;
                    justify-content: flex-start;

                    .goods-number-title {
                        margin-right: 5px;
                        width: 70px;
                        word-break: break-word;
                    }

                    .goods-number-delete {
                        margin-left: 10px;
                    }
                }

                .goods-item {
                    margin-top: 5px;
                    float: left;
                    width: 66px;
                    text-align: left;
                    cursor: pointer;

                    &:hover {
                        color: #66b1ff;
                    }
                }
            }
        }
    }
}
</style>
