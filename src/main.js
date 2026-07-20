import "@/assets/styles/global.scss";
import router from "@/router";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import { createPinia } from "pinia";
import { createApp } from "vue";
import App from "./App.vue";

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);
app.use(ElementPlus);

app.mount("#app");

//F12 Apps
//adas-token KEY
//test-token-offline-roboflow VALUE
