import { colorWithAlpha, type ResolvedSkin } from './catSkins';
import { drawHeadCoat } from './catCoat';

type Side = -1 | 1;
type Point = [number, number];

const flankBands = new Path2D(
  'M 80 -38 C 69 -41 60 -37 53 -35 Q 45 -32 39 -32 C 51 -28 61 -34 69 -34 Q 76 -35 81 -31 Z ' +
  'M 80 -19 C 70 -22 62 -18 55 -14 Q 49 -11 42 -11 C 54 -8 63 -14 71 -14 Q 75 -15 81 -12 Z ' +
  'M 80 3 C 71 0 64 2 57 6 Q 50 10 43 10 C 53 13 62 8 69 8 Q 76 7 81 10 Z ' +
  'M 79 26 C 70 22 63 24 57 27 Q 51 30 47 31 Q 55 32 63 29 Q 72 26 78 31 Z',
);
const ruff = new Path2D(
  'M -43 -67 C -38 -59 -27 -55 -16 -56 C -24 -52 -35 -54 -41 -60 Z ' +
  'M 42 -68 C 39 -60 28 -56 21 -55 Q 31 -53 38 -57 Q 43 -60 44 -65 Z ' +
  'M -38 -52 C -31 -46 -23 -44 -12 -44 Q -20 -41 -28 -44 Q -35 -45 -38 -52 Z ' +
  'M 36 -51 Q 29 -45 18 -44 Q 28 -42 33 -45 Z',
);

export function drawShorthairTabbyChest(ctx: CanvasRenderingContext2D, skin: ResolvedSkin): void {
  const light = skin.bellyBibColor || skin.pawColor;
  ctx.save();
  ctx.scale(skin.contour.bodyChubbiness, 1);
  ctx.save();
  ctx.translate(-3, -24);
  ctx.scale(59, 103);
  const chest = ctx.createRadialGradient(0, -.18, .09, 0, -.10, 1.0);
  chest.addColorStop(0, light);
  chest.addColorStop(.47, colorWithAlpha(light, .86));
  chest.addColorStop(1, colorWithAlpha(light, 0));
  ctx.fillStyle = chest;
  ctx.fillRect(-1, -1.2, 2, 2.3);
  ctx.restore();
  const tabby = skin.stripeColor || skin.furSecondaryColor;
  ctx.fillStyle = colorWithAlpha(tabby, .39);
  ctx.fill(ruff);
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.translate(0, side * 2);
    const ink = ctx.createLinearGradient(38, 0, 76, -4);
    ink.addColorStop(0, colorWithAlpha(tabby, .07));
    ink.addColorStop(.59, colorWithAlpha(tabby, .55));
    ink.addColorStop(1, colorWithAlpha(tabby, .81));
    ctx.fillStyle = ink;
    ctx.fill(flankBands);
    ctx.restore();
  }
  ctx.restore();
}

