// 日本語の改行位置を整える（2026-12-16 道具箱ページ用）
// ビルド後のHTMLの本文テキストに、BudouXで文節の区切り（<wbr>）を入れる。
// 対応するCSS（word-break: keep-all）は、対象ページ側に書く。
// 型番（KN-818、Wi-Fi など）は途中で折れないよう、nowrap の span で包む。
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { loadDefaultJapaneseParser } from 'budoux';

const JA = /[぀-ヿ㐀-鿿]/;
const MODEL = /[A-Za-z0-9]+(?:[-‐/][A-Za-z0-9]+)+/g;
const SKIP = new Set(['script', 'style', 'svg', 'textarea', 'title', 'head']);

function processText(text, parser) {
  // 文字参照（&amp; など）の途中で区切らない
  return text
    .split(/(&[#a-zA-Z0-9]+;)/)
    .map((part) => {
      if (part.startsWith('&') && part.endsWith(';')) return part;
      let out = part;
      if (JA.test(out)) out = parser.parse(out).join('<wbr>');
      return out.replace(MODEL, (m) => `<span class="nobr">${m}</span>`);
    })
    .join('');
}

export function transformHtml(html, parser = loadDefaultJapaneseParser()) {
  const tokens = html.split(/(<[^>]+>)/);
  const stack = [];
  return tokens
    .map((tok) => {
      if (tok.startsWith('<')) {
        const m = tok.match(/^<\/?([a-zA-Z0-9-]+)/);
        if (m) {
          const name = m[1].toLowerCase();
          if (SKIP.has(name)) {
            if (tok.startsWith('</')) stack.pop();
            else if (!tok.endsWith('/>')) stack.push(name);
          }
        }
        return tok;
      }
      if (stack.length || !tok.trim()) return tok;
      return processText(tok, parser);
    })
    .join('');
}

export default function budouxLinebreak({ pages = [] } = {}) {
  return {
    name: 'budoux-linebreak',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const parser = loadDefaultJapaneseParser();
        for (const page of pages) {
          const file = path.join(root, page, 'index.html');
          const html = await readFile(file, 'utf-8');
          await writeFile(file, transformHtml(html, parser));
          logger.info(`改行位置を整えました: /${page}/`);
        }
      },
    },
  };
}
