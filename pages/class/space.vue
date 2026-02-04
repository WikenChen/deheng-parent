<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" title="班级空间">
        <view class="main-content" style="padding: 24rpx 30rpx;">
            <view class="main-content-top">
                <view class="white-box">
                    <view class="flex space-between index-module-head">
                        <view class="search-input">
                            <view class="search-box">
                                <uni-icons class="search-icon" type="search" size="18" color="#999"></uni-icons>
                                <input class="uni-input" confirm-type="search" placeholder="请输入搜索内容" v-model="searchData.keywords" />
                                <text class="search-text" @click="onSearchList">搜索</text>
                            </view>
                            <uni-icons class="photo" type="camera" @click="takePhoto" size="40"></uni-icons>
                        </view>
                    </view>
                </view>
            </view>
            <view class="moment-container">
                <scroll-view v-if="!isNull" @scroll="scroll" :scroll-top="scrollTop" class="index-module-list-scroll" :style="{ height: scrollHeight - 30 + 'px' }" enableBackToTop="true" scroll-y @scrolltolower="loadMore">
                    <view v-for="(item, index) in tableData" :key="item.id" class="moment-item">
                        <view class="user-info">
                            <image :src="item.photo && item.photo.length > 0 ? item.photo[0].file_path : '/static/images/defaultheader.jpg'" mode="aspectFill" class="avatar" />
                            <text class="username">{{ item.user_name }}{{ item.user_type == 1 ? '老师' : '家长' }}</text>
                        </view>
                        <view class="content">{{ item.content }}</view>
                        <view v-if="item.attachments && item.attachments.length > 0" class="image-grid">
                            <view v-for="(img, i) in item.attachments.slice(0, 9)" :key="i" class="grid-item">
                                <image class="grid-image" :src="img.file_path" mode="aspectFill" @click="previewImage(item.attachments.map(a => a.file_path), i)" />
                            </view>
                        </view>
                        <view class="action-area">
                            <view class="action-left">
                                <text class="time">{{ utils.formatTimeToChatStyle(item.create_time) }}</text>
                                <!-- 删除按钮（只能删除自己的动态） -->
                                <view class="delete-btn" @click="deleteMoment(item.id)" v-if="item.user_type == 2 && item.user_id === studentInfo.student_id">
                                    <uni-icons type="trash" size="16" color="#999"></uni-icons>
                                </view>
                            </view>
                            <view class="action-right">
                                <view class="more-btn flex align-items" @click.stop="toggleActionMenu(index)">
                                    <image src="@/static/images/pyq.png" mode="aspectFill" style="width: 60rpx;height: 36rpx" />
                                </view>
                                <view v-if="activeMenuIndex === index" class="action-panel">
                                    <view class="panel-item" @click="toggleLike(item)">
                                        <uni-icons :type="item.like_list.some(like => like.user_id === studentInfo.student_id) ? 'heart-filled' : 'heart'" :color="item.like_list.some(like => like.user_id === studentInfo.student_id) ? '#f00' : '#ffffff'" size="24" />
                                        <text>{{ item.like_list.length > 0 ? item.like_list.length : '赞' }}</text>
                                    </view>
                                    <view class="panel-item" @click="focusCommentInput(index)">
                                        <uni-icons type="chat" size="24" color="#ffffff"></uni-icons>
                                        <text>{{ item.comment_list.length > 0 ? item.comment_list.length : '评论' }}</text>
                                    </view>
                                </view>
                            </view>
                        </view>
                        <view style="background-color: #F7F7F7;padding: 22rpx;margin-top: 15rpx;" v-if="item.like_list.length > 0 || item.comment_list.length > 0">
                            <!-- 点赞列表 -->
                            <view v-if="item.like_list.length > 0" class="like-list">
                                <uni-icons type="heart" size="14" color="#5E7197"></uni-icons>
                                <text v-for="(like, i) in item.like_list" :key="like.user_id" style="color: #5E7197;">
                                    {{ like.user_name }}{{ like.user_type == 1 ? '老师' : '家长' }} <span v-if="i < item.like_list.length - 1">，</span>
                                </text>
                            </view>

                            <!-- 评论列表 -->
                            <view v-if="item.comment_list.length > 0" class="comment-list">
                                <view v-for="comment in item.comment_list" :key="comment.id" class="comment-item" @click.stop="replyComment(index, comment)" @longpress="deleteCommentConfirm(item, comment, index)">
                                    <text class="comment-user">{{ comment.user_name }}{{ comment.user_type == 1 ? '老师' : '家长' }}</text>
                                    <template v-if="comment.to_user_id">
                                        <text> 回复 </text>
                                        <text class="comment-user">{{ comment.to_user_name }}{{ comment.to_user_type == 1 ? '老师' : '家长' }}</text>
                                    </template>
                                    <text>：{{ comment.content }}</text>
                                </view>
                            </view>
                        </view>
                    </view>
                    <uni-load-more :status="loadingType == 1 ? 'loading' : loadingType == 2 ? 'noMore' : 'more'"></uni-load-more>
                </scroll-view>
                <view v-else :style="{ height: scrollHeight + 'px' }">
                    <ui-empty />
                </view>

                <!-- 优化后的评论输入框 -->
                <view class="comment-container" v-if="activeCommentId !== null">
                    <view class="comment-input-fixed">
                        <input confirm-type="search" class="comment-input-field" v-model="newComment" :placeholder="replyTarget ? '回复 ' + replyTarget.user_name + '...' : '发表评论...'" focus @click.stop @blur="onCommentBlur" @confirm="submitComment(tableData[activeCommentId].id)" />
                        <image src="@/static/images/onMsgIcon.png" mode="aspectFill" style="width: 64rpx;height: 64rpx" @click="submitComment(tableData[activeCommentId].id)" />
                    </view>
                </view>
            </view>
        </view>
    </ui-page>
