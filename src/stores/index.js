import { createPinia } from "pinia";

const pinia = createPinia();

export * from "./agent";
export * from "./alert";
export * from "./camera";
export * from "./detection";
export * from "./user";

export default pinia;
