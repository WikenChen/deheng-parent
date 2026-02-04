<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" title="发表心得">
        <view class="uni-pl-5 uni-pr-5 p20">
            <view class="app-card ph20 pb20">
                <uni-forms ref="form" :rules="rules" :modelValue="form" :border="true">
                    <uni-forms-item label="书名" name="name" required>
                        <uni-easyinput v-model="form.name" placeholder="请填写书名"></uni-easyinput>
                    </uni-forms-item>
                    <uni-forms-item label="作者" name="author" required>
                        <uni-easyinput v-model="form.author" placeholder="请填写作者"></uni-easyinput>
                    </uni-forms-item>
                    <uni-forms-item label="出版社" name="publisher" required>
                        <uni-easyinput v-model="form.publisher" placeholder="请填写出版社"></uni-easyinput>
                    </uni-forms-item>
                    <uni-forms-item label="阅读时间" name="read_time" required>
                        <!-- <uni-datetime-picker v-model="form.read_time" :end="nowTime" returnType="datetime" placeholder="请选择阅读时间" /> -->
                        <ui-date-picker :value="form.read_time" :precision="5" @on-change="onEndDateChange" style="line-height: 72rpx;" />
                    </uni-forms-item>
                    <uni-forms-item label="共享">
                        <checkbox-group @change="onShare" style="line-height: 72rpx;">
                            <checkbox value="1" style="transform:scale(0.7)"></checkbox>
                        </checkbox-group>
                    </uni-forms-item>
                    <uni-forms-item label="您的心得" labelPosition="top" name="content" required>
                        <uni-easyinput type="textarea" v-model="form.content" placeholder="在这里写下您的阅读心得吧！"></uni-easyinput>
                    </uni-forms-item>
                    <upload-file :fileList="form.attachments" @handleUpload="handleUploadRes" @handleDelted="handleDelted"></upload-file>
                </uni-forms>
            </view>
        </view>
        <view class="app-footer flex-column-footer" slot="footer">
            <view class="app-footer-item" @click="onCancel">取消</view>
            <view class="app-footer-item app-footer-item--primary" @click="onSubmit">确定</view>
        </view>
    </ui-page>
</template>

<script>
import * as api from '@/plugins/api/library.js';
import utils from '@/plugins/utils.js';
export default {
    data() {
        return {
            form: {
                name: '',
                author: '',
                publisher: '',
                read_time: '',
                content: '',
                attachments: []
            },
            nowTime: utils.formatDate(),
            rules: {
                content: {
                    rules: [{
                        required: true,
                        errorMessage: '请填写心得'
                    }]
                },
                name: {
                    rules: [{
                        required: true,
                        errorMessage: '请填写书名'
                    }]
                },
                author: {
                    rules: [{
                        required: true,
                        errorMessage: '请填写作者'
                    }]
                },
                publisher: {
                    rules: [{
                        required: true,
                        errorMessage: '请填写出版社'
                    }]
                },
                read_time: {
                    rules: [{
                        required: true,
                        errorMessage: '请选择阅读时间'
                    }]
                }
            },
        }
    },
    onLoad(query) {
        if (query.id) {
            this.form.borrow_book_id = query.id;
            this.getDetail();
        }
    },
    methods: {
        async getDetail() {
            const { data } = await api.getBorrowDetail({
                id: this.form.borrow_book_id
            });
            if (Object.keys(data.data).length > 0) {
                this.form.name = data.data.book_name;
                this.form.author = data.data.book_author;
                this.form.publisher = data.data.book_publisher;
            }
            this.$forceUpdate()
        },
        onCancel() {
            uni.redirectTo({
                url: './inspiration'
            })
        },
        onShare(e) {
            let values = e.detail.value;
            this.form.is_share = values.length > 0 ? 1 : 0;
        },
        onSubmit() {
            this.$refs.form.validate().then(async (res) => {
                // var [flag, message] = await this.$refs.uploadFile.onUpload();
                // if (!flag) {
                //     uni.showToast({
                //         title: message,
                //         duration: 1500,
                //         icon: 'none'
                //     });
                //     return;
                // }
                const { data } = await api.save({
                    ...this.form
                });
                uni.showToast({
                    title: data.message,
                    duration: 1500,
                    icon: 'none'
                });
                if (data.code == 1) {
                    setTimeout(() => {
                        this.onCancel()
                    }, 2500);
                }
            }).catch(err => {
                console.log('表单错误信息：', err);
            })
        },
        handleUploadRes(file) {
            this.form.attachments.push(file);
        },
        handleDelted(path) {
            const i = this.form.attachments.findIndex(el => el.file_path === path);
            if (i >= 0) {
                this.form.attachments.splice(i, 1);
            }
        },
        onEndDateChange(v) {
            this.form.read_time = v;
        }
    },
}
</script>

<style lang="scss" scoped></style>
