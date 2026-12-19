import { useMemo, useState } from 'react';
import { VISUAL_PRESETS, type VisualPreset } from '../../lib/visualPresets';
import { BuildFigure } from '../practice/Visuals';
import { IconSearch } from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

type Cat = 'all' | 'space' | 'bio' | 'phys' | 'tech' | 'soc';

const CAT_LABEL: Record<Cat, string> = {
  all: 'Alle',
  space: 'Erde & Weltall',
  bio: 'Biologie',
  phys: 'Physik & Chemie',
  tech: 'Informatik',
  soc: 'Wirtschaft & Recht',
};

const CAT_OF: Record<string, Cat> = {
  sonnensystem: 'space', mondphasen: 'space', erdschichten: 'space', wasserkreislauf: 'space', vulkan: 'space', treibhauseffekt: 'space',
  anatomie: 'bio', herz: 'bio', blutkreislauf: 'bio', atmung: 'bio', gehirn: 'bio', zelle: 'bio', dna: 'bio', synapse: 'bio', fotosynthese: 'bio',
  stromkreis: 'phys', tragflaeche: 'phys', optik: 'phys', atom: 'phys', motor: 'phys', hebel: 'phys', aggregatzustaende: 'phys', saeure_base: 'phys',
  computer: 'tech', internet: 'tech', datenbank: 'tech',
  ieee754_double: 'tech', twos_complement: 'tech', stack_heap: 'tech', array_memory: 'tech',
  wirtschaftskreislauf: 'soc', angebot_nachfrage: 'soc', gewaltenteilung: 'soc', musik_kreis: 'soc',
};

/** Interactive Master-Detail Studio for all 30 handcrafted animated Studyflix visual presets. */
export function VisualLibraryTool() {
  const [cat, setCat] = useState<Cat>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(VISUAL_PRESETS[0].id);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VISUAL_PRESETS.filter((p) => {
      if (cat !== 'all' && (CAT_OF[p.id] ?? 'phys') !== cat) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.id.includes(q) ||
        p.tags.some((t) => t.includes(q))
      );
    });
  }, [cat, query]);

  const active: VisualPreset = VISUAL_PRESETS.find((p) => p.id === selectedId) ?? filtered[0] ?? VISUAL_PRESETS[0];

  return (
    <section className="panel visual-lib">
      <div className="panel-head">
        <div>
          <h2>Interaktive Grafik-Bibliothek</h2>
          <p className="muted small">
            Alle {VISUAL_PRESETS.length} animierten Lern-Szenen direkt erkunden – links auswählen, rechts Bestandteile anklicken &amp; Zustände umschalten.
          </p>
        </div>
      </div>

      <div className="visual-lib-studio">
        <aside className="visual-lib-sidebar" aria-label="Grafik-Szenen">
          <label className="search visual-lib-search">
            <IconSearch size={15} />
            <input
              type="search"
              placeholder="Thema suchen (z. B. Herz, Motor, pH …)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>

          <div className="chips">
            {(Object.keys(CAT_LABEL) as Cat[]).map((c) => (
              <button key={c} type="button" className={'chip' + (cat === c ? ' on' : '')} onClick={() => setCat(c)}>
                {CAT_LABEL[c]}
              </button>
            ))}
          </div>

          <div className="visual-lib-list" role="listbox" aria-label="Szenen-Liste">
            {filtered.map((p) => {
              const on = p.id === active.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="option"
                  aria-selected={on}
                  className={'visual-lib-card' + (on ? ' on' : '')}
                  onClick={() => setSelectedId(p.id)}
                >
                  <div className="visual-lib-card-head">
                    <b>{p.title}</b>
                    {p.states?.length ? <span className="badge ok">{p.states.length} Zustände</span> : null}
                  </div>
                  <small className="muted">{p.summary}</small>
                  <span className="visual-lib-meta">{p.parts.length} klickbare Teile</span>
                </button>
              );
            })}
            {!filtered.length && <p className="muted small">Keine Grafik passt zur Suche „{query}“.</p>}
          </div>
        </aside>

        <div className="visual-lib-stage-col">
          <div className="visual-lib-stage">
            <BuildFigure
              key={active.id}
              diagram={{ type: 'preset', preset: active.id, title: active.title }}
              caption={active.summary}
            />
          </div>
          <div className="row-gap between" style={{ marginTop: 10, flexWrap: 'wrap' }}>
            <small className="muted">
              <b>{active.title}</b> · {active.parts.length} interaktive Bestandteile
            </small>
            <SaveCardButton
              compact
              front={`${active.title} – Aufbau & Funktion?`}
              back={`${active.summary}${active.parts.length ? `\n\nBestandteile:\n${active.parts.slice(0, 8).map((p) => `- **${p.label}**: ${p.note}`).join('\n')}` : ''}`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
