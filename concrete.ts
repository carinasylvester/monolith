import * as T from "three";
// Seeded multi-scale pigment, directional timber impressions and cavities.
export function concrete(kind = 0) {
  const size = 2048,
    c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  let seed = 9867;
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  ctx.fillStyle = "#a39f98";
  ctx.fillRect(0, 0, size, size);
  for (let k = 0; k < 10; k++) {
    const layer = document.createElement("canvas");
    layer.width = 4 << k;
    layer.height =
      kind === 1 && k < 8 ? Math.max(2, layer.width / 16) : layer.width;
    const g = layer.getContext("2d")!,
      img = g.createImageData(layer.width, layer.height);
    for (let j = 0; j < img.data.length; j += 4) {
      const v = rand() * 255;
      img.data[j] = v;
      img.data[j + 1] = v * 0.99;
      img.data[j + 2] = v * 0.95;
      img.data[j + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    ctx.globalAlpha = k === 9 ? 0.19 : 0.105;
    ctx.drawImage(layer, 0, 0, size, size);
  }
  ctx.globalAlpha = 1;
  ctx.scale(2, 2);
  const span = size / 2;
  const gray = (v: number) => `rgb(${v},${v * 0.98},${v * 0.94})`;
  if (kind === 2) {
    for (let n = 0; n < 37000; n++) {
      const x = rand() * span,
        y = rand() * span,
        r = 1 + rand() ** 4 * 9;
      ctx.beginPath();
      for (let a = 0; a < 6; a++) {
        let l = r * (0.58 + rand() * 0.65);
        ctx.lineTo(
          x + Math.sin(a * 1.047) * l,
          y + Math.cos(a * 1.047) * l * 0.8,
        );
      }
      ctx.closePath();
      ctx.fillStyle = gray(45 + rand() * 165);
      ctx.fill();
      ctx.strokeStyle = "#17130f66";
      ctx.stroke();
    }
  }
  if (kind === 3)
    for (let n = 0; n < 600; n++) {
      const x = rand() * span,
        y = rand() * span,
        l = rand() * 550;
      ctx.fillStyle = "#35241509";
      for (let j = 0; j < 12; j++)
        ctx.fillRect(x + rand() * 30, y, rand() * 9, rand() * l);
    }
  for (let n = 0; n < 23000; n++) {
    const x = rand() * span,
      y = rand() * span,
      r = rand() ** 10 * 2 + 0.2;
    ctx.fillStyle = "#eee7d766";
    ctx.fillRect(x, y + r, r, r * 0.6);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = gray(33 + rand() * 93);
    ctx.fill();
  }
  if (kind !== 2) {
    for (let x = 0; x < span; x += kind === 1 ? 128 : 512) {
      ctx.fillStyle = "#12100b75";
      ctx.fillRect(x, 0, 2, span);
      ctx.fillStyle = "#fff6";
      ctx.fillRect(x + 2, 0, 1, span);
    }
    for (let x = 110; x < span; x += 256)
      for (let y = 155; y < span; y += 512) {
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, 7);
        ctx.fillStyle = "#322e29";
        ctx.shadowColor = "#fffb";
        ctx.shadowOffsetY = 3;
        ctx.fill();
      }
  }
  const tex = new T.CanvasTexture(c);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 12;
  return tex;
}
