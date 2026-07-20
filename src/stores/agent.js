import { defineStore } from "pinia";

export const useAgentStore = defineStore("agent", {
  state: () => ({
    messages: [],
    isLoading: false,
    abortController: null,
    currentSessionId: "",
  }),
  actions: {
    addMessage(payload) {
      this.messages.push({
        id: Date.now() + Math.random(),
        role: payload.role,
        content: payload.content || "",
        image: payload.image || null,
        imagePreview: payload.imagePreview || null,
        images: payload.images || [],
        videoUrl: payload.videoUrl || null,
        loading: payload.loading || false,
        error: payload.error || false,
        toolCalls: payload.toolCalls || [],
        detectionResult: payload.detectionResult || null,
        knowledgeSources: payload.knowledgeSources || [],
        hasKnowledge: payload.hasKnowledge ?? null,
        agentChain: payload.agentChain || [],
      });
    },
    updateLastAssistantMessage(text) {
      const last = this.messages[this.messages.length - 1];
      if (last && last.role === "assistant") {
        last.content = text;
      }
    },
    setLoading(status) {
      this.isLoading = status;
    },
    abort() {
      if (this.abortController) {
        this.abortController.abort();
        this.abortController = null;
      }
    },
    clearMessages() {
      this.messages = [];
    },
    setSessionId(id) {
      this.currentSessionId = id;
    },
  },
});
