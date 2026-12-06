type EventClass<T extends Event> = Function & {
  eventName: string;
  prototype: T;
};

export function listen<T extends Event>(
  target: EventTarget,
  eventClass: EventClass<T>,
  onEvent: (event: T) => void,
  options?: { once?: boolean },
): () => void {
  const onRawEvent = (event: Event): void => {
    if (eventIs(event, eventClass) === false) {
      return;
    }
    onEvent(event);
  };
  target.addEventListener(eventClass.eventName, onRawEvent, options);
  return () => {
    target.removeEventListener(eventClass.eventName, onRawEvent);
  };
}

function eventIs<T extends Event>(
  event: Event,
  eventClass: EventClass<T>,
): event is T {
  return event instanceof eventClass;
}
