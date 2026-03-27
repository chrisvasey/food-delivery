type EventListener = (data: unknown) => void;

class EventBus {
  private listeners: Map<string, Set<EventListener>> = new Map();

  on(event: string, listener: EventListener) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);
    return () => this.off(event, listener);
  }

  off(event: string, listener: EventListener) {
    this.listeners.get(event)?.delete(listener);
  }

  emit(event: string, data: unknown) {
    this.listeners.get(event)?.forEach((fn) => fn(data));
    this.listeners.get("*")?.forEach((fn) => fn({ event, data }));
  }
}

export const eventBus = new EventBus();
