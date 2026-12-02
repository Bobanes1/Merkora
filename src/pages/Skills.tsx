import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  IconCalendar,
  IconCheck,
  IconClose,
  IconEdit,
  IconFlame,
  IconFolder,
  IconNote,
  IconPlay,
  IconSearch,
  IconShuffle,
  IconSparkle,
  IconStar,
  IconStarLine,
  IconTrash,
  IconUpload,
} from '../components/Icons';
import { Mascot } from '../components/Mascot';
import { PromptModal } from '../components/Modal';
import { NoKeyNotice } from '../components/NoKey';
import { hasKey } from '../lib/ai';
import { combineMaterialsText, unifiedCourseMaterials } from '../lib/courseDocs';
import { attachSkillFiles, materialAsDeckFile } from '../lib/deckFiles';
import { MATERIAL_ACCEPT, readFileText } from '../lib/files';
import { levelLabel } from '../lib/mockExamCore';
import { pokeMove, type PokeMove } from '../lib/pipLines';
import { DOMAIN_LABEL } from '../lib/practice';
import { materializeSkillBundle } from '../lib/shareBundles';
import { startMiniSkill, startSkill } from '../lib/skillRun';
import { nextLesson, nextStep, pageTopics, skillProgress, skillStreak, skillToday, type Skill } from '../lib/skills';
import { installStarterSkill, STARTER_SKILLS, type StarterSkillMeta } from '../lib/starterSkills';
import { addSkill, deleteSkill, setSettings, updateSkill, useData, type DeckFile } from '../lib/store';
import { CAT_LABEL, MINI_IDEAS, SKILL_IDEAS, TOPIC_CATS, type TopicCat, type TopicIdea } from '../lib/topicPool';
import { notify, undoable } from '../lib/undo';
import { dayKey } from '../lib/util';

const todaySeed = () => Math.floor(Date.now() / 86_400_000);
type SkillStatusFilter = 'all' | 'active' | 'done';
type SkillsMainTab = 'mine' | 'discover';

/** The level for skills: what was typed here, else the one from the mock exam – as its name, not its key („bachelor“). */
function defaultLevel(st: { skillLevel?: string; eduLevel?: string; eduDetail?: string }) {
  if (st.skillLevel !== undefined) return st.skillLevel;
  if (!st.eduLevel) return '';
  return levelLabel(st.eduLevel) + (st.eduDetail ? ` (${st.eduDetail})` : '');
}

function daysUntil(dateIso: string): string {
  const today = dayKey(Date.now());
  const d1 = new Date(`${dateIso}T00:00:00`).getTime();
  const d0 = new Date(`${today}T00:00:00`).getTime();
  const diff = Math.round((d1 - d0) / 86_400_000);
  if (diff < 0) return 'Termin vorbei';
  if (diff === 0) return 'Heute';
  if (diff === 1) return 'Morgen';
  return `in ${diff} Tagen`;
}

