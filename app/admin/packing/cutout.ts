// Turns a product photo on a plain light background into a transparent,
// tightly cropped cut-out. Works on raw RGBA pixels so it has no DOM needs.

export type Pixels = { data: Uint8ClampedArray; width: number; height: number };

/** Max distance from the backdrop colour that still counts as backdrop. */
const BACKDROP_TOLERANCE = 5;
/** Soft shadows under the item (low in the photo): neutral grey, still bright, changing gradually. */
const SHADOW_MIN_LUMA = 130;
const SHADOW_MAX_CHROMA = 9;
const SHADOW_MAX_STEP = 1.5;

export function cutOut({ data, width, height }: Pixels): Pixels {
  const count = width * height;
  const corners = [0, width - 1, (height - 1) * width, count - 1];
  const alreadyTransparent = corners.some((p) => data[p * 4 + 3] < 16);

  if (!alreadyTransparent) {
    const backdrop = [0, 1, 2].map(
      (c) => corners.reduce((sum, p) => sum + data[p * 4 + c], 0) / corners.length
    );
    // Photos without a plain light background are left as they are.
    if (Math.min(...backdrop) > 225) removeBackdrop(data, width, height, backdrop);
  }

  return crop(data, width, height);
}

function removeBackdrop(data: Uint8ClampedArray, width: number, height: number, backdrop: number[]) {
  const count = width * height;
  const removed = new Uint8Array(count);
  const queue = new Int32Array(count);
  let tail = 0;

  const distance = (p: number) =>
    Math.max(
      Math.abs(data[p * 4] - backdrop[0]),
      Math.abs(data[p * 4 + 1] - backdrop[1]),
      Math.abs(data[p * 4 + 2] - backdrop[2])
    );
  const luma = (p: number) => (data[p * 4] + data[p * 4 + 1] + data[p * 4 + 2]) / 3;
  const visit = (p: number, from: number) => {
    if (removed[p]) return;
    if (distance(p) > BACKDROP_TOLERANCE) {
      const r = data[p * 4], g = data[p * 4 + 1], b = data[p * 4 + 2];
      const isShadow =
        from >= 0 &&
        p > count * 0.6 &&
        luma(p) > SHADOW_MIN_LUMA &&
        Math.max(r, g, b) - Math.min(r, g, b) <= SHADOW_MAX_CHROMA &&
        Math.abs(luma(p) - luma(from)) <= SHADOW_MAX_STEP;
      if (!isShadow) return;
    }
    removed[p] = 1;
    queue[tail++] = p;
  };

  for (let x = 0; x < width; x++) {
    visit(x, -1);
    visit((height - 1) * width + x, -1);
  }
  for (let y = 0; y < height; y++) {
    visit(y * width, -1);
    visit(y * width + width - 1, -1);
  }
  for (let head = 0; head < tail; head++) {
    const p = queue[head];
    const x = p % width;
    if (x > 0) visit(p - 1, p);
    if (x < width - 1) visit(p + 1, p);
    if (p >= width) visit(p - width, p);
    if (p < count - width) visit(p + width, p);
  }

  dropSpecks(removed, queue, width, height);

  // Un-blend the anti-aliased rim so no white halo shows on the dark page.
  for (let p = 0; p < count; p++) {
    if (removed[p]) continue;
    const x = p % width;
    const onRim =
      (x > 0 && removed[p - 1]) ||
      (x < width - 1 && removed[p + 1]) ||
      (p >= width && removed[p - width]) ||
      (p < count - width && removed[p + width]);
    if (!onRim) continue;
    const alpha = Math.min(1, Math.max(0.15, distance(p) / 70));
    for (let c = 0; c < 3; c++) {
      data[p * 4 + c] = (data[p * 4 + c] - (1 - alpha) * backdrop[c]) / alpha;
    }
    data[p * 4 + 3] = alpha * 255;
  }
  for (let p = 0; p < count; p++) if (removed[p]) data[p * 4 + 3] = 0;
}

/** Removes leftover islands (compression noise, shadow crumbs) far smaller than the item. */
function dropSpecks(removed: Uint8Array, queue: Int32Array, width: number, height: number) {
  const count = width * height;
  const seen = Uint8Array.from(removed);
  const islands: Int32Array[] = [];
  for (let start = 0; start < count; start++) {
    if (seen[start]) continue;
    let tail = 0;
    const visit = (p: number) => {
      if (seen[p]) return;
      seen[p] = 1;
      queue[tail++] = p;
    };
    visit(start);
    for (let head = 0; head < tail; head++) {
      const p = queue[head];
      const x = p % width;
      if (x > 0) visit(p - 1);
      if (x < width - 1) visit(p + 1);
      if (p >= width) visit(p - width);
      if (p < count - width) visit(p + width);
    }
    islands.push(queue.slice(0, tail));
  }
  const largest = Math.max(0, ...islands.map((island) => island.length));
  for (const island of islands) {
    if (island.length < largest * 0.02) for (const p of island) removed[p] = 1;
  }
}

function crop(data: Uint8ClampedArray, width: number, height: number): Pixels {
  // Ignore rows and columns holding only a few stray specks.
  const rows = new Int32Array(height);
  const cols = new Int32Array(width);
  for (let p = 0; p < width * height; p++) {
    if (data[p * 4 + 3] > 40) {
      rows[Math.floor(p / width)]++;
      cols[p % width]++;
    }
  }
  const used = (n: number) => n > 2;
  const top = rows.findIndex(used);
  const left = cols.findIndex(used);
  if (top < 0 || left < 0) return { data, width, height };
  const bottom = height - 1 - rows.slice().reverse().findIndex(used);
  const right = width - 1 - cols.slice().reverse().findIndex(used);

  const w = right - left + 1;
  const h = bottom - top + 1;
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    const start = ((top + y) * width + left) * 4;
    out.set(data.subarray(start, start + w * 4), y * w * 4);
  }
  return { data: out, width: w, height: h };
}
