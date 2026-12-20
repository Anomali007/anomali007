export type SketchKind = "iso";

/** Shared control for step-through stories: React owns it, the sketch reads it. */
export type Ctl = {
  beat: number;
  /** Milliseconds of idle left after a manual step before autoplay resumes. */
  holdMs: number;
  /** True while the pointer or focus is on the story (autoplay waits). */
  paused: boolean;
  onBeat?: (n: number) => void;
  /** Fired when the story wraps from its last step back to the first. */
  onLoop?: () => void;
  /** Fired when autoplay starts or stops, so the progress bar can follow. */
  onPlaying?: (playing: boolean) => void;
  redraw?: () => void;
};

export type Env = {
  /** True when the visitor asked for reduced motion: draw one still frame. */
  reduced: boolean;
  /** True on phone-width screens: fewer particles, lighter effects. */
  mobile: boolean;
  /** Pointer position in page-client coordinates, or null when unknown. */
  pointer: { x: number; y: number } | null;
  /** True while the pointer is over the host element. */
  hover: boolean;
  /** Unconsumed clicks in host-local coordinates; a sketch drains this. */
  clicks: { x: number; y: number }[];
  /** The host element, for converting pointer and scroll to local space. */
  el: HTMLElement;
  /** Which isometric diagram to draw (kind "iso"). */
  diagram?: string;
  /** Skip the assembly animation (used when a sketch is re-created). */
  assembled?: boolean;
  /** Drag-driven camera offsets for isometric scenes. */
  cam: { yaw: number; tilt: number };
  dragging: boolean;
  /** Story control (kind "iso" with beats). */
  ctl?: Ctl;
};

import { iso } from "./iso";

export const sketches = { iso };
