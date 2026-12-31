/** 撞いた1打の証明(1080x1350)。X やインスタにそのまま貼れる大きさ */
const MIN = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP",serif', EN = 'Georgia,"Times New Roman",serif', INK = '#1c1a22', RED = '#b3202a';
const pic = (src: string) => new Promise<HTMLImageElement>((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = src; });

export async function strikeImage({ n, total, ja, en, date, hz }: { n: number; total: number; ja: string; en: string; date: string; hz: number }): Promise<Blob> {
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d')!, art = await pic('/muzai/night.webp');
    g.fillStyle = '#17100f'; g.fillRect(0, 0, W, H); g.drawImage(art, 0, -40, W, art.height * (W / art.width));
    const y0 = 700; g.fillStyle = 'rgba(20,12,10,.4)'; g.fillRect(0, y0 - 14, W, H);
    g.fillStyle = '#faf6ec'; g.fillRect(50, y0, W - 100, H - y0 - 50); g.strokeStyle = '#cdbf9f'; g.lineWidth = 2; g.strokeRect(66, y0 + 16, W - 132, H - y0 - 82);
    const fit = (t: string, size: number, max: number, w: number, f: string) => { do { g.font = `${w} ${size}px ${f}`; } while (g.measureText(t).width > max && (size -= 1) > 18); };
    g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = INK; g.font = `400 30px ${MIN}`; g.fillText('除夜の鐘', 110, y0 + 70);
    g.fillStyle = '#7a7060'; g.font = `400 24px ${MIN}`; g.fillText(date.replace(/-/g, '.'), 250, y0 + 71);
    g.textAlign = 'right'; g.fillText(`${total}打のうちの、1打`, W - 110, y0 + 71);
    g.textAlign = 'center'; g.fillStyle = '#7a7060'; g.font = `400 28px ${MIN}`; g.fillText(hz ? `この煩悩を英語で言った声が、${hz}Hz の鐘になった` : 'この煩悩を、英語で撞いた', W / 2, y0 + 170);
    g.fillStyle = INK; fit(ja, 76, W - 240, 700, MIN); g.fillText(ja, W / 2, y0 + 268);
    g.strokeStyle = '#e4dac2'; g.lineWidth = 1; g.beginPath(); g.moveTo(110, y0 + 340); g.lineTo(W - 110, y0 + 340); g.stroke();
    fit(en, 52, W - 240, 700, EN); g.fillText(en, W / 2, y0 + 410);
    // 朱の判子
    g.save(); g.translate(W - 230, y0 - 30); g.rotate(-.08); g.fillStyle = 'rgba(250,246,236,.96)'; g.strokeStyle = RED; g.lineWidth = 10;
    g.beginPath(); g.roundRect(-190, -84, 380, 168, 16); g.fill(); g.stroke(); g.fillStyle = RED; g.textAlign = 'center'; g.font = `700 100px ${MIN}`; g.fillText(`第${n}打`, 0, 6); g.restore();
    g.textAlign = 'center'; g.fillStyle = '#7a7060'; g.font = `400 23px ${MIN}`; g.fillText('鐘は世界に1つ  toniolab.com/muzai/kane', W / 2, H - 92);
    return new Promise((ok, ng) => c.toBlob((b) => (b ? ok(b) : ng(new Error('png'))), 'image/png'));
}
