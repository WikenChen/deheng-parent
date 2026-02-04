<template>
    <!-- 图书借阅 -->
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" title="智慧阅读">
        <ui-new-tab :tabs="tabs" v-model="activeName" @onChange="onTab"></ui-new-tab>
        <view class="p20">
            <scroll-view v-if="tableData.length" :style="{ height: 'calc(100vh - ' + (absenceTabHeight + 56) + 'px)' }" scroll-y="true" @scroll="scroll" :scroll-top="scrollTop" @scrolltolower="loadMore">
                <view class="list-page-container">
                    <ListItem v-for="(item, index) in tableData" :item="item" :key="index" />
                </view>
                <uni-load-more :status="loadingType == 1 ? 'loading' : loadingType == 2 ? 'noMore' : 'more'"></uni-load-more>
            </scroll-view>
            <ui-empty v-else></ui-empty>
            <LibraryFooter slot="footer"></LibraryFooter>
        </view>
    </ui-page>
</template>

<script>
import { commonMixin } from '@/plugins/mixin.js';
import utils from '@/plugins/utils.js';
import ListItem from './components/list-item.vue';
import LibraryFooter from './components/library-footer.vue';

export default {
    components: { ListItem, LibraryFooter },
    mixins: [commonMixin],
    data() {
        return {
            postUrl: '/parent/library/book/borrow/pager',
            tabs: [
                {
                    name: '未归还',
                    active: 0
                },
                {
                    name: '已归还',
                    active: 2
                }
            ],
            activeName: 0,
            absenceTabHeight: 0
        }
    },
    mounted() {
        utils.getLabelData.call(this, '.absence-tab').then(res => { //ui-new-tab 高度
            this.absenceTabHeight = Math.ceil(res.height)
        })
    },
    onLoad() {
        this.searchData.status = this.activeName;
        this.getData();
    },

    methods: {
        onTab(active) {
            this.listData = []
            this.searchData.page = 1
            this.searchData.status = active
            this.getData()
        },

    }
}
</script>
