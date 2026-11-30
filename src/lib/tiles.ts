/** 経緯度→タイル番号 */
export function lonLatToTile(lon: number, lat: number, z: number) {
  const n = 2 ** z;
  const x = Math.floor(((lon + 180) / 360) * n);
  const r = (lat * Math.PI) / 180;
  const y = Math.floor(((1 - Math.asinh(Math.tan(r)) / Math.PI) / 2) * n);
  return { x, y };
}

export type TileLayer = 'seamlessphoto' | 'pale' | 'std';

/** 中心付近の cols×rows 枚の地理院タイル URL を返す */
export function tileGrid(lon: number, lat: number, z: number, cols: number, rows: number, layer: TileLayer = 'seamlessphoto') {
  const c = lonLatToTile(lon, lat, z);
  const ext = layer === 'seamlessphoto' ? 'jpg' : 'png';
  const x0 = c.x - Math.floor(cols / 2);
  const y0 = c.y - Math.floor(rows / 2);
  const urls: string[] = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++)
      urls.push(`https://cyberjapandata.gsi.go.jp/xyz/${layer}/${z}/${x0 + i}/${y0 + j}.${ext}`);
  return urls;
}
