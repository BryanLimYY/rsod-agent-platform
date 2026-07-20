import { defineStore } from "pinia";
export const useAlertStore = defineStore("alert", {
  state: () => ({
    activeAlerts: [],
    alertHistory: [],
  }),
  actions: {
    addAlert(item) {
      this.activeAlerts.push(item);
      this.alertHistory.push(item);
    },
    clearActive() {
      this.activeAlerts = [];
    },
  },
});
