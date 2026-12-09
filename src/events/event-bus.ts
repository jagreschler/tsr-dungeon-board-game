export class EventBus extends EventTarget {
  publish(event: Event): void {
    this.dispatchEvent(event);
  }
}
