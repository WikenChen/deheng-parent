<template>
    <uni-group :title="title" top="20">
        <view v-if="listData.length">
            <template v-if="type == 'log'">
                <uni-card class="time-line-card" :title="process.full_name" :extra="statusName(process)"
                    v-for="(process, processIndex) in listData" :key="processIndex">
                    <view>时间:{{ process.update_time }}</view>
                    <view v-if="process.remark">备注:{{ process.remark }}</view>
                    <view v-if="process.approval_sign" style="display: flex;justify-content: flex-end;">
                        <image :src="process.approval_sign" style="width: 60px;height: 30px;" />
                    </view>
                </uni-card>
            </template>
            <template v-if="type == 'history'">
                <uni-card class="time-line-card" :title="process.current_uname" :extra="process.type == 1 ?
                    process.status_text : '备注'" v-for="(process, processIndex) in listData" :key="processIndex">
                    <view>时间:{{ process.update_time }}</view>
                    <view v-if="process.remark">备注:{{ process.remark }}</view>
                    <view class="download-main">
                        <view v-if="process.attachments.length">
                            附件:
                            <view v-for="(item, key) in process.attachments" :key="key">
                                <ui-download :downloadObj="item"></ui-download>
                            </view>
                        </view>
                    </view>
                </uni-card>
            </template>
        </view>
        <view v-else style="text-align: center;">暂无记录</view>
    </uni-group>
</template>

<script>
export default {
    name: '',
    props: {
        title: {
            type: String,
            default: ''
        },
        type: {
            type: String,
            default: ''
        },
        listData: {
            type: Array,
            default: []
        }
    },
    data() {
        return {}
    },
    computed: {
        statusName() {
            return item => {
                if (item['approval_type'] === 2) return '审批状态: 留言';
                if (item['approval_status'] === 2) return '审批状态: 同意';
                if (item['approval_status'] === -2) return '审批状态: 不同意';
            };
        }
    },
    mounted() {
    },
    methods: {

    }
}
</script>

<style lang="less" scoped></style>