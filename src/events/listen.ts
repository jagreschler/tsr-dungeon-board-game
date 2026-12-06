type EventClass<T extends Event> = Function & {
  eventName: string;
  prototype: T;
};

export function listen<T extends Event>(
  target: EventTarget,
  eventClass: EventClass<T>,
  onEvent: (event: T) => void,
): void {
  target.addEventListener(eventClass.eventName, (event) => {
    if (eventIs(event, eventClass) === false) {
      return;
    }
    onEvent(event);
  });
}

function eventIs<T extends Event>(
  event: Event,
  eventClass: EventClass<T>,
): event is T {
  return event instanceof eventClass;
}
