/** 判決文の画像(1080x1350)。X やインスタにそのまま貼れる大きさ */
type Row = { ja: string; en: string; ok: boolean };
const MIN = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP",serif', INK = '#1c1a22', RED = '#b3202a';
const pic = (src: string) => new Promise<HTMLImageElement>((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = src; });

export async function verdictImage({ title, rows, date }: { title: string; rows: Row[]; date: string }): Promise<Blob> {
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d')!, art = await pic('/muzai/morning.webp');
    const s = W / art.width; g.drawImage(art, 0, -40, W, art.height * s);
    const y0 = rows.length > 3 ? 610 : 1036 - rows.length * 104 + 14; g.fillStyle = 'rgba(20,12,10,.35)'; g.fillRect(0, y0 - 14, W, H);
    g.fillStyle = '#faf6ec'; g.fillRect(50, y0, W - 100, H - y0 - 50); g.strokeStyle = '#cdbf9f'; g.lineWidth = 2; g.strokeRect(66, y0 + 16, W - 132, H - y0 - 82);
    const fit = (t: string, size: number, max: number, w = 400, f = MIN) => { do { g.font = `${w} ${size}px ${f}`; } while (g.measureText(t).width > max && (size -= 1) > 16); };
    const cut = (t: string, max: number) => { let o = t; while (g.measureText(o + '…').width > max && o.length > 1) o = o.slice(0, -1); return o === t ? t : o + '…'; };
    g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = INK;
    g.font = `400 30px ${MIN}`; g.fillText('判決', 110, y0 + 66);
    g.font = `400 24px ${MIN}`; g.fillStyle = '#7a7060'; g.fillText(date.replace(/-/g, '.'), 196, y0 + 67);
    g.textAlign = 'left'; g.fillStyle = INK; g.font = `400 28px ${MIN}`;
    g.fillText(title ? cut(`「${title}`, 560) + '」を見た罪' : '日本語の動画を見た罪', 110, y0 + 122);
    const top = y0 + 172, h = Math.min(rows.length > 3 ? 92 : 104, 440 / rows.length), wide = W - 110 - 350 - 100, EN = 'Georgia,"Times New Roman",serif';
    let size = 36; do { g.font = `700 ${size}px ${EN}`; } while (rows.some((r) => g.measureText(r.en).width > wide) && --size > 21);   // 全部の行で同じ大きさ
    rows.forEach((r, k) => {
        const y = top + k * h + h / 2; g.strokeStyle = '#e4dac2'; g.lineWidth = 1; g.beginPath(); g.moveTo(110, y - h / 2); g.lineTo(W - 110, y - h / 2); g.stroke();
        g.fillStyle = '#7a7060'; fit(r.ja, 24, 220); g.fillText(r.ja, 110, y);
        g.fillStyle = INK; fit(r.en, size, wide, 700, EN); g.fillText(r.en, 350, y);
        g.textAlign = 'right'; g.font = `700 20px ${MIN}`; g.fillStyle = r.ok ? RED : '#a59a86'; g.fillText(r.ok ? '言えた' : '猶予', W - 110, y); g.textAlign = 'left';
    });
    // 朱の判子
    g.save(); g.translate(W - 190, y0 - 20); g.rotate(-.1); g.fillStyle = 'rgba(250,246,236,.96)'; g.strokeStyle = RED; g.lineWidth = 10;
    g.beginPath(); g.roundRect(-150, -84, 300, 168, 16); g.fill(); g.stroke(); g.fillStyle = RED; g.textAlign = 'center'; g.font = `700 118px ${MIN}`; g.fillText('無罪', 0, 6); g.restore();
    g.textAlign = 'center'; g.fillStyle = '#7a7060'; g.font = `400 23px ${MIN}`; g.fillText('YouTube無罪  toniolab.com/muzai', W / 2, H - 92);
    return new Promise((ok, ng) => c.toBlob((b) => (b ? ok(b) : ng(new Error('png'))), 'image/png'));
}
