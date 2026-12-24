'use client';
/**
 * 物語の部品の読みこみが 途中で切れた時(電車の中など)の画面。何も無いと、白い画面に英語のエラーが出て 行き止まりになる。
 * 進みは この端末に残っているので、開き直せば 入口のボタンが「第三夜を聞く」のように 続きからになる。
 */
import { SOLO_CSS } from './look';
import { OOPS } from './script';

export default function KoeError() {
    return (
        <div className="ks-root" data-koe-oops>
            <style>{SOLO_CSS}</style>
            <div className="ks-oops">
                <p className="ks-oops-line">{OOPS.line}</p>
                <button className="ks-go" onClick={() => window.location.reload()}>{OOPS.go}</button>
            </div>
        </div>
    );
}
