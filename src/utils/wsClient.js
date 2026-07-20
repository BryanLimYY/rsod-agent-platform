import { useUserStore } from "@/stores/user";
import { io } from "socket.io-client";

export function createWsClient() {
  const userStore = useUserStore();
  const token = userStore.token;
  const wsUrl = import.meta.env.VITE_WS_URL;
  const socket = io(wsUrl, {
    auth: { token },
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: 5,
  });

  function connect() {
    socket.connect();
  }
  function disconnect() {
    socket.disconnect();
  }
  //OFFLINE
  //socket.on("connect_error", () => {
  //  ElMessage.error("Lost connection to video detection stream");
  //});

  return { socket, connect, disconnect };
}
