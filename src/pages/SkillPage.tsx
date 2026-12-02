import { useEffect, useRef, useState } from 'react';
import { SkillCelebration, SkillGoal, SkillSchedule } from '../components/SkillSchedule';
import { SkillChallengeRunner } from '../components/SkillChallengeRunner';
import { CompetenceStrip, SkillCompetence } from '../components/SkillCompetence';
import { playUi } from '../lib/uiSound';
import { ProjectView, SheetView } from '../components/SkillStageExtras';
import { SkillMaterial } from '../components/SkillMaterial';
import { buildSkillBundle } from '../lib/shareBundles';
import { printSkillHandbook } from '../lib/skillPrint';
import { notify, undoable } from '../lib/undo';
import { download } from '../lib/util';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CardContent } from '../components/CardContent';
import { ConfirmModal } from '../components/Modal';
import { CostHint } from '../components/CostHint';
import { IconArrowDown, IconArrowUp, IconCheck, IconChevronDown, IconDownload, IconGrid, IconList, IconLock, IconPlay, IconPlus, IconSkip, IconSparkle, IconStar, IconTools, IconTrash, IconTrophy } from '../components/Icons';
import { FloorDecor, NodeDecor, PATH_OFFSETS, PathLink, SandFloor, SwimmingFish, themeFor, Waves } from '../components/PathDecor';
import { Mascot } from '../components/Mascot';
import { AiProgress } from '../components/AiProgress';
import { hasKey } from '../lib/ai';
import { pokeMove, type PokeMove } from '../lib/pipLines';
import type { AiKind } from '../lib/aiTiming';
import { PracticeSetView, type SetHost } from '../components/practice/PracticeSetView';
import { checkKey, buildMini, makeNextIdeas, startMiniSkill, startSkill, askQuestions, ensureLesson, redoLesson, makePlacement, makeProposal, makeReview, makeStageTest, reviseProposal, useSkillTask } from '../lib/skillRun';
import { hydrateStarterSkillContent, installStarterSkill, STARTER_SKILLS } from '../lib/starterSkills';
import {
  addLesson,
  canReview,
  lessonDone,
  lessonStars,
  mastered,
  nextStep,
  moveLesson,
  nextLesson,
  reachedStage,
  recordSolved,
  removeLesson,
  skillToday,
  skillComplete,
  skillProgress,
  wantsNextIdeas,
  stageReady,
  toggleKnown,
  type Lesson,
  type Skill,
  type Stage,
} from '../lib/skills';
import { DOMAIN_LABEL, problemCount, solvedCount, type PracticeSet, type ProblemProgress } from '../lib/practice';
import { addCards, addCourse, addDeck, addSkill, addWorkspace, addXp, deleteSkill, getState, updateSkill, useData } from '../lib/store';

const SKILL_VIEW_KEY = 'merkora.skillView';
type SkillViewMode = 'list' | 'path';
const readSkillView = (): SkillViewMode => {
  try {
    return localStorage.getItem(SKILL_VIEW_KEY) === 'path' ? 'path' : 'list';
  } catch {
    return 'list';
  }
};
const saveSkillView = (m: SkillViewMode) => {
  try {
    localStorage.setItem(SKILL_VIEW_KEY, m);
  } catch {
    /* ignore */
  }
};

/** Saves a task as a flashcard into the deck „{Skill} – Karten“ (made the first time). */
function cardHost(skill: Skill, progress: SetHost['progress'], updateSet?: SetHost['updateSet']): SetHost {
  return {
    progress,
    updateSet,
    level: skill.level,
    saveCard: (front, back, html) => {
      const name = `${skill.title} – Karten`;
      const d = getState().data;
      let deck = d.decks.find((x) => x.name === name);
      if (!deck) {
        let course =
          (skill.courseId ? d.courses.find((c) => c.id === skill.courseId) : undefined) ??
          d.courses.find((c) => c.name === 'Skills') ??
          d.courses[0];
        if (!course) course = addCourse((d.workspaces[0] ?? addWorkspace('Erster Workspace')).id, 'Skills');
        deck = addDeck(course.id, name);
      }
      addCards(deck.id, [{ front, back, ...(html ? { html: true } : {}) }]);
      return `Gespeichert in „${name}“`;
    },
  };
}

/** Updates the progress of one task inside a set that sits somewhere in the skill. */
const patchSet = (set: PracticeSet, i: number, patch: Partial<ProblemProgress>): PracticeSet => ({ ...set, progress: set.progress.map((p, k) => (k === i ? { ...p, ...patch } : p)) });

/**
 * Wraps a progress update: a newly solved task counts for today's goal and the streak of the skill,
 * brings 5 XP, and reaching the daily goal plays a little fanfare.
 */
function tracked(skillId: string, setIn: (s: Skill) => PracticeSet | undefined, progress: SetHost['progress']): SetHost['progress'] {
  return (i, patch) => {
    const s = getState().data.skills?.find((x) => x.id === skillId);
    const rec = s ? recordSolved(s, setIn(s), i, patch) : {};
    progress(i, patch);
    if (!s || !rec.activity) return;
    const before = skillToday(s);
    updateSkill(skillId, { activity: rec.activity });
    addXp(5);
    if (!before.reached && before.done + 1 >= before.goal) playUi('level');
  };
}

export default function SkillPage() {
  const { id = '' } = useParams();
  const data = useData();
  const skill = data.skills?.find((s) => s.id === id);
  if (!skill)
    return (
      <div className="page">
        <p>Diesen Skill gibt es nicht (mehr).</p>
        <Link to="/skills" className="btn outline">
          Zu den Skills
        </Link>
      </div>
    );
  return <div className="page skill-page" data-domain={skill.domain}>{skill.status === 'planning' ? skill.mini ? <MiniBuilder skill={skill} /> : <Planner skill={skill} /> : <Path skill={skill} />}</div>;
}

/** A mini skill is being built (one AI call) – then it opens as a path right away. */
function MiniBuilder({ skill }: { skill: Skill }) {
  const t = useSkillTask(skill.id + ':mini');
  return (
    <>
      <Link to="/skills" className="btn ghost sm">
        ‹ Skills
      </Link>
      <header className="page-head">
        <h1>{skill.title}</h1>
        <p className="muted">Mini-Skill: drei kurze Lektionen zum Ausprobieren.</p>
      </header>
      {(t.busy || !t.error) && <Busy kind="mini" task={t} text="Pip baut deinen Mini-Skill …" />}
      <Failed error={t.error} retry={() => void buildMini(skill.id)} />
    </>
  );
}

