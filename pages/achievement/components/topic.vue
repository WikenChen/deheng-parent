<template>
    <view class="topic">
        <view class="piece">
            <view class="title">题目</view>
            <block v-if="topicData && topicData.content">
                <div class="html-box over-auto" v-html="topicData.content"></div>
                <block v-if="topicData && [1, 2].includes(topicData.question_type)">
                    <view v-for="(el, i) in topicData.options" :key="el" class="flex-box">
                        <text>{{ optionsTitle[i] || i }}：</text>
                        <div class="answer-option over-auto" v-html="el"></div>
                    </view>
                </block>
            </block>
            <view v-else>暂无</view>
        </view>
        <view class="piece">
            <view class="title">我的答案</view>
            <block v-if="topicData && [1, 2].includes(topicData.question_type)">
                <view>{{ topicData.myanswer || '未涂' }}</view>
            </block>
            <block v-else-if="topicData && topicData.imgList && topicData.imgList.length">
                <img v-for="item in topicData.imgList" :key="item" :src="item" alt="" style="width: 100%;">
            </block>
            <view v-else>暂无</view>
        </view>
        <view class="piece">
            <view class="title">正确答案</view>
            <div class="over-auto" v-html="topicData.display_answer" v-if="topicData && topicData.display_answer"></div>
            <view v-else>暂无</view>
        </view>
        <view class="piece">
            <view class="title">试题解析</view>
            <div class="over-auto" v-html="topicData.analyse" v-if="topicData && topicData.analyse"></div>
            <view v-else>暂无</view>
        </view>
        <view class="piece">
            <view class="title">知识点</view>
            <block v-if="topicData && topicData.knowledges && topicData.knowledges.length">
                <view v-for="item in topicData.knowledges" :key="item.id">{{ item.name }}</view>
            </block>
            <view v-else>暂无</view>
        </view>
    </view>
</template>

<script>
export default {
    props: {
        topicData: {
            type: Object,
            default: () => { }
        }
    },
    data() {
        return {
            optionsTitle: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
        }
    }
}
</script>


<style scoped lang="scss">
.topic {
    padding: 20rpx 30rpx;
    box-sizing: border-box;

    .piece {
        margin-bottom: 40rpx;

        .flex-box {
            display: flex;
            align-items: center;

            .answer-option {
                flex: 1;
            }
        }

        &:last-child {
            margin-bottom: 0;
        }
    }

    .over-auto {
        overflow-x: auto;
    }
}
</style>
<style>
@import '../style/style.css';
</style>