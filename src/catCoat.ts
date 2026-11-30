let cachedAtlas: HTMLImageElement | null = null;

export function getCoatAtlas(source?: string): HTMLImageElement | null {
  if (!source || !/^data:image\/(?:webp|png);base64,/.test(source)) return null;
  if (cachedAtlas?.src !== source) {
    cachedAtlas = new Image();
    cachedAtlas.src = source;
  }
  return cachedAtlas;
}

const headCoats = new WeakMap<HTMLImageElement, HTMLCanvasElement>();

// Continue the outer temple fur around each side so moving the face never
// exposes the torso colour at the edge of the head. Build this once per skin.
export function drawHeadCoat(
  ctx: CanvasRenderingContext2D, atlas: HTMLImageElement,
  x: number, y: number, width: number, height: number,
): void {
  const faceWidth = atlas.naturalWidth;
  const faceHeight = Math.round(atlas.naturalHeight * 0.75);
  const side = Math.ceil(faceWidth / 3);
  const crown = Math.ceil(faceHeight / 5);
  let face = headCoats.get(atlas);
  if (!face) {
    face = document.createElement('canvas');
    face.width = faceWidth + side * 2;
    face.height = faceHeight + crown;
    const g = face.getContext('2d')!;
    g.drawImage(atlas, 0, 0, faceWidth, faceHeight, side, crown, faceWidth, faceHeight);
    g.save();
    g.translate(side, crown);
    g.scale(-1, 1);
    g.drawImage(atlas, 0, 0, side, faceHeight, 0, 0, side, faceHeight);
    g.drawImage(atlas, faceWidth - side, 0, side, faceHeight, -faceWidth - side, 0, side, faceHeight);
    g.restore();
    g.scale(1, -1);
    g.drawImage(face, 0, crown, face.width, crown, 0, -crown, face.width, crown);
    headCoats.set(atlas, face);
  }
  const scaleX = width / faceWidth, scaleY = height / faceHeight;
  ctx.drawImage(face, x - side * scaleX, y - crown * scaleY, face.width * scaleX, face.height * scaleY);
}

// The face fills the top three quarters. The bottom tiles are the viewer-left
// and viewer-right forelegs, running from shoulder to paw.
export function drawArmCoat(
  ctx: CanvasRenderingContext2D, atlas: HTMLImageElement, side: 'left' | 'right',
  x: number, y: number, width: number, height: number, from = 0, to = 1,
): void {
  const tileWidth = atlas.naturalWidth / 2;
  const tileHeight = atlas.naturalHeight / 4;
  ctx.drawImage(
    atlas, side === 'left' ? 0 : tileWidth, tileHeight * (3 + from),
    tileWidth, tileHeight * (to - from), x, y, width, height,
  );
}