</template>

<script>
import http from '@/plugins/http.js';
import utils from '@/plugins/utils.js';
import { commonMixin } from '@/plugins/mixin.js';
export default {
    mixins: [commonMixin],
    components: {},

    data() {
        return {
            utils,
            postUrl: '/parent/class/space/pager',
            activeTab: 'examine',
            activeName: 'class-group',
            fiedList: [
                {
                    label: '学生班级：',
                    key: 'grade_class_name'
                }, {
                    label: '请假时间：',
                    key: 'start_time'
                }, {
                    label: '返校时间：',
                    key: 'end_time'
                }, {
                    label: '请假类型：',
                    key: 'leave_type'
                }, {
                    label: '去向地址：',
                    key: 'address'
                }, {
                    label: '家长电话：',
                    key: 'parent_phone'
                }, {
                    label: '请假原因：',
                    key: 'leave_reason'
                }
            ],
            unconventionalIndex: 0,
            newComment: '',  // 新评论内容
            activeCommentId: null, // 当前操作的评论ID
            publishImages: [],       // 初始为空数组
            activeMenuIndex: null, // 当前展开的操作菜单索引
            replyTarget: null     // 被回复的对象
            // 移除键盘高度变量
        }
    },
    computed: {
        userInfo() {
            return this.$store.state.userInfo
        },
        studentInfo() {
            return this.$store.getters.studentInfo;
        }
    },
    mounted() {
        // 移除键盘高度监听
    },
    onLoad(options) {
        this.onSearch();
        this.initHeight('.main-content', '.main-content-top');
        if (process.env.VUE_APP_PLATFORM === 'h5') {
            document.addEventListener('click', this.closeAllPopup);
        }
    },
    onUnload() {
        if (process.env.VUE_APP_PLATFORM === 'h5') {
            document.removeEventListener('click', this.closeAllPopup);
        }
    },
    onShow() {
    },
    methods: {
        onSearchList() {
            this.tableData = []
            this.onSearch()
        },
        async deleteCommentConfirm(moment, comment, momentIndex) {
            if (moment.user_type != 2 && comment.user_type != 2) {
                return
            }
            const canDelete =
                moment.user_id === this.studentInfo.student_id ||  // 自己的动态 → 可以删任何评论
                comment.user_id === this.studentInfo.student_id    // 别人的动态 → 只能删自己的评论

            if (!canDelete) return
            uni.showModal({
                title: '提示',
                content: '确定要删除这条评论吗？',
                success: (res) => {
                    if (res.confirm) {
                        http.post('/parent/class/space/comments/delete', { id: comment.id }).then((res) => {
                            if (res.data.code == 1) {
                                this.tableData[momentIndex].comment_list =
                                    this.tableData[momentIndex].comment_list.filter(c => c.id != comment.id)
                                uni.showToast({ title: '已删除', icon: 'success' })

                            } else {
                                uni.showToast({ title: '删除失败', icon: 'none' })

                            }
                        })

                    }
                }
            })
        },
        // 点击评论时进入回复模式
        replyComment(momentIndex, comment) {
            if (comment.user_id === this.studentInfo.student_id) {
                // 如果是自己的评论 → 关闭输入框和面板
                this.activeCommentId = null;
                this.replyTarget = null;
                this.activeMenuIndex = null;
                this.newComment = '';
                return;
            }
            //  打开评论输入框时关闭操作面板
            this.activeMenuIndex = null;
            this.activeCommentId = momentIndex;
            this.replyTarget = {
                momentId: this.tableData[momentIndex].id,
                user_id: comment.user_id,
                user_name: comment.user_name,
                user_type: comment.user_type
            };
            this.newComment = '';
        },

        //   切换操作菜单
        toggleActionMenu(index) {
            this.activeMenuIndex = this.activeMenuIndex === index ? null : index;
        },

        takePhoto() {
            uni.navigateTo({
                url: '/pages/class/create-moment',
            });
        },
        getList() {
            return http.post(this.postUrl, this.searchData).then(res => {
                return res.data
            })
        },
        // 删除动态
        deleteMoment(id) {
            uni.showModal({
                title: '提示',
                content: '确定删除这条动态吗？',
                success: res => {
                    if (res.confirm) {
                        http.post('/parent/class/space/delete', { id }).then((res) => {
                            if (res.data.code == 1) {
                                uni.showToast({ title: '已删除', icon: 'success' })
                                this.tableData = this.tableData.filter(item => item.id !== id)
                            } else {
                                uni.showToast({ title: '删除失败', icon: 'none' })

                            }
                        })
                    }
                }
            })
        },
        async toggleLike(item) {
            const hasLiked = item.like_list.some(like => like.user_id === this.studentInfo.student_id)
            const spaceId = item.id
            try {
                if (hasLiked) {
                    // 取消点赞
                    await http.post('/parent/class/space/likes/unlike', { space_id: spaceId })
                    item.like_list = item.like_list.filter(like => like.user_id !== this.studentInfo.student_id)

                } else {
                    // 点赞
                    const { data } = await http.post('/parent/class/space/likes/create', { space_id: spaceId })
                    item.like_list.push(data.data)
                }
                this.activeMenuIndex = null
            } catch (e) {
                uni.showToast({ title: '操作失败，请重试', icon: 'none' })
            }
        },
        focusCommentInput(index, comment = null) {
            // 打开评论输入框 → 关闭点赞/评论面板
            this.activeMenuIndex = null
            this.activeCommentId = index;
            this.replyTarget = comment
                ? {
                    momentId: this.tableData[index].id,
                    user_id: comment.user_id,
                    user_name: comment.user_name
                }
                : null;
            this.newComment = ''
        },

        closeAllPopup(e) {
            const clickCommentInput = e.target.closest('.comment-input-field');
            const clickPanelItem = e.target.closest('.panel-item');
            const clickMoreBtn = e.target.closest('.more-btn');
            if (!clickCommentInput && !clickPanelItem && !clickMoreBtn) {
                this.activeCommentId = null;   // 收起评论输入框
                this.activeMenuIndex = null;   // 收起操作面板
                this.newComment = '';
            }
        },

        async submitComment(momentId) {
            if (!this.newComment.trim()) return
            const moment = this.tableData.find(item => item.id === momentId)
            if (!moment) return
            try {
                const params = {
                    space_id: moment.id,
                    content: this.newComment,
                    to_user_id: this.replyTarget ? this.replyTarget.user_id : 0,
                    to_user_name: this.replyTarget ? this.replyTarget.user_name : '',
                    to_user_type: this.replyTarget ? this.replyTarget.user_type || 0 : 0
                }
                const res = await http.post('/parent/class/space/comments/create', params)
                if (res.data.code == 1) {
                    const newComment = res.data.data
                    moment.comment_list.push(newComment)
                    this.newComment = ''
                    this.activeCommentId = null
                    this.replyTarget = null
                } else {
                    uni.showToast({ title: '评论失败', icon: 'none' })
                }
            } catch (e) {
                console.error('评论失败', e)
                uni.showToast({ title: '评论失败，请重试', icon: 'none' })
            }
        },

        // 输入框失去焦点时处理
        onCommentBlur() {
            // 延迟关闭，避免点击发送按钮时误关闭
            setTimeout(() => {
                // 如果输入框为空则关闭
                if (!this.newComment.trim()) {
                    this.activeCommentId = null;
                    this.replyTarget = null;
                }
            }, 300);
        },

        previewImage(imgs, index) {
            uni.previewImage({
                urls: imgs,
                current: index
            })
        },
    }
}
</script>
<style lang="less" scoped>
view {
    line-height: 1.8;
}

