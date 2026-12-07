export type ActionKey =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'jump'
  | 'action'
  | 'meow'
  | 'carry'
  | 'restart'
  | 'checkpoint';

const KEY_MAP: Record<string, ActionKey[]> = {
  ArrowLeft: ['left'],
  KeyA: ['left'],
  ArrowRight: ['right'],
  KeyD: ['right'],
  ArrowUp: ['up', 'jump'],
  KeyW: ['up', 'jump'],
  Space: ['jump'],
  ArrowDown: ['down'],
  KeyS: ['down'],
  ShiftLeft: ['action'],
  ShiftRight: ['action'],
  KeyJ: ['action'],
  KeyX: ['action'],
  KeyE: ['meow'],
  KeyK: ['meow'],
  KeyF: ['carry'],
  KeyC: ['carry'],
  KeyG: ['carry'],
  KeyR: ['restart'],
  KeyT: ['checkpoint'],
  Backspace: ['checkpoint'],
};

export class InputManager {
  private heldCodes = new Set<string>();
  private prevActions = new Set<ActionKey>();
  private currActions = new Set<ActionKey>();

  constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (KEY_MAP[e.code]) {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace'].includes(e.code)) {
        e.preventDefault();
      }
      this.heldCodes.add(e.code);
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.heldCodes.delete(e.code);
  };

  private onBlur = (): void => {
    this.heldCodes.clear();
  };

  public update(): void {
    this.prevActions = new Set(this.currActions);
    this.currActions.clear();
    for (const code of this.heldCodes) {
      const mapped = KEY_MAP[code];
      if (mapped) {
        for (const act of mapped) {
          this.currActions.add(act);
        }
      }
    }
  }

  public isHeld(action: ActionKey): boolean {
    return this.currActions.has(action);
  }

  public isJustPressed(action: ActionKey): boolean {
    return this.currActions.has(action) && !this.prevActions.has(action);
  }

  public isJustReleased(action: ActionKey): boolean {
    return !this.currActions.has(action) && this.prevActions.has(action);
  }

  public clear(): void {
    this.heldCodes.clear();
    this.prevActions.clear();
    this.currActions.clear();
  }

  public destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
  }
}
