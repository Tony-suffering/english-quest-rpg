import type { CSSProperties } from 'react';
/**
 * 戻る・とじる のボタンは、どの画面でもこの1つの形(2026-12-22 本人「戻るボタンとか小さいよね？そいうところだよUIUX」)。
 * 画面ごとに 12px の札・下線の文字・正方形の枠と ばらばらだった。高さ48px・文字15px・同じ金の縁。
 * 戻る = 「← 旅へ」のように矢印つきで左上、とじる = 引き出しの右上。
 */
export const BACK: CSSProperties = {
    flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box',
    minWidth: 84, minHeight: 48, padding: '0 18px', borderRadius: 14, border: '1.5px solid rgba(246,200,95,.75)',
    background: 'linear-gradient(180deg, #3A2C12, #1C150A)', boxShadow: 'inset 0 1px 0 rgba(255,246,200,.22), 0 3px 10px rgba(0,0,0,.45)',
    color: '#FFF6D8', fontFamily: 'inherit', fontSize: 15, fontWeight: 900, letterSpacing: 1, lineHeight: 1, whiteSpace: 'nowrap', textDecoration: 'none', cursor: 'pointer',
};