.search-input {
    width: 100%;
    height: 88rpx;
    background: #ffffff;
    border-radius: 10rpx;
    display: flex;
    align-items: center;
    padding: 0 20rpx;
    box-sizing: border-box;

    .search-box {
        flex: 1;
        height: 64rpx;
        background: #eff0f4;
        border-radius: 32rpx;
        display: flex;
        align-items: center;
        padding: 0 20rpx;
        box-sizing: border-box;
        position: relative;
    }

    .search-icon {
        margin-right: 10rpx;
    }

    .uni-input {
        flex: 1;
        font-size: 28rpx;
    }

    .search-text {
        margin-left: 10rpx;
        font-weight: 400;
        font-size: 28rpx;
        color: #0f8bff;
        white-space: nowrap;
        position: absolute;
        right: 20rpx;
    }

    .photo {
        margin-left: 20rpx;
    }
}

.moment-container {
    .search-bar {
        padding: 10rpx 0;
    }

    .publish-btn {
        display: flex;
        align-items: center;
        background: #1989fa;
        color: #fff;
        padding: 15rpx 20rpx;
        border-radius: 50rpx;
        margin-bottom: 20rpx;

        text {
            margin-left: 10rpx;
        }
    }

    .moment-item {
        margin-bottom: 20rpx;
        background: #ffffff;
        border-radius: 10rpx;
        width: 100%;
        padding: 16rpx;

        .user-info {
            display: flex;
            align-items: center;
            position: relative;

            .avatar {
                width: 71rpx;
                height: 72rpx;
                background: #d0d6db;
                border-radius: 10rpx;
                margin-right: 28rpx;
            }

            .username {
                font-weight: 500;
                font-size: 30rpx;
                color: #4e648f;
            }

            .time {
                color: #999;
                font-size: 24rpx;
                margin-left: 15rpx;
            }

            .delete-btn {
                position: absolute;
                right: 0;
            }
        }

        .content {
            margin: 15rpx 0;
            font-weight: 400;
            font-size: 28rpx;
            color: #2c3337;
            line-height: 1.6;
            background: #ffffff;
        }

        /* 九宫格图片 */
        .image-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 10px;
            /* 控制间距 */
            margin: 15rpx 0;

            .grid-item {
                position: relative;
                aspect-ratio: 1;
                border-radius: 8rpx;
                overflow: hidden;

                .grid-image {
                    width: 100%;
                    height: 100%;
                }

                .image-count {
                    position: absolute;
                    right: 5px;
                    bottom: 5px;
                    background: rgba(0, 0, 0, 0.6);
                    color: #fff;
                    padding: 2px 8px;
                    border-radius: 10px;
                    font-size: 12px;
                }
            }
        }

        .grid-image {
            width: 100%;
            height: 200rpx;
            border-radius: 8rpx;
        }

        /* 操作区域 */
        .action-area {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 15rpx;
            padding-top: 15rpx;
            border-top: 1rpx solid #f5f5f5;
            position: relative;

            /* 左侧区域 */
            .action-left {
                display: flex;
                align-items: center;

                .time {
                    color: #999;
                    font-size: 24rpx;
                    margin-right: 15rpx;
                }

                .delete-btn {
                    padding: 5rpx;
                }
            }

            /* 右侧区域 */
            .action-right {
                position: relative;

                .more-btn {
                    padding: 5rpx 10rpx;
                }

                /* 操作面板 */
                .action-panel {
                    position: absolute;
                    right: 40px;
                    bottom: -10px;
                    background: #4c4c4c;
                    border-radius: 4rpx;
                    display: flex;
                    z-index: 10;

                    .panel-item {
                        padding: 0 24rpx;
                        display: flex;
                        align-items: center;
                        width: 180rpx;

                        text {
                            margin-left: 8rpx;
                            font-size: 28rpx;
                            color: #ffffff;
                        }

                        &:active {
                            // opacity: 0.6;
                        }
                    }

                    /* 小箭头 */
                    &::after {
                        content: '';
                        position: absolute;
                        right: 10rpx;
                        bottom: -16rpx;
                        border-width: 8rpx;
                        border-style: solid;
                        border-color: #fff transparent transparent transparent;
                    }
                }
            }
        }

        .action-bar {
            display: flex;
            margin-top: 20rpx;
            padding-top: 15rpx;
            border-top: 1rpx solid #eee;

            >view {
                display: flex;
                align-items: center;
                margin-right: 30rpx;

                text {
                    margin-left: 8rpx;
                    color: #666;
                }
            }
        }

        .comment-box {
            background: #f7f7f7;
            border-radius: 8rpx;
            padding: 10rpx 20rpx;
            margin-top: 10rpx;
        }

        .like-list {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            font-size: 26rpx;
            color: #576b95;

            .like-user {
                margin-left: 6rpx;
            }
        }

        .divider {
            height: 1px;
            background: #e0e0e0;
            margin: 10rpx 0;
        }

        .comment-list {
            .comment-item {
                font-size: 26rpx;
                color: #333;
                margin: 6rpx 0;
                position: relative;
                padding-right: 40rpx; // 给删除按钮留空间

                .comment-user {
                    color: #576b95;
                }

                .delete-comment {
                    position: absolute;
                    right: 0;
                    top: 0;
                }
            }
        }
    }

    /* 评论输入框样式优化 */
    .comment-container {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        padding: 10rpx 40rpx;
        background: #fff;
        border-top: 1rpx solid #eee;
        z-index: 999;
        /* 硬件加速，解决闪烁问题 */
        transform: translateZ(0);
    }

    .comment-input-fixed {
        display: flex;
        align-items: center;
        width: 100%;
    }

    .comment-input-field {
        flex: 1;
        height: 60rpx;
        background: #f5f5f5;
        border-radius: 30rpx;
        padding: 0 20rpx;
        font-size: 28rpx;
        margin-right: 16rpx;
    }
}
</style>