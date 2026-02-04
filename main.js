import App from './App'
import store from './store';
import appPath from './plugins/app-path.js';

// #ifdef H5
import wx from './plugins/wx-jssdk/jxsdk-export.js';
// #endif

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
Vue.config.productionTip = false
App.mpType = 'app'
const app = new Vue({
  ...App
})
app.$mount()
// #endif

// #ifdef VUE3
import { createSSRApp } from 'vue'
export function createApp() {
  const app = createSSRApp(App);

  app.config.globalProperties.$store = store;
  app.config.globalProperties.$path = appPath;
  // #ifdef H5
  app.config.globalProperties.$wx = wx;
  // #endif

  return {
    app,
    store
  }
}
// #endif