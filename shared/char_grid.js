/* ==========================================================================
   國小二年級學習網頁 — 課本大型田字格＋右側注音與易錯筆畫拆解組件 (char_grid.js)
   支援瀏覽器 (window.G2CharGrid) 與 Node.js 測試 (module.exports)
   ========================================================================== */
(function (root, factory) {
  let rubyEngine = null;
  if (typeof module === 'object' && module.exports) {
    try {
      rubyEngine = require('./ruby_override.js');
    } catch (e) {
      rubyEngine = null;
    }
  } else if (root && root.G2RubyEngine) {
    rubyEngine = root.G2RubyEngine;
  }
  const api = factory(rubyEngine, root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.G2CharGrid = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (rubyEngine, root) {
  'use strict';

  function getRubyEngine() {
    if (rubyEngine) return rubyEngine;
    if (root && root.G2RubyEngine) return root.G2RubyEngine;
    return null;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderTianSvg(strokeColor) {
    const color = strokeColor || '#fca5a5';
    return (
      '<svg class="char-tian-svg" viewBox="0 0 100 100" aria-hidden="true">' +
      '<line x1="50" y1="0" x2="50" y2="100" stroke="' + color + '" stroke-width="1.5" stroke-dasharray="4 3" />' +
      '<line x1="0" y1="50" x2="100" y2="50" stroke="' + color + '" stroke-width="1.5" stroke-dasharray="4 3" />' +
      '</svg>'
    );
  }

  function formatTipWithHighlight(tip, highlightPart) {
    const safeTip = escapeHtml(tip || '');
    if (!highlightPart) return safeTip;
    const safeHighlight = escapeHtml(highlightPart);
    return safeTip.split(safeHighlight).join('<strong class="char-err-highlight">' + safeHighlight + '</strong>');
  }

  /**
   * 產生「課本大型田字格＋右側等高直排注音框＋部首／筆畫＋紅字易錯筆畫提醒」卡片
   * @param {object} spec { char, bopomofo, radical, strokes, tip, highlightPart }
   */
  function renderCharCard(spec) {
    const s = spec || {};
    const ch = escapeHtml(s.char || '');
    const eng = getRubyEngine();
    const zyHtml = eng ? eng.renderToneParts(s.bopomofo || '') : escapeHtml(s.bopomofo || '');

    let metaHtml = '';
    if (s.radical) {
      metaHtml += '<span class="char-meta-badge">🧩 部首：' + escapeHtml(s.radical) + '</span>';
    }
    if (s.strokes) {
      metaHtml += '<span class="char-meta-badge">✍️ 總筆畫：' + escapeHtml(String(s.strokes)) + ' 畫</span>';
    }

    const tipHtml = s.tip
      ? '<div class="char-tip-box">⚠️ ' + formatTipWithHighlight(s.tip, s.highlightPart) + '</div>'
      : '';

    return (
      '<div class="char-grid-card" data-char="' + ch + '">' +
      '<div class="char-grid-main">' +
      '<div class="char-box">' + renderTianSvg('#fca5a5') + '<span class="char-glyph">' + ch + '</span></div>' +
      '<div class="char-zy-col" aria-label="注音 ' + escapeHtml(s.bopomofo || '') + '">' + zyHtml + '</div>' +
      '</div>' +
      (metaHtml ? '<div class="char-meta-row">' + metaHtml + '</div>' : '') +
      tipHtml +
      '</div>'
    );
  }

  /**
   * 批次渲染多字生字田字格清單
   */
  function renderCharCardList(items) {
    if (!Array.isArray(items) || !items.length) return '';
    return '<div class="char-grid-list">' + items.map(renderCharCard).join('') + '</div>';
  }

  /**
   * 產生 A4 考卷列印專用的右側注音田字格（支持寫國字 / 寫注音 / 全空）
   * @param {object} spec { char, bopomofo, mode: 'write_char' | 'write_zy' | 'both' }
   */
  function renderBlankGridForPrint(spec) {
    const s = spec || {};
    const mode = s.mode || 'write_char';
    const eng = getRubyEngine();

    const showChar = mode === 'write_zy';
    const showZy = mode === 'write_char';

    const charContent = showChar
      ? '<span class="print-tian-glyph">' + escapeHtml(s.char || '') + '</span>'
      : '';
    const zyContent = showZy
      ? (eng ? eng.renderToneParts(s.bopomofo || '') : escapeHtml(s.bopomofo || ''))
      : '';

    return (
      '<span class="print-char-slot" data-mode="' + escapeHtml(mode) + '">' +
      '<span class="print-tian-box">' + renderTianSvg('#cbd5e1') + charContent + '</span>' +
      '<span class="print-zy-box">' + zyContent + '</span>' +
      '</span>'
    );
  }

  return {
    renderTianSvg: renderTianSvg,
    renderCharCard: renderCharCard,
    renderCharCardList: renderCharCardList,
    renderBlankGridForPrint: renderBlankGridForPrint
  };
});
