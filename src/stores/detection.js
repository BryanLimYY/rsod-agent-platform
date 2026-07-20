import { defineStore } from "pinia";
export const useDetectionStore = defineStore("detection", {
  state: () => ({
    frameUrl: "",
    objectList: [],
    confidenceThreshold: 0.5,
  }),
  actions: {
    setFrame(url) {
      this.frameUrl = url;
    },
    setObjects(list) {
      this.objectList = list.filter(
        (item) => item.confidence >= this.confidenceThreshold,
      );
    },
    setThreshold(val) {
      this.confidenceThreshold = val;
    },
  },
});
