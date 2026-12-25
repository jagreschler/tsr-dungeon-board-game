export const EVENT_DATA_STORES_RESET = "DataStoresReset";

export class DataStoresReset extends Event {
  static readonly eventName = EVENT_DATA_STORES_RESET;

  constructor() {
    super(DataStoresReset.eventName);
  }
}
