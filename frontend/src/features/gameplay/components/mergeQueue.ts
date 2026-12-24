import { matches, move } from "../../../engine/puzzle";

// Input can arrive twice before React publishes an updated board. Validate
// against the projected path, then dispatch each move with fresh parent props.
// Every legal move removes at least one bit, bounding pending inputs by 24.
export class MergeQueue {
  private pending: { cell: number; after: number }[] = [];
  private projected: number;

  constructor(board: number) {
    this.projected = board;
  }

  enqueue(cell: number) {
    if (!matches(this.projected, cell)) return;
    this.projected = move(this.projected, cell);
    this.pending.push({ cell, after: this.projected });
    if (this.pending.length === 1) return cell;
  }

  reconcile(board: number) {
    if (this.pending[0]?.after === board) {
      this.pending.shift();
      return this.pending[0]?.cell;
    }
    // An Undo, Restart or a new puzzle invalidates pending input.
    this.pending.length = 0;
    this.projected = board;
  }
}
