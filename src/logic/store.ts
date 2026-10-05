type Listener = () => void;
type Patch<S> = Partial<S> | ((prev: S) => Partial<S>);

/**
 * Minimal class-based store with synchronous `setState` semantics:
 * `this.state` reflects every patch immediately, and subscribers are
 * notified so React re-renders.
 */
export abstract class Store<S extends object> {
  abstract state: S;
  private listeners = new Set<Listener>();
  private version = 0;

  setState(update: Patch<S>) {
    const patch = typeof update === 'function' ? update(this.state) : update;
    this.state = { ...this.state, ...patch };
    this.version++;
    this.listeners.forEach((l) => l());
  }

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getVersion = () => this.version;
}