// A folded ear lies below the crown. Only its free edge lifts when it twitches.
function drawFoldedHead(
  ctx: CanvasRenderingContext2D, skin: ResolvedSkin, turn: number,
  leftFlick: number, rightFlick: number, perk: number, atlas: HTMLImageElement | null,
): void {
  ctx.save();
  ctx.scale(skin.contour.headWidth, 1);
  const tip = (side: Side, x: number, y: number, weight: number): Point => {
    const flex = (side < 0 ? leftFlick : rightFlick) - perk + skin.contour.earTilt;
    const spread = (skin.contour.earSpacing - 1) * 10 + (skin.contour.earScale - 1) * 8;
    return [side * (x + weight * (spread + 4 * flex)) + turn * .13 * weight,
      y + weight * (6 * flex + 4 * (skin.contour.earScale - 1))];
  };
  const edge = new Path2D();
  edge.moveTo(1.2, -61);
  edge.bezierCurveTo(14, -61, 23.5, -55, 33, -49.2);
  edge.bezierCurveTo(41, -45.4, ...tip(1, 49.8, -40.8, .45), ...tip(1, 51.7, -34.8, 1));
  edge.quadraticCurveTo(...tip(1, 51.6, -31.3, .87), ...tip(1, 51.1, -28.8, .35));
  edge.bezierCurveTo(53, -22.5, 58.1, -16.8, 58.5, -7);
  edge.bezierCurveTo(60.5, 5, 55.2, 15.7, 48, 23);
  edge.bezierCurveTo(38, 33.8, 22.8, 41.9, 5.7, 42.8);
  edge.bezierCurveTo(-12.4, 44.1, -33.5, 38.1, -45.8, 26);
  edge.bezierCurveTo(-54.6, 17.8, -58.7, 7.3, -59, -4.7);
  edge.bezierCurveTo(-59.6, -12.3, -56.8, -18.6, ...tip(-1, 55.8, -22.3, .4));
  edge.quadraticCurveTo(...tip(-1, 61.8, -26.1, 1), ...tip(-1, 61.2, -29.5, 1));
  edge.bezierCurveTo(...tip(-1, 58.8, -33, .76), -48.6, -40.8, -39.5, -45.1);
  edge.bezierCurveTo(-26.6, -51.1, -14.4, -60.6, 1.2, -61);
  edge.closePath();

  ctx.save();
  ctx.clip(edge);
  const ground = ctx.createRadialGradient(-7, -12, 6, 0, 0, 66);
  ground.addColorStop(0, skin.furColor);
  ground.addColorStop(1, skin.furSecondaryColor);
  ctx.fillStyle = ground;
  ctx.fill(edge);
  if (atlas) drawHeadCoat(ctx, atlas, turn / skin.contour.headWidth - 64, -62.5, 128, 110);

  for (const side of [-1, 1] as const) {
    // The near fold shows its free tip. The far fold rolls into the temple.
    const at = (x: number, y: number, weight: number): Point =>
      tip(side, x + (side < 0 ? 3 : -6), y - (side < 0 ? 7 : 12), weight);
    const flap = new Path2D();
    flap.moveTo(...at(34, -39.5, 0));
    flap.bezierCurveTo(...at(43, -38.3, .2), ...at(55, -31.4, .65), ...at(57.6, -23, 1));
    flap.bezierCurveTo(...at(56.6, -18.5, .85), ...at(53, -14.5, .54), ...at(49.2, -13, .39));
    flap.bezierCurveTo(...at(49, -19, .4), ...at(43, -25.5, .2), ...at(38.4, -27.4, 0));
    flap.quadraticCurveTo(...at(38, -34, 0), ...at(34, -39.5, 0));
    const shell = ctx.createLinearGradient(...at(39, -35, 0), ...at(53, -16, .7));
    const outer = skin.earOuterColor;
    shell.addColorStop(0, colorWithAlpha(outer, 0));
    shell.addColorStop(.47, colorWithAlpha(outer, .25));
    shell.addColorStop(.78, colorWithAlpha(skin.earTipColor || outer, .49));
    shell.addColorStop(1, colorWithAlpha(skin.earInnerColor || skin.furSecondaryColor, .71));
    ctx.fillStyle = shell;
    ctx.fill(flap);

    const fold = new Path2D();
    fold.moveTo(...at(40.4, -28, .05));
    fold.bezierCurveTo(...at(45.3, -26.8, .19), ...at(49.2, -20.3, .44), ...at(49.2, -13, .39));
    fold.quadraticCurveTo(...at(52, -14.5, .58), ...at(55.7, -19.8, .84));
    fold.quadraticCurveTo(...at(52.2, -17.5, .61), ...at(50.7, -16.8, .47));
    fold.quadraticCurveTo(...at(48, -26.6, .3), ...at(40.4, -28, .05));
    const crease = ctx.createLinearGradient(...at(40, -29, 0), ...at(54, -16, .72));
    crease.addColorStop(0, colorWithAlpha(skin.furSecondaryColor, 0));
    crease.addColorStop(.75, colorWithAlpha(skin.outlineColor || skin.furSecondaryColor, .8));
    crease.addColorStop(1, colorWithAlpha(skin.outlineColor || skin.furSecondaryColor, .24));
    ctx.fillStyle = crease;
    ctx.fill(fold);
  }
  ctx.restore();
  ctx.strokeStyle = skin.outlineColor || skin.furSecondaryColor;
  ctx.lineWidth = .9;
  ctx.lineJoin = 'round';
  ctx.stroke(edge);
  ctx.restore();
}