/** „Wie geht's weiter?“ – near the end of a skill: three ideas for what to learn next, one click starts them. */
function NextIdeas({ skill }: { skill: Skill }) {
  const navigate = useNavigate();
  const t = useSkillTask(skill.id + ':next');
  const aiOk = hasKey();
  useEffect(() => {
    if (aiOk && !skill.nextIdeas?.length) void makeNextIdeas(skill.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skill.id, aiOk]);
  if (!skill.nextIdeas?.length && !aiOk) return null;
  const level = getState().data.settings.skillLevel ?? skill.level;
  const launchIdea = (n: { title: string; mini?: boolean }) => {
    const starter = STARTER_SKILLS.find((m) => m.title === n.title);
    if (starter) {
      const res = installStarterSkill(starter.id, getState().data.skills ?? []);
      if (res.skill) addSkill(res.skill);
      navigate(`/skills/${res.id}`);
      return;
    }
    if (!aiOk) return;
    navigate(`/skills/${n.mini ? startMiniSkill(n.title, level) : startSkill(n.title, level)}`);
  };
  return (
    <section className="panel next-ideas">
      <h2>Wie geht's weiter?</h2>
      <p className="muted small">{skillComplete(skill) ? 'Geschafft! Darauf kannst du aufbauen:' : 'Du bist fast durch. Darauf kannst du danach aufbauen:'}</p>
      {!skill.nextIdeas?.length && t.busy && <p className="muted">Pip überlegt, was gut passt …</p>}
      <Failed error={t.error} retry={() => void makeNextIdeas(skill.id)} />
      <div className="next-list">
        {(skill.nextIdeas ?? []).map((n) => {
          const isStarter = STARTER_SKILLS.some((m) => m.title === n.title);
          if (!isStarter && !aiOk) return null;
          return (
            <div key={n.title} className="next-idea">
              <span className="grow">
                <span className="next-title">
                  <b>{n.title}</b> {n.mini && <span className="badge mini-badge">Mini</span>}
                </span>
                <small className="muted">{n.why}</small>
              </span>
              <button type="button" className={'btn sm ' + (n.mini ? 'outline' : 'primary')} onClick={() => launchIdea(n)}>
                {isStarter ? 'Sofort starten' : n.mini ? 'Mini-Skill starten' : 'Lernpfad planen'}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** The counter-check of new tasks: running („Pip prüft …“), and afterwards what it corrected. */
function CheckNote({ skillId, set }: { skillId: string; set?: PracticeSet }) {
  const t = useSkillTask(checkKey(skillId, set?.id ?? ''));
  if (!set) return null;
  if (t.busy)
    return (
      <small className="check-note busy" title="Pip prüft im Hintergrund, ob Lösungen stimmen und alle Angaben da sind">
        <IconSparkle size={12} /> Pip prüft die Aufgaben …
      </small>
    );
  if (!set.checked) return null;
  const n = set.checked.fixed + set.checked.dropped;
  return (
    <small className="check-note" title="Pip hat die Aufgaben vor dem Lösen gegengeprüft">
      <IconCheck size={12} /> {n ? `Geprüft – ${n} ${n === 1 ? 'Aufgabe' : 'Aufgaben'} verbessert` : 'Aufgaben geprüft'}
    </small>
  );
}

/** While the AI works: steps, a bar from the usual duration and the time so far (components/AiProgress). */
function Busy({ text, kind, task }: { text: string; kind: AiKind; task?: { since?: number } }) {
  return <AiProgress kind={kind} text={text} since={task?.since} />;
}
function Failed({ error, retry }: { error?: string; retry: () => void }) {
  if (!error) return null;
  return (
    <div className="form-error" role="alert">
      {error}{' '}
      <button type="button" className="link-btn" onClick={retry}>
        Nochmal versuchen
      </button>
    </div>
  );
}

// ---------- planning ----------
function Planner({ skill }: { skill: Skill }) {
  const data = useData();
  const navigate = useNavigate();
  const q = useSkillTask(skill.id + ':questions');
  const pl = useSkillTask(skill.id + ':placement');
  const pr = useSkillTask(skill.id + ':proposal');
  const [testing, setTesting] = useState(false);
  const questions = skill.plan.questions ?? [];
  const linkedCourse = skill.courseId ? data.courses.find((c) => c.id === skill.courseId) : undefined;
  const linkedWs = linkedCourse ? data.workspaces.find((w) => w.id === linkedCourse.workspaceId) : undefined;

  return (
    <>
      <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
        <Link to="/skills" className="btn ghost sm">
          ‹ Skills
        </Link>
        {linkedCourse && linkedWs && (
          <nav className="crumbs" aria-label="Pfad" style={{ margin: 0 }}>
            <Link to="/library">Bibliothek</Link>
            <span>›</span>
            <Link to={`/library/${linkedWs.slug}/${linkedCourse.slug}?tab=skills`}>{linkedCourse.name}</Link>
            <span>›</span>
            <span>Skills</span>
          </nav>
        )}
      </div>
      <header className="page-head planner-head">
        <div className="grow">
          <h1>{skill.title}</h1>
          <p className="muted">Pip plant mit dir den Lernpfad – beantworte ein paar Fragen, dann bekommst du einen Vorschlag, den du anpassen kannst.</p>
        </div>
        <button type="button" className="btn ghost sm" title="Skill löschen" onClick={() => undoable(`Skill „${skill.title}“ gelöscht`, () => (deleteSkill(skill.id), navigate('/skills')))}>
          <IconTrash size={15} /> Löschen
        </button>
      </header>
      <SkillMaterial skill={skill} />

      {!questions.length && (q.busy || !q.error) && <Busy kind="questions" task={q} text="Pip überlegt sich Fragen zu deinem Ziel …" />}
      <Failed error={q.error} retry={() => void askQuestions(skill.id)} />

      {questions.length > 0 && !skill.stages.length && !testing && (
        <section className="panel">
          <h2>Ein paar Fragen</h2>
          {questions.map((qq, k) => (
            <Question key={k} skill={skill} index={k} />
          ))}
          <div className="plan-q">
            <b>Bis zu welchem Niveau willst du kommen?</b>
            <div className="chips">
              {skill.levels.map((l, k) => (
                <button key={l} type="button" className={'chip' + (skill.targetLevel === k ? ' on' : '')} onClick={() => updateSkill(skill.id, { targetLevel: k })}>
                  {k + 1}. {l}
                </button>
              ))}
            </div>
          </div>
          <div className="row-gap">
            <button type="button" className="btn primary" onClick={() => (setTesting(true), skill.plan.placement || void makePlacement(skill.id))} disabled={pl.busy || pr.busy}>
              Kurzer Einstufungstest (empfohlen)
            </button>
            <button type="button" className="btn outline" onClick={() => void makeProposal(skill.id)} disabled={pr.busy}>
              Ohne Test: Lernpfad vorschlagen
            </button>
          </div>
          <p className="muted small">Der Einstufungstest (5 kurze Aufgaben) zeigt, was du schon kannst – das überspringst du dann im Lernpfad.</p>
          {pr.busy && <Busy kind="proposal" task={pr} text="Pip plant deinen Lernpfad …" />}
          <Failed error={pr.error} retry={() => void makeProposal(skill.id)} />
        </section>
      )}

      {testing && !skill.stages.length && (
        <>
          {pl.busy && <Busy kind="placement" task={pl} text="Pip stellt den Einstufungstest zusammen …" />}
          <Failed error={pl.error} retry={() => void makePlacement(skill.id)} />
          {skill.plan.placement && (
            <div className="practice">
              <PracticeSetView
                key={skill.plan.placement.id}
                set={skill.plan.placement}
                host={cardHost(
                  skill,
                  (i, patch) => updateSkill(skill.id, (s) => ({ plan: { ...s.plan, placement: s.plan.placement && patchSet(s.plan.placement, i, patch) } })),
                  (patch) => updateSkill(skill.id, (s) => ({ plan: { ...s.plan, placement: s.plan.placement && { ...s.plan.placement, ...patch } } })),
                )}
                head={<p className="muted small">Einstufung – löse, was du kannst; überspringe, was du nicht weißt.</p>}
                onDone={<p className="form-ok">Fertig – jetzt plant Pip deinen Lernpfad.</p>}
              />
              <div className="row-gap">
                <button type="button" className="btn primary" onClick={() => (setTesting(false), void makeProposal(skill.id))} disabled={pr.busy}>
                  <IconSparkle size={16} /> Fertig – Lernpfad vorschlagen
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {skill.stages.length > 0 && <Proposal skill={skill} />}
    </>
  );
}

function Question({ skill, index }: { skill: Skill; index: number }) {
  const qq = skill.plan.questions![index];
  const answer = skill.plan.answers?.[index] ?? '';
  const chosen = answer ? answer.split(' · ') : [];
  const set = (v: string) => updateSkill(skill.id, (s) => ({ plan: { ...s.plan, answers: { ...(s.plan.answers ?? {}), [index]: v } } }));
  const toggle = (o: string) => set(qq.multi ? (chosen.includes(o) ? chosen.filter((x) => x !== o) : [...chosen, o]).join(' · ') : chosen[0] === o ? '' : o);
  const own = chosen.find((c) => !qq.options.includes(c)) ?? '';
  return (
    <div className="plan-q">
      <b>{qq.q}</b>
      <div className="chips">
        {qq.options.map((o) => (
          <button key={o} type="button" className={'chip' + (chosen.includes(o) ? ' on' : '')} onClick={() => toggle(o)}>
            {o}
          </button>
        ))}
      </div>
      <input
        className="input sm"
        placeholder="Oder eigene Antwort …"
        value={own}
        onChange={(e) => set([...chosen.filter((c) => qq.options.includes(c)), e.target.value].filter(Boolean).join(' · '))}
      />
    </div>
  );
}

function Proposal({ skill }: { skill: Skill }) {
  const pr = useSkillTask(skill.id + ':proposal');
  const [wish, setWish] = useState('');
  const [adding, setAdding] = useState<Record<string, string>>({});
  const setStages = (stages: Stage[]) => updateSkill(skill.id, { stages });
  return (
    <section className="panel">
      <h2>Dein Lernpfad</h2>
      {skill.plan.approach && (
        <div className="skill-approach">
          <b>So meisterst du den Skill</b>
          <CardContent text={skill.plan.approach} />
          {skill.plan.duration && <small className="muted">{skill.plan.duration}</small>}
        </div>
      )}
      <div className="plan-q">
        <b>Zielniveau</b>
        <div className="chips">
          {skill.levels.map((l, k) => (
            <button
              key={l}
              type="button"
              className={'chip' + (skill.targetLevel === k ? ' on' : '')}
              disabled={pr.busy}
              onClick={() => {
                if (k === skill.targetLevel) return;
                updateSkill(skill.id, { targetLevel: k });
                void reviseProposal(skill.id, `Passe den Lernpfad an das neue Zielniveau „${l}“ an (Stufen bis einschließlich „${l}“).`);
              }}
            >
              {k + 1}. {l}
            </button>
          ))}
        </div>
      </div>
      {skill.stages.map((st) => (
        <div key={st.id} className="plan-stage">
          <h3>{st.name}</h3>
          {st.goal && <p className="muted small">{st.goal}</p>}
          <ol className="plan-lessons">
            {st.lessons.map((l, k) => (
              <li key={l.id} className={l.known ? 'known' : ''}>
                <span className="grow">
                  <b>{l.title}</b>
                  {l.goal && <small className="muted"> – {l.goal}</small>}
                </span>
                <label className="check-row small" title="Diese Lektion überspringen">
                  <input type="checkbox" checked={!!l.known} onChange={() => setStages(toggleKnown(skill.stages, l.id))} /> kann ich schon
                </label>
                <button type="button" className="icon-btn" aria-label="Nach oben" disabled={k === 0} onClick={() => setStages(moveLesson(skill.stages, l.id, -1))}>
                  <IconArrowUp size={14} />
                </button>
                <button type="button" className="icon-btn" aria-label="Nach unten" disabled={k === st.lessons.length - 1} onClick={() => setStages(moveLesson(skill.stages, l.id, 1))}>
                  <IconArrowDown size={14} />
                </button>
                <button type="button" className="icon-btn" aria-label="Lektion entfernen" onClick={() => setStages(removeLesson(skill.stages, l.id))}>
                  <IconTrash size={14} />
                </button>
              </li>
            ))}
          </ol>
          <div className="input-row">
            <input className="input sm" value={adding[st.id] ?? ''} onChange={(e) => setAdding({ ...adding, [st.id]: e.target.value })} placeholder="Eigene Lektion hinzufügen …" />
            <button
              type="button"
              className="btn ghost sm"
              disabled={!adding[st.id]?.trim()}
              onClick={() => (setStages(addLesson(skill.stages, st.id, adding[st.id])), setAdding({ ...adding, [st.id]: '' }))}
            >
              <IconPlus size={14} /> Hinzufügen
            </button>
          </div>
        </div>
      ))}
      <div className="plan-q">
        <b>Wünsche an den Lernpfad</b>
        <div className="input-row">
          <input className="input" value={wish} onChange={(e) => setWish(e.target.value)} placeholder="z. B. mehr Praxis zu Gutachtenstil, weniger Theorie, Klausurfälle am Ende" />
          <button type="button" className="btn outline" disabled={!wish.trim() || pr.busy} onClick={() => (void reviseProposal(skill.id, wish), setWish(''))}>
            Anpassen
          </button>
        </div>
      </div>
      {pr.busy && <Busy kind="proposal" task={pr} text="Pip passt den Lernpfad an …" />}
      <Failed error={pr.error} retry={() => void makeProposal(skill.id)} />
      <div className="row-gap">
        <button type="button" className="btn primary" disabled={pr.busy} onClick={() => updateSkill(skill.id, { status: 'active' })}>
          Los geht's ›
        </button>
        <CostHint label="pro Lektion" est={{ input: 3000, output: 4000 }} />
      </div>
    </section>
  );
}

// ---------- learning ----------
/** A review started by the smart „Weiter“: its focus lessons and number of tasks. */
type ReviewPlan = { focus?: string[]; count?: number };
type View = { kind: 'lesson'; id: string } | { kind: 'test'; stageId: string } | { kind: 'project'; stageId: string } | { kind: 'sheet'; stageId: string } | { kind: 'review'; plan?: ReviewPlan } | null;

/** Compact structured Chapter List view for fast orientation & uni/school study workflows. */
function ChapterList({
  skill,
  nextLessonId,
  aiOk,
  onOpen,
}: {
  skill: Skill;
  nextLessonId?: string;
  aiOk: boolean;
  onOpen: (v: Exclude<View, null>) => void;
}) {
  const [closedStages, setClosedStages] = useState<Set<string>>(() => {
    const init = new Set<string>();
    if (skill.stages.length > 2) {
      for (const st of skill.stages) {
        if (st.passed && !st.lessons.some((l) => l.id === nextLessonId)) init.add(st.id);
      }
    }
    return init;
  });
  const [openChallengeId, setOpenChallengeId] = useState<string | null>(null);

  const toggleStage = (sid: string) =>
    setClosedStages((cur) => {
      const n = new Set(cur);
      if (n.has(sid)) n.delete(sid);
      else n.add(sid);
      return n;
    });

  return (
    <div className="sk-chapters">
      {skill.stages.map((st, si) => {
        const toLearn = st.lessons.filter((l) => !l.known);
        const doneCount = toLearn.filter(lessonDone).length;
        const pct = toLearn.length ? Math.round((doneCount / toLearn.length) * 100) : 100;
        const ready = stageReady(st);
        const isOpen = !closedStages.has(st.id);
        const canTest = aiOk || Boolean(st.test);
        const canSheet = Boolean(st.passed && (aiOk || st.sheet));
        const canProject = aiOk || Boolean(st.project);

        return (
          <section key={st.id} className={`panel sk-stage-card${st.passed ? ' passed' : ''}`}>
            <button
              type="button"
              className="sk-stage-head"
              aria-expanded={isOpen}
              onClick={() => toggleStage(st.id)}
            >
              <span className={`sk-stage-num${st.passed ? ' ok' : ''}`}>
                {st.passed ? <IconTrophy size={15} /> : si + 1}
              </span>
              <div className="sk-stage-title">
                <div className="sk-stage-row">
                  <b>{st.name}</b>
                  {st.passed && <span className="badge ok">Bestanden</span>}
                </div>
                {st.goal && <small className="muted">{st.goal}</small>}
              </div>
              <div className="sk-stage-meta">
                <span className="small muted">
                  {doneCount}/{toLearn.length}
                </span>
                <span className="sk-stage-bar" aria-hidden="true">
                  <i style={{ width: `${pct}%` }} />
                </span>
                <IconChevronDown size={15} className={`sk-stage-chev${isOpen ? ' open' : ''}`} />
              </div>
            </button>

            {isOpen && (
              <div className="sk-stage-body">
                <ul className="sk-lesson-list">
                  {st.lessons.map((l) => {
                    const done = lessonDone(l);
                    const isNext = nextLessonId === l.id;
                    const stars = lessonStars(l);
                    const solved = l.set ? solvedCount(l.set) : 0;
                    const total = l.set ? problemCount(l.set) : 0;
                    return (
                      <li key={l.id} className={`sk-lesson-row${isNext ? ' current' : ''}${done ? ' done' : ''}${l.known ? ' skipped' : ''}`}>
                        <span className={`sk-lesson-ico${done ? ' ok' : isNext ? ' cur' : ''}`}>
                          {done ? <IconCheck size={13} /> : isNext ? <IconPlay size={12} /> : l.known ? <IconSkip size={12} /> : <span className="sk-dot" />}
                        </span>
                        <div className="sk-lesson-copy">
                          <b>{l.title}</b>
                          <small className="muted">
                            {l.known ? 'Übersprungen' : total > 0 ? `${solved}/${total} Aufgaben gelöst` : l.goal || 'Bereit zum Üben'}
                          </small>
                        </div>
                        {done && (
                          <span className="node-stars sk-stars" aria-label={`${stars} von 3 Sternen`}>
                            {[1, 2, 3].map((s) => (
                              <IconStar key={s} size={13} className={s <= stars ? 'on' : ''} />
                            ))}
                          </span>
                        )}
                        <button
                          type="button"
                          className={`btn sm ${isNext ? 'primary' : 'outline'}`}
                          onClick={() => onOpen({ kind: 'lesson', id: l.id })}
                        >
                          {done ? 'Wiederholen' : isNext ? 'Lernen' : l.known ? 'Öffnen' : 'Üben'}
                        </button>
                      </li>
                    );
                  })}
                </ul>

                {st.challenge && (() => {
                  const ch = st.challenge;
                  const doneCh = (skill.completedChallenges ?? []).includes(ch.id);
                  const expanded = openChallengeId === ch.id;
                  return (
                    <div className={`sk-challenge-card${doneCh ? ' done' : ''}`}>
                      <div className="sk-challenge-top">
                        <div className="sk-challenge-copy">
                          <span className="sk-challenge-badge">Labor-Challenge · Automatisch geprüft</span>
                          <b>{ch.title}</b>
                          <p className="muted small" style={{ margin: '2px 0 0' }}>{ch.goal}</p>
                          <small className="muted">{ch.instructions}</small>
                        </div>
                        <button
                          type="button"
                          className={`btn sm ${doneCh ? 'soft' : 'outline'}`}
                          aria-expanded={expanded}
                          onClick={() => setOpenChallengeId(expanded ? null : ch.id)}
                        >
                          <IconTools size={13} />{' '}
                          {expanded ? 'Labor einklappen' : doneCh ? 'Gelöst ✓ · Nochmal öffnen' : 'Direkt hier lösen (+25 XP)'}
                        </button>
                      </div>
                      {expanded && (
                        <SkillChallengeRunner
                          challenge={ch}
                          alreadyDone={doneCh}
                          onComplete={() => {
                            const cur = skill.completedChallenges ?? [];
                            if (!cur.includes(ch.id)) {
                              updateSkill(skill.id, { completedChallenges: [...cur, ch.id] });
                              addXp(25);
                              notify('Labor-Challenge verifiziert & abgeschlossen (+25 XP)');
                            }
                          }}
                        />
                      )}
                    </div>
                  );
                })()}

                {!skill.mini && (
                  <div className="sk-stage-actions">
                    {canTest && (
                      <button
                        type="button"
                        className={`btn sm ${st.passed ? 'outline' : ready ? 'primary' : 'ghost'}`}
                        disabled={!ready && !st.passed}
                        onClick={() => onOpen({ kind: 'test', stageId: st.id })}
                      >
                        {!ready && !st.passed ? <IconLock size={13} /> : <IconTrophy size={13} />}
                        {st.passed ? 'Stufentest ansehen' : ready ? 'Stufentest starten' : 'Stufentest (erst Lektionen lösen)'}
                      </button>
                    )}
                    {canSheet && (
                      <button type="button" className="btn outline sm" onClick={() => onOpen({ kind: 'sheet', stageId: st.id })}>
                        Spickzettel
                      </button>
                    )}
                    {canProject && (
                      <button
                        type="button"
                        className={`btn sm ${st.project?.done ? 'outline' : 'ghost'}`}
                        disabled={!st.passed && !st.project}
                        onClick={() => onOpen({ kind: 'project', stageId: st.id })}
                      >
                        <IconTools size={13} />
                        {st.project?.done ? 'Mini-Projekt (fertig)' : st.passed ? 'Mini-Projekt anwenden' : 'Mini-Projekt (nach Test)'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function Path({ skill }: { skill: Skill }) {
  const data = useData();
  const navigate = useNavigate();
  const aiOk = hasKey();
  const [view, setView] = useState<View>(null);
  const [viewMode, setViewMode] = useState<SkillViewMode>(readSkillView);
  const [confirm, setConfirm] = useState(false);
  const linkedCourse = skill.courseId ? data.courses.find((c) => c.id === skill.courseId) : undefined;
  const linkedWs = linkedCourse ? data.workspaces.find((w) => w.id === linkedCourse.workspaceId) : undefined;
  const p = skillProgress(skill);
  const next = nextLesson(skill);
  // the smart „Weiter“: a short review, a weak spot or the next lesson – whatever is best now
  const step = nextStep(skill);
  const reached = reachedStage(skill);
  const stars = skill.stages.reduce((sum, st) => sum + st.lessons.reduce((a, l) => a + lessonStars(l), 0), 0);
  const currentRef = useRef<HTMLButtonElement>(null);
  // the lesson just finished: back on the path its station tips over, the stars pop in and Pip hops on
  const [justDone, setJustDone] = useState<string | null>(null);
  const [poke, setPoke] = useState<{ move: PokeMove; n: number; active: boolean } | null>(null);
  const pokeTimer = useRef<number | null>(null);
  useEffect(() => () => { if (pokeTimer.current) window.clearTimeout(pokeTimer.current); }, []);
  const pokePip = () => {
    const n = (poke?.n ?? 0) + 1;
    const move = pokeMove(n);
    setPoke({ move, n, active: true });
    if (pokeTimer.current) window.clearTimeout(pokeTimer.current);
    pokeTimer.current = window.setTimeout(() => setPoke((px) => (px && px.n === n ? { ...px, active: false } : px)), 1500);
  };
  useEffect(() => {
    const enriched = hydrateStarterSkillContent(skill);
    if (enriched) updateSkill(skill.id, { stages: enriched.stages });
  }, [skill.id]);
  useEffect(() => {
    if (!view) currentRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [view]);
  useEffect(() => {
    if (!justDone) return;
    const t = window.setTimeout(() => setJustDone(null), 3200);
    return () => window.clearTimeout(t);
  }, [justDone]);
  let offIndex = 0;

  if (view?.kind === 'lesson')
    return (
      <LessonView
        key={view.id}
        skill={skill}
        lessonId={view.id}
        onBack={() => setView(null)}
        onPath={(lid) => (setJustDone(lid), setView(null))}
        onOpen={(lid) => setView({ kind: 'lesson', id: lid })}
      />
    );
  if (view?.kind === 'test') return <StageTestView skill={skill} stageId={view.stageId} onBack={() => setView(null)} onProject={() => setView({ kind: 'project', stageId: view.stageId })} />;
  if (view?.kind === 'review') return <ReviewView skill={skill} plan={view.plan} onBack={() => setView(null)} />;
  if (view?.kind === 'project') return <ProjectView skill={skill} stageId={view.stageId} onBack={() => setView(null)} />;
  if (view?.kind === 'sheet') return <SheetView skill={skill} stageId={view.stageId} onBack={() => setView(null)} />;

  return (
    <>
      <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
        <Link to="/skills" className="btn ghost sm">
          ‹ Skills
        </Link>
        {linkedCourse && linkedWs && (
          <nav className="crumbs" aria-label="Pfad" style={{ margin: 0 }}>
            <Link to="/library">Bibliothek</Link>
            <span>›</span>
            <Link to={`/library/${linkedWs.slug}/${linkedCourse.slug}?tab=skills`}>{linkedCourse.name}</Link>
            <span>›</span>
            <span>Skills</span>
          </nav>
        )}
      </div>
      <header className="page-head skill-head">
        <div className="skill-head-top">
          <div className="skill-head-copy">
            <span className={'badge ' + skill.domain} data-domain={skill.domain}>{DOMAIN_LABEL[skill.domain]}</span>
            <h1>{skill.title}</h1>
            <p className="muted">
              {p.done} von {p.total} Lektionen{p.skipped ? ` · ${p.skipped} übersprungen` : ''} · erreicht: {reached >= 0 ? skill.stages[reached].name : 'noch keine Stufe'} · Ziel: {skill.levels[skill.targetLevel] ?? '–'}
            </p>
          </div>
          <div className="sk-skill-pip">
            <button
              type="button"
              className={`skills-pip-btn${poke?.active && poke.move === 'flip' ? ' poke-flip' : ''}`}
              aria-label="Pip anstupsen"
              title="Pip anstupsen"
              onClick={pokePip}
            >
              <Mascot
                who="pip"
                mood={poke?.active ? (poke.move === 'flip' ? 'happy' : poke.move) : p.total > 0 && p.done >= p.total ? 'cheer' : 'wave'}
                pulse={poke ? `${poke.n}${poke.active ? 'a' : 'r'}` : undefined}
                size={64}
              />
            </button>
            <span className="skills-pip-bubble">
              {p.total > 0 && p.done >= p.total
                ? 'Alles gemeistert — stark!'
                : next
                  ? `Als Nächstes wartet „${next.lesson.title}“.`
                  : `Schon ${Math.round(p.share * 100)} % geschafft – weiter so!`}
            </span>
          </div>
        </div>
        <SkillSchedule skill={skill} />
        <SkillGoal skill={skill} />
        <span className="bar skill-bar" aria-hidden="true">
          <i style={{ width: `${Math.round(p.share * 100)}%` }} />
        </span>
        <CompetenceStrip skill={skill} onOpen={(lid) => setView({ kind: 'lesson', id: lid })} onTrain={() => (aiOk ? setView({ kind: 'review' }) : next && setView({ kind: 'lesson', id: next.lesson.id }))} />
        <div className="row-gap">
          {step?.kind === 'project' && (aiOk || step.stage.project) ? (
            <span className="skill-next-row">
              <button type="button" className="btn primary" onClick={() => setView({ kind: 'project', stageId: step.stage.id })}>
                Weiter: Mini-Projekt „{step.stage.name}“ ›
              </button>
              <small className="muted skill-next-why">{step.reason}</small>
              <button type="button" className="link-btn small" onClick={() => updateSkill(skill.id, (s) => ({ stages: s.stages.map((st) => (st.id === step.stage.id ? { ...st, projectSkipped: true } : st)) }))}>
                Projekt überspringen
              </button>
            </span>
          ) : step && step.kind !== 'lesson' && step.kind !== 'project' && aiOk ? (
            <span className="skill-next-row">
              <button
                type="button"
                className="btn primary"
                onClick={() => setView({ kind: 'review', plan: step.kind === 'weak' ? { focus: [step.lesson.id], count: 4 } : { count: 4 } })}
              >
                {step.kind === 'review' ? 'Weiter: Kurze Wiederholung ›' : `Weiter: „${step.lesson.title}“ festigen ›`}
              </button>
              <small className="muted skill-next-why">{step.reason}</small>
              {next && (
                <button type="button" className="link-btn small" onClick={() => setView({ kind: 'lesson', id: next.lesson.id })}>
                  Lieber neue Lektion
                </button>
              )}
            </span>
          ) : next ? (
            <button type="button" className="btn primary" onClick={() => setView({ kind: 'lesson', id: next.lesson.id })}>
              Weiter: {next.lesson.title} ›
            </button>
          ) : (
            <p className="form-ok">{skill.mini ? 'Mini-Skill geschafft!' : 'Alle Lektionen geschafft! Mach die Stufentests oder führe dein Wissen weiter.'}</p>
          )}
          {aiOk && canReview(skill) && (
            <button type="button" className="btn outline" onClick={() => setView({ kind: 'review' })}>
              Gemischte Wiederholung
            </button>
          )}
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => printSkillHandbook(skill)}
            title="Alle Spickzettel & Theorie dieses Skills als Handbuch drucken oder als PDF speichern"
          >
            Handbuch / PDF
          </button>
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => {
              const bundle = buildSkillBundle(skill, false);
              const slug = skill.title.replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 48) || 'skill';
              download(`${slug}.merkora-skill`, JSON.stringify(bundle, null, 2));
              notify(`Skill-Paket „${skill.title}.merkora-skill“ erstellt`);
            }}
            title="Diesen Skill als Vorlage (.merkora-skill) teilen"
          >
            <IconDownload size={14} /> Teilen
          </button>
          {aiOk && (
            <button type="button" className="btn ghost sm" onClick={() => updateSkill(skill.id, { status: 'planning' })}>
              Lernpfad ändern
            </button>
          )}
          <button type="button" className="icon-btn" aria-label="Skill löschen" title="Löschen" onClick={() => undoable(`Skill „${skill.title}“ gelöscht`, () => (deleteSkill(skill.id), navigate('/skills')))}>
            <IconTrash size={15} />
          </button>
        </div>
      </header>
      <SkillCelebration skill={skill} />
      {wantsNextIdeas(skill) && <NextIdeas skill={skill} />}
      <div className="path-summary">
        <span>
          <b>
            {p.done} / {p.total}
          </b>{' '}
          Lektionen geschafft
          {p.skipped > 0 && <small className="muted"> · {p.skipped} übersprungen</small>}
        </span>
        <div className="row-gap">
          <span className="path-stars">
            <IconStar size={16} /> {stars} / {p.total * 3}
          </span>
          <div className="sk-view-seg" role="group" aria-label="Darstellung wählen">
            <button
              type="button"
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => (setViewMode('list'), saveSkillView('list'))}
            >
              <IconList size={13} /> Kapitel-Liste
            </button>
            <button
              type="button"
              className={viewMode === 'path' ? 'active' : ''}
              onClick={() => (setViewMode('path'), saveSkillView('path'))}
            >
              <IconGrid size={13} /> Pfad-Ansicht
            </button>
          </div>
        </div>
      </div>
      {viewMode === 'list' ? (
        <ChapterList
          skill={skill}
          nextLessonId={next?.lesson.id}
          aiOk={aiOk}
          onOpen={(v) => setView(v)}
        />
      ) : (
      <div className="path skill-path">
        {skill.stages.map((st, si) => {
          const theme = themeFor(si);
          const toLearn = st.lessons.filter((l) => !l.known);
          const doneHere = toLearn.filter(lessonDone).length;
          const skippedHere = st.lessons.length - toLearn.length;
          const ready = stageReady(st);
          // the stage test is the trophy at the end; Pip waits there once all lessons of the stage are done
          const testCurrent = ready && !st.passed && !next;
          // the lesson just finished was the last one of this stage: the stage test glows
          const unlocked = !!justDone && ready && !st.passed && st.lessons.some((l) => l.id === justDone);
          let prevOff: number | null = null;
          const nodes = [
            ...st.lessons.map((l) => ({ key: l.id, lesson: l as Lesson | null })),
            // a mini skill ends with its lessons – no stage test, no project
            ...(skill.mini
              ? []
              : [
                  { key: st.id + ':test', lesson: null as Lesson | null },
                  // the mini project: apply the whole stage once (after the stage test)
                  { key: st.id + ':project', lesson: null as Lesson | null, project: true },
                ]),
          ];
          return (
            <section
              key={st.id}
              className="path-unit scene"
              style={{ ['--scene-top' as string]: theme.top, ['--scene-bottom' as string]: theme.bottom, ['--scene-accent' as string]: theme.accent }}
            >
              <Waves color="var(--scene-wave)" />
              <span className="scene-bubbles" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
              <header className={'unit-banner' + (st.passed ? ' passed' : '') + (unlocked ? ' unlocked' : '')}>
                <span className="unit-no">{st.passed ? <IconTrophy size={18} /> : si + 1}</span>
                <span className="grow">
                  <b>
                    {st.name} {st.passed && <span className="badge ok">erreicht</span>}
                  </b>
                  {st.passed && (
                    <button type="button" className="btn ghost sm sheet-btn" onClick={() => setView({ kind: 'sheet', stageId: st.id })}>
                      Spickzettel
                    </button>
                  )}
                  {st.goal && <span className="unit-goal">{st.passed ? 'Das kannst du jetzt: ' : 'Danach kannst du: '}{st.goal}</span>}
                  <small>
                    {skippedHere ? `${skippedHere} übersprungen · ` : ''}
                    {doneHere} von {toLearn.length} geschafft{ready && !st.passed ? ' · Stufentest freigeschaltet' : ''}
                  </small>
                  <span className="unit-progress">
                    <i style={{ width: `${toLearn.length ? (doneHere / toLearn.length) * 100 : 100}%` }} />
                  </span>
                </span>
              </header>
              <div className="unit-nodes">
                {nodes.map((n, k) => {
                  const l = n.lesson;
                  const isProject = 'project' in n;
                  const state = isProject
                    ? st.project?.done
                      ? 'done'
                      : st.passed
                        ? 'open'
                        : 'locked'
                    : l
                    ? l.known
                      ? 'skipped'
                      : lessonDone(l)
                      ? 'done'
                      : next?.lesson.id === l.id
                        ? 'current'
                        : 'open'
                    : st.passed
                      ? 'done'
                      : testCurrent
                        ? 'current'
                        : ready
                          ? 'open'
                          : 'locked';
                  const off = PATH_OFFSETS[offIndex++ % PATH_OFFSETS.length];
                  const dx = prevOff === null ? null : prevOff - off;
                  prevOff = off;
                  const mascotSide = off > 0 ? 'left' : 'right';
                  let decoSide: 'left' | 'right' = off > 0 ? 'left' : off < 0 ? 'right' : k % 2 ? 'left' : 'right';
                  if (state === 'current') decoSide = mascotSide === 'left' ? 'right' : 'left';
                  const Icon = isProject ? (state === 'locked' ? IconLock : state === 'done' ? IconCheck : IconTools) : !l ? (state === 'locked' ? IconLock : IconTrophy) : state === 'skipped' ? IconSkip : state === 'done' ? IconCheck : IconStar;
                  const nStars = l ? lessonStars(l) : 0;
                  const sub = isProject ? (st.project?.done ? 'geschafft' : st.passed ? 'jetzt anwenden' : 'nach dem Stufentest') : l ? (l.known ? 'übersprungen – kannst du schon' : l.set ? `${solvedCount(l.set)}/${problemCount(l.set)} gelöst` : '') : st.passed ? 'bestanden' : ready ? 'Stufentest' : 'erst alle Lektionen';
                  return (
                    <div
                      key={n.key}
                      className={`path-node-wrap ${state}${l && l.id === justDone && lessonDone(l) ? ' just-done' : ''}${justDone && state === 'current' ? ' arrived' : ''}`}
                      style={{ transform: `translateX(${off}px)`, animationDelay: `${Math.min(offIndex, 24) * 45}ms`, zIndex: 200 - k }}
                    >
                      {dx !== null && <PathLink dx={dx} height={state === 'current' ? 88 : 58} done={state === 'done' || state === 'current'} fill={!!justDone && state === 'current'} />}
                      <NodeDecor theme={theme} index={k + si * 2} side={decoSide} />
                      {state === 'current' && <span className="node-bubble">{l ? 'Start' : 'Test!'}</span>}
                      {state === 'current' && <Mascot className={`node-mascot ${mascotSide}`} mood="wave" size={64} />}
                      <button
                        ref={state === 'current' ? currentRef : undefined}
                        type="button"
                        className={`path-node ${l ? 'lesson' : 'final'} ${isProject ? 'project' : ''} ${state}`}
                        disabled={state === 'locked'}
                        onClick={() => setView(isProject ? { kind: 'project', stageId: st.id } : l ? { kind: 'lesson', id: l.id } : { kind: 'test', stageId: st.id })}
                        aria-label={`${isProject ? 'Mini-Projekt ' + st.name : l ? l.title : 'Stufentest ' + st.name}${state === 'locked' ? ' (gesperrt)' : state === 'done' && l ? ` (${nStars} Sterne)` : ''}`}
                      >
                        <Icon size={l ? 28 : 30} />
                      </button>
                      <span className="node-label">
                        {isProject ? 'Mini-Projekt' : l ? l.title : `Stufentest`}
                        {sub && <small className="node-sub">{sub}</small>}
                      </span>
                      {state === 'done' && l && (
                        <span className="node-stars" aria-hidden="true">
                          {[1, 2, 3].map((s) => (
                            <IconStar key={s} size={14} className={s <= nStars ? 'on' : ''} />
                          ))}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
              <SwimmingFish seed={si} />
              <SandFloor />
              <FloorDecor />
            </section>
          );
        })}
      </div>
      )}
      <div className="skill-below">
        <SkillCompetence skill={skill} onOpen={(lid) => setView({ kind: 'lesson', id: lid })} onTrain={() => (aiOk ? setView({ kind: 'review' }) : next && setView({ kind: 'lesson', id: next.lesson.id }))} />
        {skill.plan.approach && (
          <details className="panel skill-approach">
            <summary>So meisterst du den Skill</summary>
            <CardContent text={skill.plan.approach} />
          </details>
        )}
        <SkillMaterial skill={skill} />
      </div>
      {confirm && (
        <ConfirmModal
          title="Skill löschen?"
          text={`„${skill.title}“ mit allen Lektionen und deinem Fortschritt wird gelöscht.`}
          onConfirm={() => (deleteSkill(skill.id), navigate('/skills'))}
          onClose={() => setConfirm(false)}
        />
      )}
    </>
  );
}

function findLesson(skill: Skill, lessonId: string): { stage: Stage; lesson: Lesson } | null {
  for (const stage of skill.stages) for (const lesson of stage.lessons) if (lesson.id === lessonId) return { stage, lesson };
  return null;
}

function LessonView({ skill, lessonId, onBack, onPath, onOpen }: { skill: Skill; lessonId: string; onBack: () => void; onPath: (lessonId: string) => void; onOpen: (id: string) => void }) {
  const found = findLesson(skill, lessonId);
  const t = useSkillTask(skill.id + ':' + lessonId);
  useEffect(() => {
    void ensureLesson(skill.id, lessonId);
  }, [skill.id, lessonId]);
  // the time spent in the lesson (for „noch ca. … Std.“) – at most an hour per visit
  useEffect(() => {
    const start = Date.now();
    return () => {
      const m = Math.min(60, (Date.now() - start) / 60000);
      if (m < 0.5) return;
      updateSkill(skill.id, (s) => ({
        stages: s.stages.map((st) => ({ ...st, lessons: st.lessons.map((l) => (l.id === lessonId ? { ...l, minutes: Math.round(((l.minutes ?? 0) + m) * 10) / 10 } : l)) })),
      }));
    };
  }, [skill.id, lessonId]);
  if (!found) return null;
  const { lesson } = found;
  const all = skill.stages.flatMap((st) => st.lessons);
  const after = all[all.findIndex((l) => l.id === lessonId) + 1];
  const host = cardHost(skill, tracked(skill.id, (s) => s.stages.flatMap((st) => st.lessons).find((l) => l.id === lessonId)?.set, (i, patch) =>
    updateSkill(skill.id, (s) => ({
      stages: s.stages.map((st) => ({
        ...st,
        lessons: st.lessons.map((l) => {
          if (l.id !== lessonId || !l.set) return l;
          const set = patchSet(l.set, i, patch);
          // when it is finished for the first time (the smart „Weiter“ counts new lessons since the last review)
          return { ...l, set, ...(!l.doneAt && lessonDone({ ...l, set }) ? { doneAt: Date.now() } : {}) };
        }),
      })),
    }))),
    (patch) => updateSkill(skill.id, (s) => ({ stages: s.stages.map((st) => ({ ...st, lessons: st.lessons.map((l) => (l.id === lessonId && l.set ? { ...l, set: { ...l.set, ...patch } } : l)) })) })),
  );
  return (
    <div className="practice">
      <button type="button" className="btn ghost sm" onClick={onBack}>
        ‹ {skill.title}
      </button>
      {!lesson.set && (t.busy || !t.error) && <Busy kind="lesson" task={t} text={`Pip bereitet die Lektion „${lesson.title}“ vor …`} />}
      <Failed error={t.error} retry={() => void ensureLesson(skill.id, lessonId)} />
      {lesson.set && (
        <PracticeSetView
          key={lesson.set.id}
          set={lesson.set}
          host={host}
          guided
          head={
            <div className="lesson-head">
              <p className="muted small grow">Lektion: {lesson.title}</p>
              <CheckNote skillId={skill.id} set={lesson.set} />
              <SkillGoal skill={skill} compact />
            </div>
          }
          onDone={<LessonEnd lesson={lesson} after={after} onPath={() => onPath(lessonId)} onNext={() => after && onOpen(after.id)} />}
        />
      )}
      {lesson.set && !lesson.set.theory && !lesson.set.bites?.length && (
        <p className="muted small redo-lesson">
          Zu schwer zum Einstieg?{' '}
          <button type="button" className="link-btn" onClick={() => void redoLesson(skill.id, lessonId)} disabled={t.busy}>
            Lektion neu erstellen – mit Grundlagen zuerst
          </button>{' '}
          (dein Fortschritt in dieser Lektion beginnt neu)
        </p>
      )}
    </div>
  );
}

/** The end of a lesson: what went well, what you can do now – and back onto the path, where you see yourself move on. */
function LessonEnd({ lesson, after, onPath, onNext }: { lesson: Lesson; after?: Lesson; onPath: () => void; onNext: () => void }) {
  const progress = lesson.set?.progress ?? [];
  const clean = progress.filter((p) => p.solved && !p.hints && !p.shown && !p.dunno && p.tries <= 1).length;
  const skipped = progress.filter((p) => (p.dunno || p.shown) && !p.solved).length;
  // with „Weiß nicht“ you still finish the lesson and Pip moves on to the next level
  const full = mastered(lesson.set);
  return (
    <div className="lesson-end-card">
      <Mascot mood={full ? 'cheer' : 'happy'} size={76} />
      <div className="grow">
        <b className="lesson-end-title">{full ? 'Lektion geschafft!' : 'Lektion durchgearbeitet!'}</b>
        <p className="lesson-end-clean">
          <IconCheck size={15} /> {clean} von {progress.length} ohne Hilfe gelöst{skipped ? ` · ${skipped} übersprungen` : ''}
        </p>
        {!full && skipped > 0 && (
          <p className="muted small">
            Weiter geht’s zum nächsten Level – die übersprungenen Aufgaben (mit „?“ in der Leiste) kannst du jederzeit nochmal probieren.
          </p>
        )}
        {lesson.goal && (
          <p className="lesson-end-goal">
            <b>Das kannst du jetzt:</b> {lesson.goal}
          </p>
        )}
        <div className="row-gap">
          <button type="button" className="btn primary" data-primary onClick={onPath}>
            Zurück zum Weg
          </button>
          {after && (
            <button type="button" className="btn outline" onClick={onNext}>
              Gleich weiter: {after.title} ›
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function StageTestView({ skill, stageId, onBack, onProject }: { skill: Skill; stageId: string; onBack: () => void; onProject: () => void }) {
  const stage = skill.stages.find((st) => st.id === stageId);
  const aiOk = hasKey();
  const t = useSkillTask(skill.id + ':test:' + stageId);
  useEffect(() => {
    if (aiOk && stage && !stage.test) void makeStageTest(skill.id, stageId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageId, aiOk]);
  if (!stage) return null;
  const host = cardHost(skill, tracked(skill.id, (s) => s.stages.find((st) => st.id === stageId)?.test, (i, patch) =>
    updateSkill(skill.id, (s) => ({
      stages: s.stages.map((st) => {
        if (st.id !== stageId || !st.test) return st;
        const test = patchSet(st.test, i, patch);
        const now = mastered(test);
        if (now && !st.passed) addXp(50);
        return { ...st, test, ...(now ? { passed: true } : {}) };
      }),
    }))),
  );
  return (
    <div className="practice">
      <button type="button" className="btn ghost sm" onClick={onBack}>
        ‹ {skill.title}
      </button>
      {!stage.test && (t.busy || !t.error) && <Busy kind="test" task={t} text={`Pip stellt den Stufentest „${stage.name}“ zusammen …`} />}
      <Failed error={t.error} retry={() => void makeStageTest(skill.id, stageId)} />
      {stage.test && (
        <>
          <PracticeSetView key={stage.test.id} set={stage.test} host={host} focus head={
                <div className="lesson-head">
                  <p className="muted small grow">Stufentest: {stage.name} – ab 80 % richtig ist die Stufe erreicht.</p>
                  <CheckNote skillId={skill.id} set={stage.test} />
                  <SkillGoal skill={skill} compact />
                </div>
              } onDone={
                <div className="test-done">
                  <p className="form-ok">Stufe „{stage.name}“ erreicht! +50 XP</p>
                  {!skill.mini && !stage.project?.done && (aiOk || stage.project) && (
                    <div className="project-teaser">
                      <IconTools size={22} />
                      <span className="grow">
                        <b>Jetzt anwenden: das Mini-Projekt</b>
                        <small>Eine praktische Aufgabe, die alles aus „{stage.name}“ verbindet – etwa 30–60 Minuten, mit Bewertung nach Kriterien.</small>
                      </span>
                      <button type="button" className="btn primary sm" onClick={onProject}>
                        Projekt starten
                      </button>
                    </div>
                  )}
                </div>
              } />
          {aiOk && (
            <button type="button" className="btn ghost sm" onClick={() => void makeStageTest(skill.id, stageId)} disabled={t.busy}>
              Neuen Stufentest erstellen
            </button>
          )}
        </>
      )}
    </div>
  );
}

function ReviewView({ skill, plan, onBack }: { skill: Skill; plan?: ReviewPlan; onBack: () => void }) {
  const t = useSkillTask(skill.id + ':review');
  const [fresh, setFresh] = useState(false);
  useEffect(() => {
    // from the smart „Weiter“ always a fresh short review; otherwise the open one is continued
    if (!t.busy && (plan || !skill.review || skill.review.progress.every((p) => p.solved))) {
      setFresh(true);
      void makeReview(skill.id, plan?.focus, plan?.count);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const host = cardHost(
    skill,
    tracked(skill.id, (s) => s.review, (i, patch) => updateSkill(skill.id, (s) => ({ review: s.review && patchSet(s.review, i, patch) }))),
    (patch) => updateSkill(skill.id, (s) => ({ review: s.review && { ...s.review, ...patch } })),
  );
  return (
    <div className="practice">
      <button type="button" className="btn ghost sm" onClick={onBack}>
        ‹ {skill.title}
      </button>
      {(t.busy || (fresh && !skill.review)) && <Busy kind="review" task={t} text="Pip mischt Aufgaben aus deinen Lektionen …" />}
      <Failed error={t.error} retry={() => void makeReview(skill.id, plan?.focus, plan?.count)} />
      {skill.review && !t.busy && (
        <PracticeSetView
          key={skill.review.id}
          set={skill.review}
          host={host}
          focus
          head={
            <div className="lesson-head">
              <p className="muted small grow">{skill.reviewFocus?.length ? `Schwachstellen-Training: ${skill.reviewFocus.join(', ')}` : 'Gemischte Wiederholung'}</p>
              <CheckNote skillId={skill.id} set={skill.review} />
              <SkillGoal skill={skill} compact />
            </div>
          }
          onDone={
            <div className="row-gap">
              <p className="form-ok grow">{skill.reviewFocus?.length ? 'Gefestigt – stark!' : 'Wiederholung geschafft – das sitzt!'}</p>
              <button type="button" className="btn primary" data-primary onClick={onBack}>
                Zurück zum Weg
              </button>
            </div>
          }
        />
      )}
    </div>
  );
}
