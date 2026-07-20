import { defineStore } from "pinia";

export const useUserStore = defineStore("user", {
  state: () => ({
    token: "",
    user: null,
  }),
  actions: {
    loadStorage() {
      // Старый: localStorage.getItem("adas_token")
      const token = localStorage.getItem("rsod_token");
      const user = localStorage.getItem("rsod_user");
      if (token) this.token = token;
      if (user) this.user = JSON.parse(user);
    },
    logout() {
      this.token = "";
      this.user = null;
      // Очищаем новые ключи из локального хранилища
      localStorage.removeItem("rsod_token");
      localStorage.removeItem("rsod_user");
    },
  },
});