// The cheek, temple, ear rim and crown are one continuous outline.
export function drawShorthairHead(
  ctx: CanvasRenderingContext2D, skin: ResolvedSkin, turn: number,
  leftFlick: number, rightFlick: number, perk: number, atlas: HTMLImageElement | null,
): void {
  if (skin.contour.earShape === 'folded') {
    drawFoldedHead(ctx, skin, turn, leftFlick, rightFlick, perk, atlas);
    return;
  }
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
const roundUpperLid = new Path2D('M -.98 .33 C -.90 -.14 -.51 -.69 .02 -.82 C .49 -.94 .85 -.79 .98 -.57');
const roundEye = new Path2D(roundUpperLid);
roundEye.bezierCurveTo(1.08, -.15, .93, .46, .49, .73);
roundEye.bezierCurveTo(.03, 1.02, -.62, 1.00, -.90, .61);
roundEye.quadraticCurveTo(-1.00, .48, -.98, .33);
roundEye.closePath();

export function drawShorthairEye(
  ctx: CanvasRenderingContext2D, skin: ResolvedSkin, side: Side, rx: number, ry: number,
  gazeX: number, gazeY: number, pupilScale: number, lid: number,
): void {
  ctx.save();
  ctx.scale(side * rx, ry);
  const folded = skin.contour.earShape === 'folded';
  const aperture = folded ? roundEye : eyeShape;
  const iris = ctx.createLinearGradient(0, -.78, folded ? .32 : 0, .87);
  iris.addColorStop(0, side === 1 ? skin.rightEyeColorTop : skin.eyeColorTop);
  if (folded) iris.addColorStop(.37, side === 1 ? skin.rightEyeColorTop : skin.eyeColorTop);
  iris.addColorStop(1, side === 1 ? skin.rightEyeColorBottom : skin.eyeColorBottom);
  ctx.fillStyle = iris;
  ctx.fill(aperture);
  ctx.save();
  ctx.clip(aperture);
  const px = side * gazeX * (folded ? .16 : .24);
  const py = gazeY * (folded ? .12 : .16) - (folded ? .15 : .09);
  if (folded) {
    const pupil = ctx.createRadialGradient(px - side * .17, py - .32, 0, px, py, .9);
    pupil.addColorStop(0, '#42372d');
    pupil.addColorStop(.6, skin.pupilColor);
    pupil.addColorStop(1, '#211a16');
    ctx.fillStyle = pupil;
  } else {
    ctx.fillStyle = skin.pupilColor;
  }
  ctx.beginPath();
  ctx.ellipse(px, py, pupilScale * (folded ? .62 : .64), pupilScale * (folded ? .68 : .63), 0, 0, 2 * Math.PI);
  ctx.fill();
  if (skin.eyeCatchlight) {
    ctx.fillStyle = folded && side === 1 ? 'rgba(255,248,226,.37)' : 'rgba(255,252,241,.87)';
    ctx.beginPath();
    ctx.ellipse(px - side * .21, py - .31, folded ? .14 : .13, folded ? .066 : .095, folded ? side * .67 : -side * .42, 0, 2 * Math.PI);
    ctx.fill();
  }
  if (lid > .02) {
    ctx.fillStyle = skin.furColor;
    ctx.fillRect(-1.1, -1, 2.2, lid * .81);
  }
  ctx.restore();
  ctx.lineJoin = 'round';
  ctx.lineWidth = folded ? .043 : .055;
  ctx.strokeStyle = folded ? colorWithAlpha(skin.eyeRimColor || skin.squintColor, .69) : skin.eyeRimColor || skin.squintColor;
  ctx.stroke(aperture);
  ctx.lineWidth = folded ? .075 : .092;
  ctx.stroke(folded ? roundUpperLid : upperLid);
  ctx.restore();
}

const nosePad = new Path2D(
  'M -5.7 -.9 C -5.6 -2.5 -3.5 -2.8 -1.6 -2.2 Q 0 -1.9 1.5 -2.3 ' +
  'C 3.5 -2.9 5.7 -2.3 5.7 -.9 Q 5.5 .1 4.1 .8 C 2.2 1.9 1.1 3.3 .1 3.9 ' +
  'C -.9 3.6 -1.9 2.2 -4.0 1 Q -5.5 .2 -5.7 -.9 Z',
);

const broadNose = new Path2D(
  'M -8.9 -1.8 C -8 -3.9 -4.2 -3.1 -.8 -3.6 C 2.4 -3.5 6.7 -5.3 8.6 -4.4 ' +
  'C 10 -3.4 9.5 -.5 8.4 .3 C 6.8 1.3 5.2 1.4 4.1 3.1 Q 2.6 5.6 1.0 6.8 ' +
  'C -.4 6.7 -1.6 3.4 -3.5 2.1 C -5 .9 -7.2 1.5 -8.4 .1 Q -9.2 -.7 -8.9 -1.8 Z',
);
const nostrils = new Path2D(
  'M-8.1 -1.1 Q-5.6 -2.3 -3.8 -.4 Q-2.7 .8 -2.1 2.2 Q-4.8 .2 -6.1 .4 Q-7.8 .7 -8.1 -1.1Z ' +
  'M5.8 -.5 Q7 -1.9 8.8 -2.2 Q9.2 -.6 7.7 .1 Q6 .65 4.5 1.2Z',
);
const lipSeam = new Path2D(
  'M.8 16.3 Q.2 20.2 .95 22.5 Q-3.3 26.6 -15.1 29 Q-5.8 29.1 1.5 23.9 ' +
  'Q8 28.0 16.1 27.8 Q6 26.1 2 22.4 Q1.4 20.5 2 16.0Z',
);
const whiskerFan = new Path2D(
  'M 18 12 C 34 10.2 55 8.2 73 10 C 50 8.9 32 11.3 18 12.5 Z ' +
  'M 21 14 C 39 13.8 58 17.1 72 23.1 C 55 17.3 37 14.8 21 14.65 Z ' +
  'M 20 16 C 37 18.8 56 26.8 69 36 C 51 25.3 35.5 19.7 20 16.65 Z ' +
  'M 18.5 18 C 32 23 46 33 55.5 44.8 C 43 31 31 24.2 18.5 18.6 Z ' +
  'M 17.5 19.5 Q 31 29.3 39.3 45.3 Q 29 28.8 17.5 20.0 Z',
);

function drawFoldedMuzzle(ctx: CanvasRenderingContext2D, skin: ResolvedSkin, turn: number, open: number): void {
  ctx.save();
  ctx.translate(turn, 0);
  const mouth = skin.mouthColor || skin.squintColor;
  ctx.save();
  ctx.translate(.5, 10.4 + skin.contour.noseOffsetY * 7);
  const scale = skin.contour.noseScale / 1.22;
  ctx.scale(scale * 1.09, scale);
  const rose = ctx.createLinearGradient(-3, -4, 2, 6);
  rose.addColorStop(0, skin.noseColor || mouth);
  rose.addColorStop(.35, skin.noseColor || mouth);
  rose.addColorStop(.74, '#a56b54');
  rose.addColorStop(1, mouth);
  ctx.fillStyle = rose;
  ctx.fill(broadNose);
  ctx.fillStyle = colorWithAlpha(mouth, .88);
  ctx.fill(nostrils);
  ctx.restore();
  if (open < .12) {
    const seam = ctx.createRadialGradient(1, 20, .7, 1, 21, 15);
    seam.addColorStop(0, colorWithAlpha(mouth, .88));
    seam.addColorStop(.68, colorWithAlpha(mouth, .52));
    seam.addColorStop(1, colorWithAlpha(mouth, 0));
    ctx.fillStyle = seam;
    ctx.fill(lipSeam);
  }
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.fillStyle = colorWithAlpha(mouth, .30);
    for (const [x, y] of [[16, 10.6], [21.4, 10.2], [24.6, 12.5], [18.1, 13.8], [22.4, 15.3], [16.6, 17]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, .78, .41, -.16, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.translate(17, 14);
    ctx.scale((side < 0 ? .82 : 1) * skin.contour.whiskerLength, side < 0 ? .68 : .96);
    ctx.translate(-17, -14);
    const whisker = ctx.createLinearGradient(17, 13, 74, 26);
    whisker.addColorStop(0, colorWithAlpha(skin.whiskerColor, .36));
    whisker.addColorStop(.22, colorWithAlpha(skin.whiskerColor, side < 0 ? .56 : .88));
    whisker.addColorStop(.68, colorWithAlpha(skin.whiskerColor, side < 0 ? .42 : .73));
    whisker.addColorStop(1, colorWithAlpha(skin.whiskerColor, .04));
    ctx.fillStyle = whisker;
    ctx.fill(whiskerFan);
    ctx.restore();
  }
  ctx.restore();
}

export function drawShorthairMuzzle(ctx: CanvasRenderingContext2D, skin: ResolvedSkin, turn: number, open: number): void {
  if (skin.contour.earShape === 'folded') {
    drawFoldedMuzzle(ctx, skin, turn, open);
    return;
  }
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
