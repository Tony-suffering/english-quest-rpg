// 画面におさまっているかを ページの中で数える部品。scripts/duel-fit-all.mjs と、場面を通す検査(--fit)から使う。
// bad = 遊べない・読めない(画面の外・スクロールしないと届かない・字が縦につぶれる・押す所が重なる・単語が途中で折れる)
// warn = 遊べるが 小さい・切れて見える(目で確かめる)
// s = 場面を縮めている数(Fit の data-fit)。1 = 縮めていない

/** ページの中で走る。o = { root: いちばん手前の層のセレクタ, scroll: 中をスクロールして読む作りの場面か } */
export const fitCheck = (o) => {
    const vw = innerWidth, vh = innerHeight, bad = [], warn = [];
    const root = (o.root && document.querySelector(o.root)) || document.body;
    const all = [...root.querySelectorAll('*')];
    const opa = new Map();
    const opacity = el => { if (!el || el === document.documentElement) return 1; if (opa.has(el)) return opa.get(el); const v = (+getComputedStyle(el).opacity || 0) * opacity(el.parentElement); opa.set(el, v); return v; };
    const vis = el => { const s = getComputedStyle(el); if (s.visibility === 'hidden' || s.display === 'none') return false; const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && opacity(el) > .05; };
    const nm = el => (el.innerText || el.getAttribute('aria-label') || el.dataset?.dockBtn || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 20);
    /** 中身があふれて スクロールになっている親 */
    const scroller = el => { for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 3) return p; if (/auto|scroll/.test(s.overflowX) && p.scrollWidth > p.clientWidth + 3) return p; } return null; };
    /** いちばん手前に見えているか(別の層の下に隠れた物は数えない) */
    const front = el => { const r = el.getBoundingClientRect(), x = Math.min(vw - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(vh - 1, Math.max(0, r.top + r.height / 2)), e = document.elementFromPoint(x, y); return !!e && (e === el || el.contains(e) || e.contains(el)); };
    const own = el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
    /** マウスで押す広い画面は 押す所が小さめでも足りる。横向きのスマホは 高さが 400 もなく、縮めて入れるしかない(Fit が「縦にすると 大きく遊べます」と1回出す)。小ささは だめでなく注意に落とす */
    const fine = vw >= 700 && vh >= 500, lying = vw > vh && vh < 500;
    /** ページごと送って読む作りの場面では、下にある押す所は「届く」。だめでなく注意にする */
    const pageScroll = !!o.scroll && document.documentElement.scrollHeight > vh + 3;
    /** ボタンの字が 枠の外に出ているか(光の帯など 字でない飾りは数えない) */
    const textOut = el => { const q = el.getBoundingClientRect(), w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) if (r.width > 1 && (r.right > q.right + 3 || r.left < q.left - 3 || r.bottom > q.bottom + 3 || r.top < q.top - 3)) return true; } return false; };

    /** 場面の縮み。字や押す所の見た目の大きさは 作った大きさ × これ */
    const fitK = el => +(el.closest('[data-fit]')?.dataset.fit || 1) || 1;
    const sAll = [root.closest('[data-fit]'), ...root.querySelectorAll('[data-fit]')].filter(Boolean).map(e => +e.dataset.fit || 1), s = sAll.length ? Math.min(...sAll) : 1;
    if (s < .72) (lying ? warn : bad).push(`縮みすぎ(${s})`);

    // 1. 場面の中がスクロールになっている(スクロールして読む作りの場面は数えない)。
    //    場面の根そのもの・その親が 送る箱になっている形も数える(仲間になった場面は 根の親が送る箱で、進むボタンが下に出ても 見落としていた)
    const ups = []; if (root !== document.body) for (let p = root; p && p !== document.body && p !== document.documentElement; p = p.parentElement) { ups.push(p); if (getComputedStyle(p).position === 'fixed') break; }
    if (!o.scroll) for (const el of [...ups, ...all]) { const s = getComputedStyle(el); if (!/auto|scroll/.test(s.overflowY) || !vis(el)) continue; const d = el.scrollHeight - el.clientHeight; if (d > 3) bad.push(`中がスクロール +${d}px(${el.clientHeight}の枠に${el.scrollHeight})`); }

    // 2. 押す所: 画面の外・小さい・字があふれる
    const btns = [...root.querySelectorAll('button, a[href], [role=button], input, select, textarea')].filter(vis);
    for (const el of btns) {
        const r = el.getBoundingClientRect(), sc = scroller(el);
        if (!sc) {
            if (r.right > vw + 2 || r.left < -2) bad.push(`横の外: ${nm(el)}`);
            else if (r.bottom > vh + 2 || r.top < -2) (pageScroll ? warn : bad).push(`${r.top < -2 ? '上' : '下'}に切れる ${Math.round(r.top < -2 ? -r.top : r.bottom - vh)}px: ${nm(el)}`);
        }
        const inView = r.top >= -2 && r.bottom <= vh + 2 && r.left >= -2 && r.right <= vw + 2;
        if (inView && el.tagName === 'BUTTON' && !el.disabled && front(el) && (el.innerText || '').trim()) {
            const m = Math.min(r.width, r.height);
            if (m < (fine ? 20 : 24)) (lying ? warn : bad).push(`押す所が小さい(${Math.round(r.width)}x${Math.round(r.height)}): ${nm(el)}`);
            else if (m < (fine ? 24 : 32)) warn.push(`小さめ(${Math.round(r.width)}x${Math.round(r.height)}): ${nm(el)}`);
        }
        const cs = getComputedStyle(el);
        if (el.tagName === 'BUTTON' && cs.overflow !== 'visible' && !/ellipsis/.test(cs.textOverflow) && textOut(el)) bad.push(`字があふれる: ${nm(el)}`);
    }

    // 3. 字: 縦につぶれる / 単語が途中で折れる / 画面や枠の外に切れる
    const clip = el => { for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) { const s = getComputedStyle(p); if (/hidden|clip/.test(s.overflowX + s.overflowY)) return p; if (/auto|scroll/.test(s.overflowX + s.overflowY)) return null; } return null; };
    for (const el of all) {
        const t = own(el); if (t.length < 2 || !vis(el)) continue;
        const s = getComputedStyle(el); if (s.writingMode !== 'horizontal-tb') continue;
        const k = fitK(el), fs = (parseFloat(s.fontSize) || 14) * k, r = el.getBoundingClientRect();
        // 縮めた結果、字が読めない大きさになっていないか(縮めていない場面の字の大きさは 作りの話なので 数えない)。
        // 8px 未満 = だめ(レベルや保留の小さい札でも読めない) / 9.5px 未満 = 注意。いちばん低い画面(X の中の 375x495)で 10.5px の札が 8.4px になるのは 通す
        if (k < 1 && r.bottom > 0 && r.top < vh && t.length >= 2) { if (fs < 8) (lying ? warn : bad).push(`字が小さい(${fs.toFixed(1)}px): ${t.slice(0, 14)}`); else if (fs < 9.5) warn.push(`字が小さめ(${fs.toFixed(1)}px): ${t.slice(0, 14)}`); }
        if (t.length >= 5 && r.width < fs * 2.4 && r.height > fs * 4.6) bad.push(`字が縦に つぶれる(幅${Math.round(r.width)}): ${t.slice(0, 14)}`);
        // 英単語が途中で折れる(commitmen / t)
        if (/[A-Za-z]{5,}/.test(t) && t.length < 160) for (const n of el.childNodes) {
            if (n.nodeType !== 3) continue; const re = /[A-Za-z][A-Za-z'’-]{4,}/g; let m;
            while ((m = re.exec(n.textContent))) { const g = document.createRange(); g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); const tops = new Set([...g.getClientRects()].filter(q => q.width > 1).map(q => Math.round(q.top / 4))); if (tops.size > 1) { bad.push(`単語が途中で折れる: ${m[0]}`); break; } }
        }
        if (scroller(el)) continue;
        const inFront = () => { const x = Math.min(vw - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(vh - 1, Math.max(0, r.top + r.height / 2)), e = document.elementFromPoint(x, y); return !!e && (e === el || el.contains(e) || e.contains(el)); };
        if ((r.bottom > vh + 3 || r.top < -3 || r.right > vw + 3 || r.left < -3) && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw && inFront()) warn.push(`画面の外に かかる字: ${t.slice(0, 14)}`);
        const c = clip(el);
        if (c && !/ellipsis/.test(s.textOverflow) && !/ellipsis/.test(getComputedStyle(c).textOverflow) && s.webkitLineClamp === 'none') {
            const q = c.getBoundingClientRect();
            if ((r.right > q.right + 3 || r.left < q.left - 3 || r.bottom > q.bottom + 3 || r.top < q.top - 3) && r.bottom > q.top && r.top < q.bottom && r.right > q.left && r.left < q.right && q.width > 20 && q.height > 12 && inFront()) warn.push(`枠で切れる字: ${t.slice(0, 14)}`);
        }
    }

    // 4. 押す所どうしが重なる(手前に見えている物だけ)
    const fb = btns.filter(el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < vh && !el.disabled && front(el); });
    for (let i = 0; i < fb.length; i++) for (let j = i + 1; j < fb.length; j++) {
        const a = fb[i], b = fb[j]; if (a.contains(b) || b.contains(a)) continue; const p = a.getBoundingClientRect(), q = b.getBoundingClientRect();
        const ox = Math.min(p.right, q.right) - Math.max(p.left, q.left), oy = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
        if (ox > 6 && oy > 6) bad.push(`押す所が重なる(${Math.round(ox)}x${Math.round(oy)}): ${nm(a)} / ${nm(b)}`);
    }

    // 5. ページごと横にはみ出す
    if (document.documentElement.scrollWidth > vw + 2) bad.push(`ページが横に ${document.documentElement.scrollWidth - vw}px`);
    return { bad: [...new Set(bad)], warn: [...new Set(warn)], s };
};

/** 2回数えて、両方に出た物だけを返す(動いている途中の物を はじく) */
export const fitLook = async (page, o, gap = 450) => {
    const a = await page.evaluate(fitCheck, o); if (!a.bad.length && !a.warn.length) return a;
    await new Promise(r => setTimeout(r, gap));
    const b = await page.evaluate(fitCheck, o), key = s => s.replace(/[0-9.]+/g, '#'), ka = new Set(a.bad.map(key)), wa = new Set(a.warn.map(key));
    return { bad: b.bad.filter(x => ka.has(key(x))), warn: b.warn.filter(x => wa.has(key(x))), s: Math.min(a.s, b.s) };
};
