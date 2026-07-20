import { defineStore } from "pinia";
export const useCameraStore = defineStore("camera", {
  state: () => ({
    cameraList: [],
    activeCameraId: null,
    wsConnected: false,
  }),
  actions: {
    setList(list) {
      this.cameraList = list;
    },
    setActive(id) {
      this.activeCameraId = id;
    },
    setWsStatus(status) {
      this.wsConnected = status;
    },
  },
});
