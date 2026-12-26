import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  buildElementQuizQuestion,
  ELEMENT_CAT_LABEL,
  electronConfig,
  elementHeatmapRatio,
  elementOrbitDiagram,
  ELEMENTS,
  nobleGasConfig,
  type ChemElement,
  type ElementCat,
  type HeatmapMetric,
} from '../../lib/periodicTable';
import { addXp } from '../../lib/store';
import { playUi } from '../../lib/uiSound';
import { BuildFigure } from '../practice/Visuals';
import { IconCheck, IconSearch, IconSparkle } from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

const HEATMAP_OPTIONS: Array<{ id: HeatmapMetric; label: string }> = [
  { id: 'category', label: 'Kategorien' },
  { id: 'en', label: 'Elektronegativität' },
  { id: 'mass', label: 'Atommasse' },
  { id: 'shells', label: 'Schalen' },
  { id: 'valence', label: 'Valenzelektronen' },
];

/** Interactive 118-element Periodic Table 2.0 with orbital config, heatmaps, cross-tool links & XP quiz. */
export function PeriodicTableTool() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<ElementCat | 'all'>('all');
  const [heatmap, setHeatmap] = useState<HeatmapMetric>('category');
  const [selectedZ, setSelectedZ] = useState<number>(() => {
    const paramEl = searchParams.get('el')?.trim();
    if (paramEl) {
      const hit = ELEMENTS.find(
        (e) =>
          e.sym.toLowerCase() === paramEl.toLowerCase() ||
          String(e.z) === paramEl ||
          e.name.toLowerCase() === paramEl.toLowerCase(),
      );
      if (hit) return hit.z;
    }
    return 6;
  });

  useEffect(() => {
    const paramEl = searchParams.get('el')?.trim();
    if (!paramEl) return;
    const hit = ELEMENTS.find(
      (e) =>
        e.sym.toLowerCase() === paramEl.toLowerCase() ||
        String(e.z) === paramEl ||
        e.name.toLowerCase() === paramEl.toLowerCase(),
    );
    if (hit) setSelectedZ(hit.z);
  }, [searchParams]);

  // Interactive Quiz state
  const [quizActive, setQuizActive] = useState(false);
  const [quizSeed, setQuizSeed] = useState(1);
  const [quizPickZ, setQuizPickZ] = useState<number | null>(null);
  const [quizStreak, setQuizStreak] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const selected: ChemElement = ELEMENTS.find((e) => e.z === selectedZ) ?? ELEMENTS[0];
  const orbitDiagram = useMemo(() => elementOrbitDiagram(selected), [selected]);
  const fullCfg = useMemo(() => electronConfig(selected.z), [selected.z]);
  const nobleCfg = useMemo(() => nobleGasConfig(selected.z), [selected.z]);
  const question = useMemo(() => buildElementQuizQuestion(quizSeed), [quizSeed]);

  const matches = (e: ChemElement) => {
    if (cat !== 'all' && e.cat !== cat) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return e.name.toLowerCase().includes(q) || e.sym.toLowerCase() === q || String(e.z) === q;
  };

  const answerQuiz = (z: number) => {
    if (quizPickZ !== null) return;
    setQuizPickZ(z);
    setSelectedZ(z);
    if (z === question.targetZ) {
      playUi('right');
      addXp(15);
      setQuizStreak((s) => s + 1);
      setQuizScore((s) => s + 1);
    } else {
      playUi('wrong');
      setQuizStreak(0);
    }
  };

  const nextQuizQuestion = () => {
    setQuizSeed((s) => s + 1);
    setQuizPickZ(null);
    setShowHint(false);
  };

  return (
    <section className="panel ptable-tool">
      <div className="panel-head">
        <div>
          <h2>Interaktives Periodensystem 2.0</h2>
          <p className="muted small">
            Orbital-Konfiguration, Eigenschafts-Heatmaps, direktes Quiz mit XP und 1-Klick-Sprung ins 3D-Atommodell oder Chemie-Labor.
          </p>
        </div>
        <div className="seg compact">
          <button
            type="button"
            className={!quizActive ? 'on' : ''}
            onClick={() => setQuizActive(false)}
          >
            Entdecken
          </button>
          <button
            type="button"
            className={quizActive ? 'on' : ''}
            onClick={() => setQuizActive(true)}
          >
            Element-Quiz
          </button>
        </div>
      </div>

      {quizActive && (
        <div className="ptable-quiz-card">
          <div className="ptable-quiz-head">
            <div>
              <span className="badge ok">Serie: {quizStreak}</span>{' '}
              <span className="badge">Richtig: {quizScore}</span>
            </div>
            <button type="button" className="btn ghost sm" onClick={() => setShowHint((v) => !v)}>
              {showHint ? 'Hinweis ausblenden' : 'Hinweis zeigen'}
            </button>
          </div>
          <p className="ptable-quiz-prompt">
            <b>{question.prompt}</b>{' '}
            <small className="muted">(Wähle eine Option oder klicke direkt ins PSE)</small>
          </p>
          {showHint && <p className="muted small">{question.hint}</p>}

          <div className="ptable-quiz-opts">
            {question.options.map((opt) => {
              const answered = quizPickZ !== null;
              const isTarget = answered && opt.z === question.targetZ;
              const isWrong = answered && quizPickZ === opt.z && opt.z !== question.targetZ;
              return (
                <button
                  key={opt.z}
                  type="button"
                  disabled={answered}
                  className={`chip ptable-quiz-opt${isTarget ? ' on' : ''}${isWrong ? ' wrong' : ''}`}
                  onClick={() => answerQuiz(opt.z)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {quizPickZ !== null && (
            <div className="ptable-quiz-foot">
              {quizPickZ === question.targetZ ? (
                <span className="form-ok">
                  <IconCheck size={14} /> Richtig! +15 XP
                </span>
              ) : (
                <span className="muted small">
                  Gesucht war{' '}
                  <b>{ELEMENTS.find((e) => e.z === question.targetZ)?.name}</b> (Z = {question.targetZ}).
                </span>
              )}
              <button type="button" className="btn primary sm" onClick={nextQuizQuestion}>
                Nächste Frage →
              </button>
            </div>
          )}
        </div>
      )}

      <div className="ptable-inspector">
        <div className="ptable-detail">
          <div className={`ptable-hero cat-${selected.cat}`}>
            <span className="ptable-hero-z">{selected.z}</span>
            <b className="ptable-hero-sym">{selected.sym}</b>
            <span className="ptable-hero-name">{selected.name}</span>
            <small>{selected.mass.toString().replace('.', ',')} u</small>
          </div>
          <div className="ptable-info">
            <div className="ptable-stats">
              <span className="badge">{ELEMENT_CAT_LABEL[selected.cat]}</span>
              <span className="badge">Zustand: {selected.state}</span>
              {selected.en !== undefined && <span className="badge">EN: {selected.en.toString().replace('.', ',')}</span>}
              <span className="badge">Schalen: {selected.shells.join(' · ')}</span>
              <span className="badge ok" title={`Vollständig: ${fullCfg}`}>
                Konfig: {nobleCfg}
              </span>
            </div>
            <small className="muted mono" style={{ display: 'block', marginTop: 4 }}>
              Orbitale: {fullCfg}
            </small>
            <p className="ptable-note">{selected.note}</p>
            <div className="row-gap" style={{ marginTop: 6, flexWrap: 'wrap' }}>
              <SaveCardButton
                compact
                front={`${selected.name} (${selected.sym}) – Ordnungszahl, Masse & Gruppe?`}
                back={`Ordnungszahl Z = ${selected.z} · Atommasse: ${selected.mass.toString().replace('.', ',')} u · Gruppe: ${ELEMENT_CAT_LABEL[selected.cat]} · Zustand: ${selected.state}${selected.en !== undefined ? ` · EN: ${selected.en.toString().replace('.', ',')}` : ''} · Konfig: ${nobleCfg}\n${selected.note}`}
                hint={`Schalen: ${selected.shells.join(' · ')}`}
              />
              <Link
                className="btn outline sm"
                to={`/tools?tab=models3d&model=atom&el=${encodeURIComponent(selected.sym)}`}
              >
                <IconSparkle size={13} /> 3D-Atommodell
              </Link>
              <Link
                className="btn outline sm"
                to={`/tools?tab=science&sub=chemistry&el=${encodeURIComponent(selected.sym)}`}
              >
                Chemie-Labor
              </Link>
            </div>
          </div>
        </div>

        <div className="ptable-orbit">
          <BuildFigure key={selected.z} diagram={orbitDiagram} />
        </div>
      </div>

      <div className="visual-lib-controls">
        <label className="search visual-lib-search">
          <IconSearch size={15} />
          <input
            type="search"
            placeholder="Element suchen (z. B. Gold, Au, 79, Sauerstoff …)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>

        <div className="ptable-heatmap-bar">
          <small className="muted">Heatmap:</small>
          <div className="seg compact wrap">
            {HEATMAP_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={heatmap === opt.id ? 'on' : ''}
                onClick={() => setHeatmap(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="chips">
          <button type="button" className={'chip' + (cat === 'all' ? ' on' : '')} onClick={() => setCat('all')}>
            Alle
          </button>
          {(Object.keys(ELEMENT_CAT_LABEL) as ElementCat[]).map((c) => (
            <button key={c} type="button" className={`chip ptable-chip cat-${c}${cat === c ? ' on' : ''}`} onClick={() => setCat(c)}>
              {ELEMENT_CAT_LABEL[c]}
            </button>
          ))}
        </div>
      </div>

      <div className="ptable-scroll">
        <div className="ptable-grid" role="grid" aria-label="Periodensystem der Elemente">
          {ELEMENTS.map((e) => {
            const hit = matches(e);
            const on = e.z === selected.z;
            const heatRatio = elementHeatmapRatio(e, heatmap);
            const heatStyle =
              heatRatio !== null
                ? {
                    gridColumn: e.col,
                    gridRow: e.row,
                    background: `hsla(${Math.round(200 - heatRatio * 175)}, 78%, 48%, ${0.14 + heatRatio * 0.44})`,
                    borderColor: `hsla(${Math.round(200 - heatRatio * 175)}, 78%, 55%, 0.65)`,
                  }
                : { gridColumn: e.col, gridRow: e.row };
            const heatHint =
              heatmap === 'en'
                ? e.en !== undefined
                  ? `EN ${e.en}`
                  : 'EN –'
                : heatmap === 'mass'
                ? `${Math.round(e.mass)} u`
                : heatmap === 'shells'
                ? `${e.shells.length} Sch.`
                : heatmap === 'valence'
                ? `${e.shells[e.shells.length - 1]} Val.`
                : '';

            return (
              <button
                key={e.z}
                type="button"
                className={`ptable-cell cat-${e.cat}${heatRatio !== null ? ' heat' : ''}${on ? ' on' : ''}${hit ? '' : ' dim'}`}
                style={heatStyle}
                title={`${e.z} ${e.name} (${e.sym}) – ${e.mass} u · ${nobleGasConfig(e.z)}`}
                aria-pressed={on}
                onClick={() => (quizActive ? answerQuiz(e.z) : setSelectedZ(e.z))}
              >
                <small>{e.z}</small>
                <b>{e.sym}</b>
                <span>{heatHint || e.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
