/**
 * Generates a clean print/PDF study handbook HTML document for a Skill (stages, cheat sheets, theory bites, examples).
 */
import { escapeHtml } from './content';
import { PALETTES, renderDiagram } from './diagram';
import { taskList, type PracticeFigure } from './practice';
import type { Skill } from './skills';
import { download } from './util';

function mdLightToHtml(md: string): string {
  return escapeHtml(md)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\n\n+/g, '</p><p>')
    .replace(/\n/g, '<br>');
}

function printFigureHtml(f: PracticeFigure): string {
  const svg = renderDiagram(f.diagram, { ...PALETTES.light, bg: '#ffffff' });
  return `<figure class="print-fig">${svg}${f.caption ? `<figcaption>${escapeHtml(f.caption)}</figcaption>` : ''}</figure>`;
}

export function buildSkillHandbookHtml(skill: Skill): string {
  const stagesHtml = skill.stages
    .map((st, idx) => {
      const sheetHtml = st.sheet
        ? `<div class="sheet-box"><h4>Spickzettel</h4><p>${mdLightToHtml(st.sheet)}</p></div>`
        : '';
      const lessonsHtml = st.lessons
        .map((l) => {
          const figs = l.set?.figures ?? [];
          const usedFigs = new Set<number>();
          const bites = (l.set?.bites ?? [])
            .map((b) => {
              const figHtml =
                b.figure !== undefined && figs[b.figure]
                  ? (usedFigs.add(b.figure), printFigureHtml(figs[b.figure]))
                  : '';
              return `<div class="bite"><b>${escapeHtml(b.title)}</b><p>${mdLightToHtml(b.text)}</p>${figHtml}</div>`;
            })
            .join('');
          const extraFigs = figs
            .map((f, fIdx) => (usedFigs.has(fIdx) ? '' : printFigureHtml(f)))
            .join('');
          const example = l.set?.example
            ? `<div class="ex"><b>Beispiel:</b> ${mdLightToHtml(l.set.example.problem)}${l.set.example.steps.length ? `<ol>${l.set.example.steps.map((s) => `<li>${mdLightToHtml(s)}</li>`).join('')}</ol>` : ''}${l.set.example.answer ? `<p><b>Ergebnis:</b> ${mdLightToHtml(l.set.example.answer)}</p>` : ''}${l.set.example.figure ? printFigureHtml(l.set.example.figure) : ''}</div>`
            : '';
          const count = l.set ? taskList(l.set).length : 0;
          const noteHtml = l.note?.trim() ? `<div class="note-box"><b>Eigene Notiz:</b><p>${mdLightToHtml(l.note)}</p></div>` : '';
          return `<article class="lesson"><h3>${escapeHtml(l.title)}</h3><p class="goal">${escapeHtml(l.goal || '')}${count ? ` · ${count} Übungsaufgaben` : ''}</p>${bites}${extraFigs}${example}${noteHtml}</article>`;
        })
        .join('');
      return `<section class="stage"><h2>Stufe ${idx + 1}: ${escapeHtml(st.name)}</h2>${st.goal ? `<p class="muted">${escapeHtml(st.goal)}</p>` : ''}${sheetHtml}${lessonsHtml}</section>`;
    })
    .join('');

  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>${escapeHtml(skill.title)} – Merkora Handbuch</title>
<style>
  body { font-family: system-ui, -apple-system, Segoe UI, sans-serif; color: #162221; max-width: 820px; margin: 28px auto; padding: 0 20px; line-height: 1.55; font-variant-ligatures: none; }
  h1 { margin: 0 0 6px; font-size: 26px; }
  .meta { color: #526765; margin: 0 0 22px; font-size: 13px; }
  .stage { page-break-inside: avoid; margin-bottom: 28px; border-top: 2px solid #d5e3e1; padding-top: 14px; }
  h2 { margin: 0 0 4px; font-size: 19px; color: #0b6b63; }
  .sheet-box { background: #f2f8f7; border-left: 4px solid #0b6b63; padding: 10px 14px; border-radius: 6px; margin: 10px 0 14px; }
  .sheet-box h4 { margin: 0 0 4px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.04em; color: #0b6b63; }
  .lesson { margin: 12px 0; padding: 10px 12px; border: 1px solid #e1ebe9; border-radius: 8px; }
  .lesson h3 { margin: 0 0 4px; font-size: 15px; }
  .goal { margin: 0 0 8px; font-size: 12.5px; color: #5a6d6b; }
  .bite { margin: 6px 0; }
  .ex { margin: 8px 0 0; background: #fffbf0; padding: 8px 10px; border-radius: 6px; border: 1px solid #f0dfb4; }
  .note-box { margin: 8px 0 0; background: #f6f8fa; padding: 8px 10px; border-radius: 6px; border-left: 3px solid #6b8785; }
  .note-box p { margin: 4px 0 0; }
  .print-fig { margin: 10px 0; padding: 8px; border: 1px solid #e1ebe9; border-radius: 8px; background: #fff; text-align: center; page-break-inside: avoid; }
  .print-fig svg { max-width: 100%; height: auto; max-height: 280px; }
  .print-fig figcaption { font-size: 12px; color: #526765; margin-top: 4px; }
  code { background: #eef3f2; padding: 1px 5px; border-radius: 4px; font-size: 0.9em; }
  @media print { body { margin: 0; } .no-print { display: none; } }
</style>
</head>
<body>
  <div class="no-print" style="margin-bottom:14px;">
    <button onclick="window.print()" style="padding:8px 14px;border-radius:8px;border:0;background:#0b6b63;color:#fff;font-weight:700;cursor:pointer;">Als PDF drucken / speichern</button>
  </div>
  <h1>${escapeHtml(skill.title)}</h1>
  <p class="meta">Merkora Skill-Handbuch · ${skill.stages.length} ${skill.stages.length === 1 ? 'Stufe' : 'Stufen'} · Thema: ${escapeHtml(skill.topic)}</p>
  ${stagesHtml}
</body>
</html>`;
}

export function openPrintDocument(html: string, fallbackSlug: string) {
  const w = window.open('', '_blank', 'noopener,width=900,height=700');
  if (w) {
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.setTimeout(() => w.print(), 250);
    return;
  }
  // Tauri / popup-blocked fallback: download printable HTML file
  const slug = fallbackSlug.replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 50) || 'merkora-druck';
  download(`${slug}.html`, html, 'text/html');
}

export function printSkillHandbook(skill: Skill) {
  const html = buildSkillHandbookHtml(skill);
  openPrintDocument(html, `${skill.title || 'skill'}-handbuch`);
}
