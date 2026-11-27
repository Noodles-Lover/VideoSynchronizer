import { reactive } from 'vue';
const bus = reactive(new Map());

export const eventBus = {
  emit(event, ...args) {
    if (bus.has(event)) {
      // 单个回调异常不应阻断后续回调
      bus.get(event).forEach(callback => {
        try {
          callback(...args);
        } catch (e) {
          console.error(`Error in eventBus handler for "${event}":`, e);
        }
      });
    }
  },
  on(event, callback) {
    if (!bus.has(event)) {
      bus.set(event, []);
    }
    bus.get(event).push(callback);
  },
  off(event, callback) {
    if (bus.has(event)) {
      const callbacks = bus.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }
};
