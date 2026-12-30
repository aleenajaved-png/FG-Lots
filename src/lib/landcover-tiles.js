import maplibregl from 'maplibre-gl';

const SOURCE_URL = 'https://tiles.openfreemap.org/natural_earth/ne2sr/';

const smoothstep = (from, to, value) => {
  const x = Math.min(Math.max((value - from) / (to - from), 0), 1);
  return x * x * (3 - 2 * x);
};
const mix = (a, b, amount) => a + (b - a) * amount;
const toRgb = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

/**
 * Registers `landcover://{z}/{x}/{y}.png`: Natural Earth terrain tiles repainted with our own
 * colours, going from `land` (dry) through `vegetation` to `forest`. Used while zoomed out, where
 * the vector tiles have no land cover.
 */
export function registerLandcoverTiles({ land, vegetation, forest }) {
  const [dry, green, dark] = [land, vegetation, forest].map(toRgb);

  maplibregl.addProtocol('landcover', async ({ url }, { signal }) => {
    const response = await fetch(url.replace('landcover://', SOURCE_URL), { signal });
    if (!response.ok) throw new Error(`Landcover tile failed with status ${response.status}`);
    const bitmap = await createImageBitmap(await response.blob());
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(bitmap, 0, 0);

    const image = context.getImageData(0, 0, canvas.width, canvas.height);
    const { data } = image;
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      const greenness = smoothstep(-42, 0, b - r + 0.8 * (g - r));
      const density = smoothstep(185, 140, (r + g + b) / 3);
      for (let c = 0; c < 3; c += 1) {
        data[i + c] = mix(dry[c], mix(green[c], dark[c], density), greenness);
      }
    }
    context.putImageData(image, 0, 0);
    return { data: await createImageBitmap(canvas) };
  });
}
