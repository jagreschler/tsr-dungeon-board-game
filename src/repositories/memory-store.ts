export class MemoryStore {
  private readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    const value = this.values.get(key);
    if (value === undefined) {
      return null;
    }
    return value;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }
}