/** „Skills“: Active learning by doing with offline Starter Skills + AI Lecture-to-Skill path builder. */
export default function Skills() {
  const data = useData();
  const navigate = useNavigate();
  const skills = data.skills ?? [];
  const st = data.settings;

  const [mainTab, setMainTab] = useState<SkillsMainTab>(() => (skills.length > 0 ? 'mine' : 'discover'));
  const [searchParams, setSearchParams] = useSearchParams();
  const topicInputRef = useRef<HTMLInputElement>(null);
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState(() => defaultLevel(st));
  const [targetDate, setTargetDate] = useState('');
  const [myQuery, setMyQuery] = useState('');
  const [myStatus, setMyStatus] = useState<SkillStatusFilter>('all');
  const [courseFilter, setCourseFilter] = useState<string>('');
  const [renaming, setRenaming] = useState<Skill | null>(null);
  const [onboard, setOnboard] = useState(() => !st.skillOnboarded && skills.length === 0);

  const seed = useMemo(todaySeed, []);
  const [skillPage, setSkillPage] = useState(0);
  const [miniPage, setMiniPage] = useState(0);
  const [skillCat, setSkillCatRaw] = useState<TopicCat | ''>(() => readCat('merkora.skillCat'));
  const [miniCat, setMiniCatRaw] = useState<TopicCat | ''>(() => readCat('merkora.miniCat'));
  const setSkillCat = (c: TopicCat | '') => (setSkillCatRaw(c), setSkillPage(0), saveCat('merkora.skillCat', c));
  const setMiniCat = (c: TopicCat | '') => (setMiniCatRaw(c), setMiniPage(0), saveCat('merkora.miniCat', c));

  const have = skills.flatMap((s) => [s.title, s.topic]);
  const interests = st.skillInterests ?? [];
  const pool = (ideas: TopicIdea[], cat: TopicCat | '') => ideas.filter((x) => !cat || x.cat === cat);
  const preferred = (ideas: TopicIdea[]) => ideas.filter((x) => interests.includes(x.cat)).map((x) => x.t);
  const skillIdeas = pool(SKILL_IDEAS, skillCat);
  const miniIdeas = pool(MINI_IDEAS, miniCat);
  const examples = pageTopics(skillIdeas.map((x) => x.t), 6, seed, skillPage, have, skillCat ? [] : preferred(SKILL_IDEAS));
  const minis = pageTopics(miniIdeas.map((x) => x.t), 4, seed * 7 + 3, miniPage, have, miniCat ? [] : preferred(MINI_IDEAS));
  const ideaOf = (t: string) => SKILL_IDEAS.find((x) => x.t === t) ?? MINI_IDEAS.find((x) => x.t === t);
  const picked = ideaOf(topic);
  const [ownMini, setOwnMini] = useState('');
  const withGoal = (lv: string) => (st.skillGoal ? [lv, `Ziel: ${GOAL_LABEL[st.skillGoal]}`].filter(Boolean).join(' – ') : lv);

  const [material, setMaterial] = useState('');
  const [fileNote, setFileNote] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [dropOver, setDropOver] = useState(false);
  const [linkedCourseId, setLinkedCourseId] = useState('');
  const [linkedFiles, setLinkedFiles] = useState<DeckFile[]>([]);

  const selectedCourse = linkedCourseId ? data.courses.find((c) => c.id === linkedCourseId) : undefined;
  const selectedCourseMats = useMemo(
    () => (selectedCourse ? unifiedCourseMaterials(selectedCourse, data.decks) : []),
    [selectedCourse, data.decks],
  );

  // Courses that actually have >= 1 linked skill (for clean course filter pills in "Meine Skills")
  const linkedCourses = useMemo(() => {
    const ids = new Set(skills.map((s) => s.courseId).filter(Boolean));
    return data.courses.filter((c) => ids.has(c.id));
  }, [skills, data.courses]);

  const continueSkill = useMemo(() => {
    const active = [...skills]
      .filter((s) => {
        if (s.status !== 'active') return false;
        const p = skillProgress(s);
        return p.total === 0 || p.done < p.total;
      })
      .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.updatedAt - a.updatedAt);
    return active[0] ?? null;
  }, [skills]);

  const filterAndSort = (list: Skill[]) => {
    const q = myQuery.trim().toLocaleLowerCase('de');
    return list
      .filter((s) => {
        if (courseFilter && s.courseId !== courseFilter) return false;
        if (q && !`${s.title} ${s.topic} ${DOMAIN_LABEL[s.domain]}`.toLocaleLowerCase('de').includes(q)) return false;
        if (myStatus === 'all') return true;
        const p = skillProgress(s);
        const isDone = s.status === 'active' && p.total > 0 && p.done >= p.total;
        return myStatus === 'done' ? isDone : !isDone;
      })
      .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.updatedAt - a.updatedAt);
  };

  const allBig = skills.filter((s) => !s.mini);
  const allSmall = skills.filter((s) => s.mini);
  const big = filterAndSort(allBig);
  const small = filterAndSort(allSmall);

  const start = () => {
    if (!topic.trim() || !hasKey()) return;
    setSettings({ skillLevel: level });
    const id = startSkill(topic, withGoal(level), material, {
      courseId: linkedCourseId || undefined,
      files: linkedFiles.length ? linkedFiles : undefined,
      targetDate: targetDate || undefined,
    });
    if (files.length) void attachSkillFiles(id, files);
    navigate(`/skills/${id}`);
  };

  const startMini = (t: string) => {
    if (!t.trim() || !hasKey()) return;
    navigate(`/skills/${startMiniSkill(t, level)}`);
  };

  const launchStarter = (meta: StarterSkillMeta) => {
    const res = installStarterSkill(meta.id, skills, { courseId: linkedCourseId || undefined });
    if (res.skill) addSkill(res.skill);
    navigate(`/skills/${res.id}`);
  };

  const pullCourseMaterials = () => {
    if (!selectedCourse || !selectedCourseMats.length) return;
    const text = combineMaterialsText(selectedCourseMats, 60000);
    const dfs = selectedCourseMats.map((m) => materialAsDeckFile(m)).filter((f): f is DeckFile => f !== null);
    if (text) setMaterial((m) => [m, text].filter(Boolean).join('\n\n'));
    if (dfs.length) setLinkedFiles((cur) => [...cur.filter((x) => !dfs.some((d) => d.id === x.id)), ...dfs]);
    if (!topic.trim()) setTopic(selectedCourse.name);
    setFileNote(`${selectedCourseMats.length} ${selectedCourseMats.length === 1 ? 'Datei / Notiz' : 'Dateien & Notizen'} aus „${selectedCourse.name}“ übernommen.`);
  };

  const onFiles = async (list: FileList | null) => {
    const texts: string[] = [];
    for (const f of Array.from(list ?? [])) {
      try {
        texts.push(await readFileText(f));
        setFiles((x) => [...x.filter((y) => y.name !== f.name), f]);
      } catch (e) {
        setFileNote(`${f.name}: ${(e as Error).message}`);
      }
    }
    if (texts.length) {
      setMaterial((m) => [m, ...texts].filter(Boolean).join('\n\n'));
      setFileNote(`${texts.length} ${texts.length === 1 ? 'Datei' : 'Dateien'} übernommen.`);
    }
  };

  const onDropFiles = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDropOver(false);
    if (e.dataTransfer.files?.length) void onFiles(e.dataTransfer.files);
  };

  const [poke, setPoke] = useState<{ move: PokeMove; n: number; active: boolean } | null>(null);
  const pokeTimer = useRef<number | null>(null);
  useEffect(() => () => { if (pokeTimer.current) window.clearTimeout(pokeTimer.current); }, []);
  useEffect(() => {
    const t = searchParams.get('tab');
    const isNew = searchParams.get('new') === '1';
    if (t !== 'discover' && !isNew) return;
    setMainTab('discover');
    const next = new URLSearchParams(searchParams);
    next.delete('tab');
    next.delete('new');
    setSearchParams(next, { replace: true });
    requestAnimationFrame(() => topicInputRef.current?.focus());
  }, [searchParams, setSearchParams]);
  const pokePip = () => {
    const n = (poke?.n ?? 0) + 1;
    const move = pokeMove(n);
    setPoke({ move, n, active: true });
    if (pokeTimer.current) window.clearTimeout(pokeTimer.current);
    pokeTimer.current = window.setTimeout(() => setPoke((p) => (p && p.n === n ? { ...p, active: false } : p)), 1500);
  };

  const pipSay = topic.trim()
    ? `Klingt spannend – soll ich dir einen Lernpfad zu „${topic.trim()}“ bauen?`
    : mainTab === 'mine' && continueSkill
      ? `Mach weiter bei „${continueSkill.title}“ – ich feuere dich an!`
      : skills.length > 0
        ? 'Schön dich zu sehen! Übe an einem Skill weiter oder starte etwas Neues.'
        : 'Starte sofort mit einem kostenlosen Starter-Skill oder erstelle deinen eigenen aus Vorlesungsfolien!';

  const starterFull = STARTER_SKILLS.filter((s) => !s.mini);
  const starterMini = STARTER_SKILLS.filter((s) => s.mini);
  const existingStarterIds = new Set(skills.map((s) => s.id));

  return (
    <div className="page skills-page">
      {/* Unified Page Header mit Pip */}
      <header className="sk-head">
        <div className="sk-head-left">
          <button
            type="button"
            className={`skills-pip-btn${poke?.active && poke.move === 'flip' ? ' poke-flip' : ''}`}
            aria-label="Pip anstupsen"
            title="Pip anstupsen"
            onClick={pokePip}
          >
            <Mascot
              who="pip"
              mood={poke?.active ? (poke.move === 'flip' ? 'happy' : poke.move) : topic.trim() ? 'think' : 'wave'}
              pulse={poke ? `${poke.n}${poke.active ? 'a' : 'r'}` : undefined}
              size={72}
            />
          </button>
          <div className="sk-head-copy">
            <h1>Skills</h1>
            <p className="muted small" style={{ margin: 0 }}>
              Aktiv lernen statt nur lesen: mit Aufgaben, Laboren, Code und deinen eigenen Vorlesungsfolien.
            </p>
            <span className="skills-pip-bubble">{pipSay}</span>
          </div>
        </div>

        <div className="sk-head-right">
          <div className="sk-tabs" role="tablist" aria-label="Skills-Bereich">
            <button
              type="button"
              role="tab"
              aria-selected={mainTab === 'mine'}
              className={mainTab === 'mine' ? 'sk-tab active' : 'sk-tab'}
              onClick={() => setMainTab('mine')}
            >
              Meine Skills
              {skills.length > 0 && <span className="sk-tab-count">{skills.length}</span>}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mainTab === 'discover'}
              className={mainTab === 'discover' ? 'sk-tab active' : 'sk-tab'}
              onClick={() => setMainTab('discover')}
            >
              <IconSparkle size={14} /> Entdecken &amp; Neu
            </button>
            <label className="btn ghost sm" style={{ cursor: 'pointer' }} title="Geteiltes Skill-Paket (.merkora-skill) importieren">
              <IconUpload size={14} /> Importieren
              <input
                type="file"
                accept=".merkora-skill,.json"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (!f) return;
                  void f.text().then((txt) => {
                    try {
                      const sk = materializeSkillBundle(JSON.parse(txt));
                      addSkill(sk);
                      notify(`Skill „${sk.title}“ importiert`);
                      navigate(`/skills/${sk.id}`);
                    } catch (err) {
                      notify(`Import fehlgeschlagen: ${(err as Error).message}`);
                    }
                  });
                }}
              />
            </label>
          </div>
        </div>
      </header>

      {/* TAB 1: MEINE SKILLS */}
      {mainTab === 'mine' && (
        <div className="sk-mine-wrap">
          {skills.length === 0 ? (
            <section className="panel sk-empty">
              <Mascot who="pip" mood="wave" size={88} />
              <h2>Noch keine eigenen Skills</h2>
              <p className="muted">
                Starte direkt einen kostenlosen Offline-Starter-Skill (ohne API-Key) oder plane mit Pip deinen eigenen Lernpfad aus Skripten &amp; Folien.
              </p>
              <div className="row-gap">
                <button type="button" className="btn primary" onClick={() => setMainTab('discover')}>
                  <IconSparkle size={15} /> Zu Starter-Skills &amp; Lernpfad-Planer
                </button>
              </div>
            </section>
          ) : (
            <>
              {/* Hero Continue Card */}
              {continueSkill && (() => {
                const p = skillProgress(continueSkill);
                const nxt = nextLesson(continueSkill);
                const step = nextStep(continueSkill);
                const streak = skillStreak(continueSkill);
                const tGoal = skillToday(continueSkill);
                const course = continueSkill.courseId ? data.courses.find((c) => c.id === continueSkill.courseId) : undefined;
                const actionLabel =
                  step?.kind === 'project' && (hasKey() || step.stage.project)
                    ? `Mini-Projekt: ${step.stage.name}`
                    : (step?.kind === 'review' || step?.kind === 'weak') && hasKey()
                      ? step.kind === 'review'
                        ? 'Kurze Wiederholung'
                        : `Festigen: ${step.lesson.title}`
                      : nxt
                        ? `Nächste Lektion: ${nxt.lesson.title}`
                        : 'Weiterlernen';

                return (
                  <section className="sk-continue" data-domain={continueSkill.domain}>
                    <div className="sk-continue-main">
                      <div className="sk-continue-badges">
                        <span className={'badge ' + continueSkill.domain} data-domain={continueSkill.domain}>
                          {DOMAIN_LABEL[continueSkill.domain]}
                        </span>
                        {course && <span className="badge course-badge">{course.name}</span>}
                        {continueSkill.targetDate && (
                          <span className="sk-pill">
                            <IconCalendar size={11} /> Ziel {daysUntil(continueSkill.targetDate)}
                          </span>
                        )}
                      </div>
                      <h2>{continueSkill.title}</h2>
                      <p className="muted small" style={{ margin: 0 }}>
                        {p.done} von {p.total} Lektionen erledigt · {actionLabel}
                      </p>
                      <div className="sk-continue-prog">
                        <span className="bar">
                          <i style={{ width: `${Math.round(p.share * 100)}%` }} />
                        </span>
                        <span className="small muted">{Math.round(p.share * 100)} %</span>
                        {streak > 0 && (
                          <span className="sg-streak on small">
                            <IconFlame size={12} /> {streak} {streak === 1 ? 'Tag' : 'Tage'}
                          </span>
                        )}
                        <span className="small muted">Heute {tGoal.done}/{tGoal.goal}</span>
                      </div>
                    </div>
                    <Link to={`/skills/${continueSkill.id}`} className="btn primary">
                      <IconPlay size={14} /> Weiterlernen
                    </Link>
                  </section>
                );
              })()}

              {/* Search, Status & Course Filter Bar */}
              <div className="sk-filter-bar">
                <div className="lib-search sk-search">
                  <IconSearch size={15} />
                  <input
                    value={myQuery}
                    onChange={(e) => setMyQuery(e.target.value)}
                    placeholder="Meine Skills durchsuchen …"
                    aria-label="Meine Skills durchsuchen"
                  />
                  {myQuery && (
                    <button type="button" className="icon-btn sm" aria-label="Suche leeren" onClick={() => setMyQuery('')}>
                      <IconClose size={13} />
                    </button>
                  )}
                </div>

                <div className="sk-filter-chips">
                  {([
                    ['all', 'Alle'],
                    ['active', 'Aktiv'],
                    ['done', 'Abgeschlossen'],
                  ] as [SkillStatusFilter, string][]).map(([id, label]) => (
                    <button key={id} type="button" className={`tag${myStatus === id ? ' on' : ''}`} onClick={() => setMyStatus(id)}>
                      {label}
                    </button>
                  ))}
                  {linkedCourses.length > 0 && (
                    <>
                      <span className="sk-chip-sep" aria-hidden="true" />
                      <button
                        type="button"
                        className={`tag${courseFilter === '' ? ' on' : ''}`}
                        onClick={() => setCourseFilter('')}
                      >
                        Alle Fächer
                      </button>
                      {linkedCourses.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          className={`tag${courseFilter === c.id ? ' on' : ''}`}
                          onClick={() => setCourseFilter(courseFilter === c.id ? '' : c.id)}
                        >
                          {c.name}
                        </button>
                      ))}
                    </>
                  )}
                </div>
              </div>

              {allBig.length > 0 && (
                <section className="panel">
                  <div className="mini-head">
                    <h2>
                      Deine Lernpfade{' '}
                      {big.length !== allBig.length && <small className="muted">({big.length}/{allBig.length})</small>}
                    </h2>
                    <button type="button" className="btn ghost sm" onClick={() => setMainTab('discover')}>
                      + Neuen Skill starten
                    </button>
                  </div>
                  {big.length > 0 ? (
                    <div className="skill-grid">
                      {big.map((s) => (
                        <SkillTile key={s.id} skill={s} onRename={() => setRenaming(s)} />
                      ))}
                    </div>
                  ) : (
                    <p className="muted small">Keine passenden Skills gefunden.</p>
                  )}
                </section>
              )}

              {allSmall.length > 0 && (
                <section className="panel">
                  <h2>
                    Mini-Skills{' '}
                    {small.length !== allSmall.length && <small className="muted">({small.length}/{allSmall.length})</small>}
                  </h2>
                  {small.length > 0 ? (
                    <div className="skill-grid">
                      {small.map((s) => (
                        <SkillTile key={s.id} skill={s} onRename={() => setRenaming(s)} />
                      ))}
                    </div>
                  ) : (
                    <p className="muted small">Keine passenden Mini-Skills gefunden.</p>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: ENTDECKEN & NEU */}
      {mainTab === 'discover' && (
        <div className="sk-discover-wrap">
          {hasKey() && onboard && (
            <SkillOnboard
              onDone={(lv) => {
                setOnboard(false);
                if (lv !== undefined) setLevel(lv);
                setSkillCat('');
                setMiniCat('');
              }}
            />
          )}

          {/* 1. Prominent Uni / School AI Skill Builder */}
          <section className="panel skill-new">
            <div className="mini-head">
              <h2>Eigenen Lernpfad planen (aus Thema oder Vorlesung)</h2>
              {hasKey() && (
                <button type="button" className="btn ghost sm" onClick={() => setSkillPage((x) => x + 1)} title="Andere Themen vorschlagen">
                  <IconShuffle size={14} /> Andere Ideen
                </button>
              )}
            </div>

            {!hasKey() && <NoKeyNotice compact />}

            <div className="input-row">
              <input
                ref={topicInputRef}
                className="input"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && start()}
                placeholder="Was willst du können? (z. B. Lineare Algebra, BGB AT, Python …)"
                aria-label="Thema"
              />
              <button type="button" className="btn outline" onClick={start} disabled={!topic.trim() || !hasKey()}>
                <IconSparkle size={16} /> Lernpfad planen
              </button>
            </div>

            {/* Compact Dropzone for Lecture Slides / PDFs / Word */}
            <div
              className={`sk-dropzone${dropOver ? ' over' : ''}`}
              onDragOver={(e) => (e.preventDefault(), setDropOver(true))}
              onDragLeave={() => setDropOver(false)}
              onDrop={onDropFiles}
            >
              <div className="sk-drop-copy">
                <IconUpload size={16} />
                <div>
                  <b>Vorlesungsfolien, PDF oder Word direkt hier ablegen</b>
                  <small className="muted">Oder Dateien wählen — der Lernpfad richtet sich dann exakt nach deinem Stoff.</small>
                </div>
              </div>
              <label className="btn outline sm">
                <IconUpload size={14} /> Dateien wählen
                <input type="file" multiple accept={MATERIAL_ACCEPT} hidden onChange={(e) => void onFiles(e.target.files)} />
              </label>
            </div>

            {(fileNote || files.length > 0 || linkedFiles.length > 0) && (
              <div className="sk-files-wrap">
                {fileNote && <small className="muted">{fileNote}</small>}
                {(files.length > 0 || linkedFiles.length > 0) && (
                  <ul className="skill-file-list">
                    {linkedFiles.map((f) => (
                      <li key={f.id}>
                        <IconNote size={14} /> <span className="grow">{f.name}</span>
                        <button type="button" className="icon-btn sm" aria-label={`${f.name} entfernen`} onClick={() => setLinkedFiles((x) => x.filter((y) => y.id !== f.id))}>
                          <IconClose size={12} />
                        </button>
                      </li>
                    ))}
                    {files.map((f) => (
                      <li key={f.name}>
                        <IconNote size={14} /> <span className="grow">{f.name}</span>
                        <button type="button" className="icon-btn sm" aria-label={`${f.name} entfernen`} onClick={() => setFiles((x) => x.filter((y) => y !== f))}>
                          <IconClose size={12} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <details className="skill-more">
              <summary>
                Optionen: Modul, Prüfungsdatum, Niveau &amp; eigene Notizen
                {(linkedCourseId || targetDate || level.trim() || material.trim()) && <span className="badge" style={{ marginLeft: 8 }}>Aktiv</span>}
              </summary>
              <div className="sk-uni-grid" style={{ marginTop: 10 }}>
                <label className="sk-uni-field">
                  <span className="small muted">Fach / Modul verknüpfen</span>
                  <div className="sk-inline-row">
                    <select
                      className="input"
                      value={linkedCourseId}
                      onChange={(e) => setLinkedCourseId(e.target.value)}
                      aria-label="Fach oder Modul wählen"
                    >
                      <option value="">Keinem Modul zugeordnet</option>
                      {data.courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    {selectedCourseMats.length > 0 && (
                      <button type="button" className="btn outline sm" onClick={pullCourseMaterials} title="Alle Skripte & PDFs des Moduls direkt übernehmen">
                        <IconFolder size={14} /> Material ({selectedCourseMats.length})
                      </button>
                    )}
                  </div>
                </label>

                <label className="sk-uni-field">
                  <span className="small muted">Ziel- / Prüfungsdatum (optional)</span>
                  <input
                    type="date"
                    className="input"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    aria-label="Ziel- oder Prüfungsdatum"
                  />
                </label>

                <label className="sk-uni-field">
                  <span className="small muted">Bildungsniveau</span>
                  <input
                    className="input"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    placeholder="z. B. Studium 2. Sem., Gymnasium …"
                    aria-label="Bildungsniveau"
                  />
                </label>
              </div>
              <textarea
                id="skill-material"
                className="input"
                style={{ marginTop: 10 }}
                rows={3}
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="Optional: Skript-Ausschnitt, Themenliste oder Prüfungsfragen direkt einfügen …"
              />
            </details>

            {hasKey() && (
              <>
                <CatFilter value={skillCat} onChange={setSkillCat} label="Themen filtern" />
                <div className="chips">
                  {examples.map((e) => (
                    <button key={e} type="button" className={`chip${topic === e ? ' on' : ''}`} onClick={() => setTopic(e)}>
                      {e}
                    </button>
                  ))}
                </div>
                {picked && (
                  <p className="skill-idea-info">
                    <span className="skill-cat-badge">{CAT_LABEL[picked.cat]}</span> {picked.info}
                  </p>
                )}
                {!onboard && (
                  <div className="skill-new-foot">
                    <button type="button" className="link-btn small" onClick={() => setOnboard(true)}>
                      Interessen ändern
                    </button>
                  </div>
                )}
              </>
            )}
          </section>

          {/* 2. Offline Starter Skills & Mini-Starters (100% free, 0 API key needed) */}
          <section className="panel sk-starters">
            <div className="mini-head">
              <div>
                <div className="sk-starter-title-row">
                  <h2>Sofort starten — ohne API-Key</h2>
                  <span className="sk-free-pill">Komplett offline spielbar</span>
                </div>
                <p className="muted small" style={{ margin: '2px 0 0' }}>
                  Handverlesene Lernpfade mit echtem Python/SQL-Code, Logik-Labor, Mathe-Laboren &amp; Börsen-Szenarien.
                </p>
              </div>
            </div>

            <div className="sk-starter-grid">
              {starterFull.map((meta) => {
                const added = existingStarterIds.has(meta.id);
                return (
                  <div key={meta.id} className="sk-starter-card" data-domain={meta.domain}>
                    <div className="sk-starter-top">
                      <span className={'badge ' + meta.domain} data-domain={meta.domain}>
                        {DOMAIN_LABEL[meta.domain]}
                      </span>
                      <span className="sk-pill muted">{meta.minutes}</span>
                    </div>
                    <b>{meta.title}</b>
                    <p className="muted small" style={{ margin: 0 }}>{meta.desc}</p>
                    <div className="sk-starter-tags">
                      {meta.highlights.map((h) => (
                        <span key={h} className="sk-mini-tag">{h}</span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className={`btn sm ${added ? 'outline' : 'primary'}`}
                      onClick={() => launchStarter(meta)}
                    >
                      {added ? <><IconCheck size={13} /> Weiterlernen</> : <><IconPlay size={13} /> Sofort starten</>}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="sk-mini-starters">
              <small className="muted"><b>Mini-Starter (10–15 Min., ohne Key):</b></small>
              <div className="sk-mini-starter-grid">
                {starterMini.map((meta) => {
                  const added = existingStarterIds.has(meta.id);
                  return (
                    <button
                      key={meta.id}
                      type="button"
                      className="sk-mini-starter-card"
                      onClick={() => launchStarter(meta)}
                    >
                      <div className="sk-starter-top">
                        <span className={'badge ' + meta.domain} data-domain={meta.domain}>{DOMAIN_LABEL[meta.domain]}</span>
                        <small className="muted">{meta.minutes}</small>
                      </div>
                      <b>{meta.title}</b>
                      <small className="muted">{meta.desc}</small>
                      <span className="sk-mini-cta">{added ? 'Öffnen ›' : 'Direkt loslegen ›'}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. AI Mini-Skills (20 Min.) */}
          {hasKey() && (
            <section className="panel mini-new">
              <div className="mini-head">
                <div className="grow">
                  <h2>KI Mini-Skills – in 20 Minuten</h2>
                  <p className="muted small">Kleine Lernabenteuer für zwischendurch: drei Lektionen, sofort los, ohne Planung.</p>
                </div>
                <button type="button" className="btn ghost sm" onClick={() => setMiniPage((x) => x + 1)} title="Andere Mini-Skills vorschlagen">
                  <IconShuffle size={14} /> Andere
                </button>
              </div>
              <CatFilter value={miniCat} onChange={setMiniCat} label="Mini-Skills filtern" />
              <div className="mini-cards">
                {minis.map((m) => (
                  <button key={m} type="button" className="mini-card" onClick={() => startMini(m)}>
                    <IconSparkle size={16} />
                    <b>{m}</b>
                    {ideaOf(m) && <span className="mini-teaser">{ideaOf(m)!.info}</span>}
                    <small>Los geht's ›</small>
                  </button>
                ))}
              </div>
              <div className="input-row mini-own">
                <input
                  className="input"
                  value={ownMini}
                  onChange={(e) => setOwnMini(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && startMini(ownMini)}
                  placeholder="Eigenes Thema als Mini-Skill, z. B. Wie Vulkane entstehen …"
                  aria-label="Eigenes Mini-Skill-Thema"
                />
                <button type="button" className="btn outline" onClick={() => startMini(ownMini)} disabled={!ownMini.trim()}>
                  Mini-Skill starten
                </button>
              </div>
            </section>
          )}
        </div>
      )}

      {renaming && (
        <PromptModal
          title="Skill umbenennen"
          label="Neuer Titel"
          initial={renaming.title}
          onClose={() => setRenaming(null)}
          onSubmit={(v) => {
            if (v.trim()) updateSkill(renaming.id, { title: v.trim() });
          }}
        />
      )}
    </div>
  );
}

function SkillTile({ skill, onRename }: { skill: Skill; onRename: () => void }) {
  const data = useData();
  const p = skillProgress(skill);
  const next = nextLesson(skill);
  const course = skill.courseId ? data.courses.find((c) => c.id === skill.courseId) : undefined;
  return (
    <Link to={`/skills/${skill.id}`} className={`skill-tile${skill.pinned ? ' pinned' : ''}`} data-domain={skill.domain}>
      <div className="skill-tile-top">
        <span className="tile-badges">
          <span className={'badge ' + skill.domain} data-domain={skill.domain}>{DOMAIN_LABEL[skill.domain]}</span>
          {skill.mini && <span className="badge mini-badge">Mini</span>}
          {course && <span className="badge course-badge">{course.name}</span>}
          {skill.targetDate && <span className="badge course-badge">{daysUntil(skill.targetDate)}</span>}
        </span>
        <span className="skill-tile-tools">
          <button
            type="button"
            className={`icon-btn sm${skill.pinned ? ' pin-star' : ''}`}
            aria-label={skill.pinned ? 'Nicht mehr anheften' : 'Skill anheften'}
            title={skill.pinned ? 'Lösen' : 'Anheften'}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const nextPin = skill.pinned ? undefined : true;
              updateSkill(skill.id, { pinned: nextPin });
              notify(nextPin ? 'Skill angeheftet' : 'Skill gelöst');
            }}
          >
            {skill.pinned ? <IconStar size={14} /> : <IconStarLine size={14} />}
          </button>
          <button
            type="button"
            className="icon-btn sm"
            aria-label={`Skill „${skill.title}“ umbenennen`}
            title="Umbenennen"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onRename();
            }}
          >
            <IconEdit size={13} />
          </button>
          <button
            type="button"
            className="icon-btn sm"
            aria-label={`Skill „${skill.title}“ löschen`}
            title="Löschen"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              undoable(`Skill „${skill.title}“ gelöscht`, () => deleteSkill(skill.id));
            }}
          >
            <IconTrash size={13} />
          </button>
        </span>
      </div>
      <b>{skill.title}</b>
      {skill.status === 'planning' ? (
        <small className="muted">{skill.mini ? 'Mini-Skill wird gebaut …' : 'Lernpfad wird geplant …'}</small>
      ) : (
        <>
          <small className="muted">
            {p.done} von {p.total} Lektionen · Ziel: {skill.levels[skill.targetLevel] ?? '–'}
          </small>
          <span className="bar" aria-hidden="true">
            <i style={{ width: `${Math.round(p.share * 100)}%` }} />
          </span>
          {next && <small>Weiter: {next.lesson.title}</small>}
          <SkillTileGoal skill={skill} />
        </>
      )}
    </Link>
  );
}

/** Today's goal and the streak on a skill tile. */
function SkillTileGoal({ skill }: { skill: Skill }) {
  const t = skillToday(skill);
  const streak = skillStreak(skill);
  if (!t.done && !streak) return null;
  return (
    <small className={'tile-goal' + (t.reached ? ' reached' : '')}>
      {streak > 0 && (
        <span className="sg-streak on">
          <IconFlame size={12} /> {streak}
        </span>
      )}
      heute {t.done}/{t.goal}
    </small>
  );
}

const GOAL_LABEL = { exam: 'Prüfung bestehen', job: 'Für den Job', fun: 'Aus Neugier' } as const;
const STAGES = ['Schule', 'Ausbildung', 'Studium', 'Beruf', 'Hobby'];

const readCat = (key: string): TopicCat | '' => {
  try {
    const v = localStorage.getItem(key) ?? '';
    return (TOPIC_CATS as string[]).includes(v) ? (v as TopicCat) : '';
  } catch {
    return '';
  }
};
const saveCat = (key: string, c: string) => {
  try {
    localStorage.setItem(key, c);
  } catch {
    // no storage: the filter is simply not remembered
  }
};

/** A slim row of category chips: „Alle“ plus one per category. */
function CatFilter({ value, onChange, label }: { value: TopicCat | ''; onChange: (c: TopicCat | '') => void; label: string }) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current?.querySelector<HTMLElement>('.skill-cat.on');
    const box = row.current;
    if (el && box) box.scrollLeft = Math.max(0, el.offsetLeft - box.offsetLeft - 24);
  }, [value]);
  return (
    <div className="skill-cats" role="group" aria-label={label} ref={row}>
      {(['', ...TOPIC_CATS] as (TopicCat | '')[]).map((c) => (
        <button key={c || 'all'} type="button" className={`skill-cat${value === c ? ' on' : ''}`} aria-pressed={value === c} onClick={() => onChange(c)}>
          {c ? CAT_LABEL[c] : 'Alle'}
        </button>
      ))}
    </div>
  );
}

/** Three short questions so the suggestions fit: interests, where one learns, what for. */
function SkillOnboard({ onDone }: { onDone: (level?: string) => void }) {
  const st = useData().settings;
  const [cats, setCats] = useState<TopicCat[]>(st.skillInterests ?? []);
  const [stage, setStage] = useState('');
  const [detail, setDetail] = useState('');
  const [goal, setGoal] = useState<keyof typeof GOAL_LABEL | undefined>(st.skillGoal);
  const toggle = (c: TopicCat) => setCats((x) => (x.includes(c) ? x.filter((y) => y !== c) : [...x, c]));
  const finish = () => {
    const lv = stage ? (detail.trim() ? `${stage} (${detail.trim()})` : stage) : undefined;
    setSettings({ skillInterests: cats, skillGoal: goal, skillOnboarded: true, ...(lv !== undefined ? { skillLevel: lv } : {}) });
    onDone(lv);
  };
  const skip = () => {
    setSettings({ skillOnboarded: true });
    onDone();
  };
  return (
    <section className="panel skill-onboard">
      <h2>Kurz zu dir – dann passen die Vorschläge</h2>
      <div className="onb-q">
        <b>1. Was interessiert dich?</b> <small className="muted">(mehrere möglich)</small>
        <div className="onb-chips">
          {TOPIC_CATS.map((c) => (
            <button key={c} type="button" className={`chip${cats.includes(c) ? ' on' : ''}`} aria-pressed={cats.includes(c)} onClick={() => toggle(c)}>
              {CAT_LABEL[c]}
            </button>
          ))}
        </div>
      </div>
      <div className="onb-q">
        <b>2. Wo lernst du gerade?</b>
        <div className="onb-chips">
          {STAGES.map((s) => (
            <button key={s} type="button" className={`chip${stage === s ? ' on' : ''}`} aria-pressed={stage === s} onClick={() => setStage(stage === s ? '' : s)}>
              {s}
            </button>
          ))}
        </div>
        {stage && stage !== 'Hobby' && <input className="input" value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Genauer (optional), z. B. Jura, 2. Semester" aria-label="Genauer" />}
      </div>
      <div className="onb-q">
        <b>3. Wofür lernst du?</b>
        <div className="onb-chips">
          {(Object.keys(GOAL_LABEL) as (keyof typeof GOAL_LABEL)[]).map((g) => (
            <button key={g} type="button" className={`chip${goal === g ? ' on' : ''}`} aria-pressed={goal === g} onClick={() => setGoal(goal === g ? undefined : g)}>
              {GOAL_LABEL[g]}
            </button>
          ))}
        </div>
      </div>
      <div className="onb-actions">
        <button type="button" className="btn primary" onClick={finish}>
          Fertig
        </button>
        <button type="button" className="btn ghost" onClick={skip}>
          Überspringen
        </button>
      </div>
    </section>
  );
}
