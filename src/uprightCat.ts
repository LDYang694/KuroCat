import { drawArmCoat } from './catCoat';
import { colorWithAlpha, type ResolvedSkin } from './catSkins';

type Point = { x: number; y: number };

function wash(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string, opacity: number, angle = 0): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(rx, ry);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0, colorWithAlpha(color, opacity));
  gradient.addColorStop(.51, colorWithAlpha(color, opacity * .62));
  gradient.addColorStop(1, colorWithAlpha(color, 0));
  ctx.fillStyle = gradient;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

// The elbow is fuller than the wrist. At the floor the toes spread into a flattened, load-bearing paw.
export function drawPlantedForeleg(
  ctx: CanvasRenderingContext2D, skin: ResolvedSkin, atlas: HTMLImageElement | null,
  side: 'left' | 'right', shoulder: Point, foot: Point,
): void {
  const sign = side === 'left' ? -1 : 1;
  const length = Math.max(1, foot.y - shoulder.y);
  ctx.save();
  ctx.transform(sign, 0, (foot.x - shoulder.x) / length, 1, shoulder.x, shoulder.y);
  const leg = new Path2D();
  leg.moveTo(-15, 0);
  leg.bezierCurveTo(-18, length * .18, -11.5, length * .38, -10, length * .58);
  leg.bezierCurveTo(-8, length * .76, -8.5, length * .88, -12.5, length - 4);
  leg.bezierCurveTo(-16, length + 4, -12.5, length + 9, -7.3, length + 9.4);
  leg.quadraticCurveTo(-3.5, length + 11.4, .4, length + 10);
  leg.quadraticCurveTo(5.5, length + 11.4, 9, length + 9.2);
  leg.bezierCurveTo(15, length + 9, 16, length + 3.4, 13, length - 4);
  leg.bezierCurveTo(9.7, length * .88, 9.4, length * .68, 13.3, length * .51);
  leg.bezierCurveTo(17.7, length * .33, 22, length * .16, 16.6, 1);
  leg.quadraticCurveTo(2, -9, -15, 0);
  leg.closePath();
  const fur = ctx.createLinearGradient(0, -5, 1, length + 8);
  fur.addColorStop(0, colorWithAlpha(skin.armColor, 0));
  fur.addColorStop(.09, colorWithAlpha(skin.armColor, .28));
  fur.addColorStop(.26, skin.armColor);
  fur.addColorStop(.69, skin.armColor);
  fur.addColorStop(.92, skin.pawColor);
  fur.addColorStop(1, skin.pawColor);
  ctx.fillStyle = fur;
  ctx.fill(leg);
  ctx.save();
  ctx.clip(leg);
  wash(ctx, 7, length * .48, 15, length * .40, skin.furSecondaryColor, .58);
  wash(ctx, -2, length * .78, 7, length * .34, skin.pawColor, .49);
  if (atlas) {
    ctx.save();
    ctx.scale(sign, 1);
    drawArmCoat(ctx, atlas, side, -22, 0, 44, length * .86);
    ctx.restore();
  }
  wash(ctx, -3, length + 2, 15, 9, skin.pawColor, .83);
  wash(ctx, 7, length + 7, 12, 4, skin.furSecondaryColor, .43, -.04);
  for (const spot of skin.spots) {
    if (spot.part !== (side === 'left' ? 'leftArm' : 'rightArm')) continue;
    ctx.fillStyle = colorWithAlpha(spot.color, spot.opacity ?? .85);
    ctx.beginPath();
    ctx.ellipse(sign * spot.y, length * spot.x, spot.ry, spot.rx, spot.rotation || 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  const edge = skin.pawOutlineColor || skin.legLineColor;
  const ink = ctx.createLinearGradient(0, 0, 0, length);
  ink.addColorStop(0, colorWithAlpha(edge, 0));
  ink.addColorStop(.21, colorWithAlpha(edge, .17));
  ink.addColorStop(.65, colorWithAlpha(edge, .68));
  ink.addColorStop(1, colorWithAlpha(edge, .92));
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.05;
  ctx.stroke(leg);
  ctx.lineWidth = .72;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7.4, length + 8.7);
  ctx.quadraticCurveTo(-8.1, length + 5.5, -6.1, length + 2.4);
  ctx.moveTo(.8, length + 9.4);
  ctx.quadraticCurveTo(-.2, length + 6.6, 1.1, length + 3);
  ctx.moveTo(8.5, length + 8.5);
  ctx.quadraticCurveTo(8.1, length + 6.1, 9.2, length + 4.5);
  ctx.stroke();
  ctx.restore();
}
