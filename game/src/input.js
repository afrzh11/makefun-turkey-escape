// Keyboard and mouse: jump/flap, steer, sprint, pause, restart, mute.
export class Input {
  constructor() {
    this.left = false;
    this.right = false;
    this.sprint = false;
    this.jumpQueued = false;
    this.jumpHeld = false;
    this.anyKey = false;
    this.onFirstGesture = null;
    this.handlers = [];
  }

  attach(canvas) {
    const key = (e) => {
      const code = e.code;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) e.preventDefault();
      this.anyKey = true;
      if (this.onFirstGesture) { this.onFirstGesture(); this.onFirstGesture = null; }
      if (code === 'ArrowLeft' || code === 'KeyA') this.left = true;
      if (code === 'ArrowRight' || code === 'KeyD') this.right = true;
      if (code === 'ShiftLeft' || code === 'ShiftRight') this.sprint = true;
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        if (!e.repeat) this.jumpQueued = true;
        this.jumpHeld = true;
      }
    };
    const keyUp = (e) => {
      const code = e.code;
      if (code === 'ArrowLeft' || code === 'KeyA') this.left = false;
      if (code === 'ArrowRight' || code === 'KeyD') this.right = false;
      if (code === 'ShiftLeft' || code === 'ShiftRight') this.sprint = false;
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') this.jumpHeld = false;
    };
    const down = (e) => {
      e.preventDefault();
      this.anyKey = true;
      if (this.onFirstGesture) { this.onFirstGesture(); this.onFirstGesture = null; }
      this.jumpQueued = true;
      this.jumpHeld = true;
    };
    const up = () => { this.jumpHeld = false; };
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', keyUp);
    canvas.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    this.handlers = [() => window.removeEventListener('keydown', key), () => window.removeEventListener('keyup', keyUp)];
  }

  /** -1, 0 or 1: which way the player is steering this frame. */
  steer() {
    return (this.right ? 1 : 0) - (this.left ? 1 : 0);
  }

  /** Consume one queued jump, if any. */
  takeJump() {
    const j = this.jumpQueued;
    this.jumpQueued = false;
    return j;
  }
}
