import { colorWithAlpha, type ResolvedSkin } from './catSkins';

type Side = -1 | 1;
type Point = [number, number];

// The cheek, temple, ear rim and crown are one continuous outline.
export function drawShorthairHead(
  ctx: CanvasRenderingContext2D, skin: ResolvedSkin, turn: number,
  leftFlick: number, rightFlick: number, perk: number,
): void {
  ctx.save();
  ctx.scale(skin.contour.headWidth, 1);
  const earPoint = (side: Side, x: number, y: number): Point => {
    const reach = Math.min(1, Math.max(0, (-30 - y) / 26));
    const flex = reach * reach * (3 - 2 * reach);
    const angle = side * ((side < 0 ? leftFlick : rightFlick) - perk + skin.contour.earTilt) * flex;
    const dx = side * (x - 40) * skin.contour.earScale;
    const dy = (y + 27) * skin.contour.earScale;
    return [side * 40 + dx * Math.cos(angle) - dy * Math.sin(angle) + turn * .12,
      -27 + dx * Math.sin(angle) + dy * Math.cos(angle)];
  };
  const edge = new Path2D();
  edge.moveTo(...earPoint(-1, 31, -35.2));
  edge.bezierCurveTo(...earPoint(-1, 24, -34), -14, -39.8, 0, -39.8);
  edge.bezierCurveTo(14, -39.8, ...earPoint(1, 24, -34), ...earPoint(1, 31, -35.2));
  edge.bezierCurveTo(...earPoint(1, 38, -36.4), ...earPoint(1, 45, -52), ...earPoint(1, 51.5, -57));
  edge.bezierCurveTo(...earPoint(1, 54, -59), ...earPoint(1, 55, -56), ...earPoint(1, 54.5, -50));
  edge.bezierCurveTo(...earPoint(1, 54.5, -40), ...earPoint(1, 51, -29), ...earPoint(1, 51.2, -23));
  edge.bezierCurveTo(51.4, -17, 58, -7, 57, 2);
  edge.bezierCurveTo(56, 15, 47, 24, 35, 30);
  edge.bezierCurveTo(24, 35, 12, 38, 0, 38);
  edge.bezierCurveTo(-14, 38, -26, 34, -36, 29);
  edge.bezierCurveTo(-49, 23, -57, 14, -57.5, 2);
  edge.bezierCurveTo(-58.5, -8, -51.4, -17, ...earPoint(-1, 51.2, -23));
  edge.bezierCurveTo(...earPoint(-1, 51, -29), ...earPoint(-1, 54.5, -42), ...earPoint(-1, 54, -51));
  edge.bezierCurveTo(...earPoint(-1, 54, -56), ...earPoint(-1, 53, -58), ...earPoint(-1, 50.5, -56.5));
  edge.bezierCurveTo(...earPoint(-1, 43, -52), ...earPoint(-1, 38, -36.4), ...earPoint(-1, 31, -35.2));
  edge.closePath();

  const fur = ctx.createRadialGradient(-9, -16, 7, 0, -4, 67);
  fur.addColorStop(0, skin.pawColor);
  fur.addColorStop(.62, skin.furColor);
  fur.addColorStop(1, skin.furSecondaryColor);
  ctx.fillStyle = fur;
  ctx.fill(edge);
  ctx.save();
  ctx.clip(edge);

  for (const side of [-1, 1] as const) {
    const at = (x: number, y: number) => earPoint(side, x, y);
    const pinna = new Path2D();
    pinna.moveTo(...at(50.3, -51.7));
    pinna.bezierCurveTo(...at(51.4, -44), ...at(50, -32), ...at(46, -24));
    pinna.bezierCurveTo(...at(43, -19), ...at(33, -24), ...at(31.2, -27));
    pinna.bezierCurveTo(...at(33, -34), ...at(43, -47.8), ...at(50.3, -51.7));
    const inside = skin.earInnerColor || skin.furSecondaryColor;
    const shell = ctx.createLinearGradient(...at(49, -53), ...at(39, -25));
    shell.addColorStop(0, skin.earTipColor || skin.furSecondaryColor);
    shell.addColorStop(.26, inside);
    shell.addColorStop(.48, colorWithAlpha(inside, .87));
    shell.addColorStop(.72, colorWithAlpha(inside, .36));
    shell.addColorStop(1, colorWithAlpha(inside, 0));
    ctx.fillStyle = shell;
    ctx.fill(pinna);
    // Short hairs grow from the lower fold into the concha.
    ctx.lineCap = 'round';
    ctx.strokeStyle = colorWithAlpha(skin.earTuftColor || skin.furColor, .77);
    ctx.lineWidth = .59;
    ctx.beginPath();
    ctx.moveTo(...at(34.5, -29.3));
    ctx.quadraticCurveTo(...at(37, -34.2), ...at(43.8, -38));
    ctx.moveTo(...at(35.1, -27.1));
    ctx.quadraticCurveTo(...at(38.5, -32.3), ...at(46.3, -34.7));
    ctx.moveTo(...at(39, -26.6));
    ctx.quadraticCurveTo(...at(41, -29.3), ...at(44.6, -30.8));
    ctx.stroke();
  }

  ctx.translate(turn / skin.contour.headWidth, 0);
  const ticking = ctx.createLinearGradient(0, -36, 0, -6);
  ticking.addColorStop(0, skin.furColor);
  ticking.addColorStop(.46, skin.stripeColor || skin.furSecondaryColor);
  ticking.addColorStop(1, skin.pawColor);
  ctx.fillStyle = ticking;
  ctx.save();
  ctx.globalAlpha *= .55;
  ctx.fill(forehead);
  ctx.restore();
  const noseBridge = ctx.createLinearGradient(0, -10, 0, 13);
  noseBridge.addColorStop(0, skin.furColor);
  noseBridge.addColorStop(.62, skin.furSecondaryColor);
  noseBridge.addColorStop(1, skin.pawColor);
  ctx.save();
  ctx.globalAlpha *= .56;
  ctx.fillStyle = noseBridge;
  ctx.fill(bridge);
  ctx.restore();
  // The little pads meet under the rose nose and catch more light than the cheeks.
  for (const side of [-1, 1] as const) {
    const pad = ctx.createRadialGradient(side * 9, 15, 1, side * 10, 17, 18);
    pad.addColorStop(0, skin.pawColor);
    pad.addColorStop(.40, skin.pawColor);
    pad.addColorStop(1, skin.furColor);
    ctx.fillStyle = pad;
    ctx.beginPath();
    ctx.ellipse(side * 9, 17, 18, 13, side * -.12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = skin.outlineColor || skin.furSecondaryColor;
  ctx.lineWidth = 1.25;
  ctx.lineJoin = 'round';
  ctx.stroke(edge);
  ctx.restore();
}

const forehead = new Path2D(
  'M -16 -32 C -12 -29 -10 -21 -11.2 -14 C -12 -19 -15.8 -23 -16 -32 Z ' +
  'M -4 -37 C -1 -35 .5 -29 .4 -22 Q .3 -15 -.8 -9 C -1 -18 -5.3 -27 -4 -37 Z ' +
  'M 15 -34 C 15 -24 11.7 -18 10 -13 C 9.5 -19 10.2 -27 15 -34 Z',
);

const bridge = new Path2D(
  'M -9.5 -10 C -6.6 -7 -4 1.3 -4.7 7 Q -5.5 9 -6.8 11.5 ' +
  'Q 0 8.8 6.8 11.5 C 2.8 5.1 5.2 -3.7 8.4 -9.8 Q .6 -4.3 -9.5 -10 Z',
);

const eyeShape = new Path2D(
  'M -1 .20 C -.93 -.38 -.67 -.79 -.20 -.86 C .30 -.96 .77 -.75 1 -.47 ' +
  'C .97 -.06 .80 .52 .43 .75 C -.02 1.02 -.64 .88 -.88 .58 Q -.98 .42 -1 .20 Z',
);
const upperLid = new Path2D('M -1 .20 C -.93 -.38 -.67 -.79 -.20 -.86 C .30 -.96 .77 -.75 1 -.47');

export function drawShorthairEye(
  ctx: CanvasRenderingContext2D, skin: ResolvedSkin, side: Side, rx: number, ry: number,
  gazeX: number, gazeY: number, pupilScale: number, lid: number,
): void {
  ctx.save();
  ctx.scale(side * rx, ry);
  const iris = ctx.createLinearGradient(0, -.78, 0, .87);
  iris.addColorStop(0, side === 1 ? skin.rightEyeColorTop : skin.eyeColorTop);
  iris.addColorStop(1, side === 1 ? skin.rightEyeColorBottom : skin.eyeColorBottom);
  ctx.fillStyle = iris;
  ctx.fill(eyeShape);
  ctx.save();
  ctx.clip(eyeShape);
  const px = side * gazeX * .24;
  const py = gazeY * .16 - .09;
  ctx.fillStyle = skin.pupilColor;
  ctx.beginPath();
  ctx.ellipse(px, py, pupilScale * .64, pupilScale * .63, 0, 0, 2 * Math.PI);
  ctx.fill();
  if (skin.eyeCatchlight) {
    ctx.fillStyle = 'rgba(255,252,241,.87)';
    ctx.beginPath();
    ctx.ellipse(px - side * .21, py - .31, .13, .095, -side * .42, 0, 2 * Math.PI);
    ctx.fill();
  }
  if (lid > .02) {
    ctx.fillStyle = skin.furColor;
    ctx.fillRect(-1.1, -1, 2.2, lid * .81);
  }
  ctx.restore();
  ctx.lineJoin = 'round';
  ctx.lineWidth = .055;
  ctx.strokeStyle = skin.eyeRimColor || skin.squintColor;
  ctx.stroke(eyeShape);
  ctx.lineWidth = .092;
  ctx.stroke(upperLid);
  ctx.restore();
}

const nosePad = new Path2D(
  'M -5.7 -.9 C -5.6 -2.5 -3.5 -2.8 -1.6 -2.2 Q 0 -1.9 1.5 -2.3 ' +
  'C 3.5 -2.9 5.7 -2.3 5.7 -.9 Q 5.5 .1 4.1 .8 C 2.2 1.9 1.1 3.3 .1 3.9 ' +
  'C -.9 3.6 -1.9 2.2 -4.0 1 Q -5.5 .2 -5.7 -.9 Z',
);

export function drawShorthairMuzzle(ctx: CanvasRenderingContext2D, skin: ResolvedSkin, turn: number, open: number): void {
  ctx.save();
  ctx.translate(turn, 11.4 + skin.contour.noseOffsetY * 7);
  const rose = ctx.createLinearGradient(0, -3, 0, 4);
  rose.addColorStop(0, skin.noseColor || skin.mouthColor || skin.furSecondaryColor);
  rose.addColorStop(1, skin.mouthColor || skin.furSecondaryColor);
  ctx.scale(skin.contour.noseScale, skin.contour.noseScale);
  ctx.fillStyle = rose;
  ctx.fill(nosePad);
  ctx.lineCap = 'round';
  if (open < .12) {
    ctx.strokeStyle = skin.mouthColor || skin.squintColor;
    ctx.lineWidth = .8;
    ctx.beginPath();
    ctx.moveTo(0, 3.6);
    ctx.quadraticCurveTo(.3, 5.4, 0, 6.5);
    ctx.moveTo(-7.8, 9.1);
    ctx.bezierCurveTo(-4.1, 8.8, -2.6, 7.8, 0, 6.5);
    ctx.bezierCurveTo(2.5, 7.6, 4.5, 8.9, 7.5, 9.0);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.translate(turn, 0);
  ctx.lineCap = 'round';
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.fillStyle = 'rgba(125,111,98,.45)';
    for (const [x, y] of [[12, 13.2], [17, 14.2], [14.3, 16.7]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, .63, .45, 0, 0, 2 * Math.PI);
      ctx.fill();
    }
    const length = skin.contour.whiskerLength;
    ctx.globalAlpha *= .76;
    ctx.strokeStyle = skin.whiskerColor;
    ctx.lineWidth = .66;
    ctx.beginPath();
    ctx.moveTo(17, 13.1);
    ctx.quadraticCurveTo(37, 8.7, 18 + 36 * length, 7.6);
    ctx.moveTo(17.7, 15.6);
    ctx.quadraticCurveTo(38, 13.6, 18 + 39 * length, 19);
    ctx.moveTo(16, 18.0);
    ctx.quadraticCurveTo(34, 18.4, 15 + 35 * length, 29.5);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
