import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type DragEvent } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  IconCalendar,
  IconClose,
  IconEdit,
  IconFlame,
  IconFolder,
  IconKey,
  IconMore,
  IconNote,
  IconRefresh,
  IconSearch,
  IconShuffle,
  IconSparkle,
  IconStar,
  IconStarLine,
  IconTarget,
  IconTrash,
  IconUpload,
} from '../components/Icons';
import { DatePicker } from '../components/DatePicker';
import { Mascot } from '../components/Mascot';
import { Modal, PromptModal } from '../components/Modal';
import { SelectMenu } from '../components/SelectMenu';
import { SkillEmblem, SkillEmblemPicker, SkillProgressRing } from '../components/SkillEmblem';
import { hasKey } from '../lib/ai';
import { useT } from '../lib/i18n';
import { combineMaterialsText, stemOfName, unifiedCourseMaterials, type ModuleMaterialItem } from '../lib/courseDocs';
import { MaterialFolderPicker } from '../components/MaterialFolderPicker';
import { attachSkillFiles, materialAsDeckFile } from '../lib/deckFiles';
import { MATERIAL_ACCEPT, readFileText } from '../lib/files';
import { levelLabel } from '../lib/mockExamCore';
import { pokeMove, type PokeMove } from '../lib/pipLines';
import { DOMAIN_LABEL } from '../lib/practice';
import { materializeSkillBundle } from '../lib/shareBundles';
import { resolveSkillEmblem, SKILL_EMBLEMS, STARTER_GROUP_LABELS, starterCategoryOf, type StarterCategory } from '../lib/skillIcons';
import { skillTaskLabel, startMiniSkill, startSkill, useActiveSkillTasks } from '../lib/skillRun';
import {
  bestStreakAll,
  effectiveTargetDate,
  nextLesson,
  pageTopics,
  skillComplete,
  skillCompletionProgress,
  skillDueSummary,
  skillProgress,
  skillStreak,
  skillToday,
  sortSkills,
  stageReady,
  type Skill,
  type SkillSortMode,
} from '../lib/skills';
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
  const { t, l } = useT();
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
  const [sortBy, setSortBy] = useState<SkillSortMode>('recent');
  const [starterFilter, setStarterFilter] = useState<'all' | StarterCategory>('all');
  const [createMode, setCreateMode] = useState<'full' | 'mini'>('full');
  const [builderOptsOpen, setBuilderOptsOpen] = useState(false);
  const [renaming, setRenaming] = useState<Skill | null>(null);
  const [iconSkill, setIconSkill] = useState<Skill | null>(null);
  const [onboard, setOnboard] = useState(() => !st.skillOnboarded && skills.length === 0);
  useEffect(() => {
    document.title = 'Skills – Merkora';
    void import('./SkillPage');
  }, []);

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
  const [fileTexts, setFileTexts] = useState<Record<string, string>>({});
  const [courseMaterialText, setCourseMaterialText] = useState('');
  const [fileNote, setFileNote] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [dropOver, setDropOver] = useState(false);
  const [linkedCourseId, setLinkedCourseId] = useState('');
  const [linkedFiles, setLinkedFiles] = useState<DeckFile[]>([]);
  const [pickedCourseMats, setPickedCourseMats] = useState<ModuleMaterialItem[]>([]);
  const [folderPickerOpen, setFolderPickerOpen] = useState(false);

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

  const todayDoneTotal = useMemo(
    () => skills.reduce((sum, s) => sum + skillToday(s).done, 0),
    [skills],
  );
  const bestStreak = useMemo(() => bestStreakAll(skills), [skills]);

  const filterAndSort = (list: Skill[]) => {
    const q = myQuery.trim().toLocaleLowerCase('de');
    const aiOk = hasKey();
    const filtered = list.filter((s) => {
      if (courseFilter && s.courseId !== courseFilter) return false;
      if (q && !`${s.title} ${s.topic} ${DOMAIN_LABEL[s.domain]}`.toLocaleLowerCase('de').includes(q)) return false;
      if (myStatus === 'all') return true;
      const isDone = skillComplete(s, aiOk);
      return myStatus === 'done' ? isDone : !isDone;
    });
    return sortSkills(filtered, sortBy, data.exams ?? [], aiOk);
  };

  const allBig = skills.filter((s) => !s.mini);
  const allSmall = skills.filter((s) => s.mini);
  const planningSkills = skills.filter((s) => s.status === 'planning');
  const activeSkillTasks = useActiveSkillTasks();
  const big = filterAndSort(allBig);
  const small = filterAndSort(allSmall);

  const [noAiHint, setNoAiHint] = useState(false);

  const start = () => {
    if (!hasKey()) {
      setNoAiHint(true);
      return;
    }
    if (!topic.trim()) return;
    setNoAiHint(false);
    setSettings({ skillLevel: level });
    const combinedMaterial = [
      material.trim(),
      courseMaterialText.trim(),
      ...files.map((f) => fileTexts[f.name]?.trim()).filter(Boolean),
    ]
      .filter(Boolean)
      .join('\n\n');
    const id =
      createMode === 'mini'
        ? startMiniSkill(topic, withGoal(level), {
            material: combinedMaterial || undefined,
            courseId: linkedCourseId || undefined,
            files: linkedFiles.length ? linkedFiles : undefined,
            targetDate: targetDate || undefined,
          })
        : startSkill(topic, withGoal(level), combinedMaterial, {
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

  const applyCourseMaterials = (itemsToApply: ModuleMaterialItem[], resolvedCourseId?: string, labelName?: string) => {
    if (!itemsToApply.length) return;
    setPickedCourseMats((cur) => {
      const merged = [...cur.filter((x) => !itemsToApply.some((a) => a.id === x.id)), ...itemsToApply];
      const text = combineMaterialsText(merged, 60000);
      setCourseMaterialText(text);
      return merged;
    });
    const dfs = itemsToApply.map((m) => materialAsDeckFile(m)).filter((f): f is DeckFile => f !== null);
    if (dfs.length) setLinkedFiles((cur) => [...cur.filter((x) => !dfs.some((d) => d.id === x.id)), ...dfs]);
    if (resolvedCourseId && !linkedCourseId) setLinkedCourseId(resolvedCourseId);
    if (!topic.trim()) setTopic(labelName ?? stemOfName(itemsToApply[0].name));
    setFileNote(
      `${itemsToApply.length} ${itemsToApply.length === 1 ? 'Datei / Notiz' : 'Dateien & Notizen'} aus dem Materialordner übernommen.`,
    );
  };

  const pullCourseMaterials = () => {
    if (!selectedCourse || !selectedCourseMats.length) return;
    applyCourseMaterials(selectedCourseMats, selectedCourse.id, selectedCourse.name);
  };

  const onFiles = async (list: FileList | null) => {
    const addedTexts: Record<string, string> = {};
    let okCount = 0;
    let firstOkName = '';
    for (const f of Array.from(list ?? [])) {
      try {
        const text = await readFileText(f);
        addedTexts[f.name] = text;
        if (!firstOkName) firstOkName = f.name;
        setFiles((x) => [...x.filter((y) => y.name !== f.name), f]);
        okCount++;
      } catch (e) {
        setFileNote(`${f.name}: ${(e as Error).message}`);
      }
    }
    if (okCount) {
      setFileTexts((cur) => ({ ...cur, ...addedTexts }));
      if (!topic.trim() && firstOkName) setTopic(stemOfName(firstOkName));
      const addedChars = Object.values(addedTexts).reduce((a, t) => a + t.trim().length, 0);
      setFileNote(
        `${okCount} ${okCount === 1 ? 'Datei' : 'Dateien'} angehängt · ${addedChars.toLocaleString('de-DE')} Zeichen ausgelesen.`,
      );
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

  const aiOk = hasKey();
  const hasBuilderOpts = Boolean(linkedCourseId || targetDate || material.trim());

  const pipSay = topic.trim()
    ? l(`Klingt spannend – soll ich dir einen Lernpfad zu „${topic.trim()}“ bauen?`, `Sounds exciting – should I build a learning path for “${topic.trim()}”?`, `Intéressant – voulez-vous un parcours pour « ${topic.trim()} » ?`)
    : mainTab === 'mine'
      ? todayDoneTotal > 0
        ? l(`Heute schon ${todayDoneTotal} ${todayDoneTotal === 1 ? 'Aufgabe' : 'Aufgaben'} gelöst – weiter so!`, `${todayDoneTotal} ${todayDoneTotal === 1 ? 'task' : 'tasks'} solved today – keep going!`, `${todayDoneTotal} exercice(s) réussi(s) aujourd’hui !`)
        : bestStreak >= 2
          ? l(`${bestStreak} Tage am Stück drangeblieben – stark!`, `${bestStreak} days in a row – great consistency!`, `${bestStreak} jours consécutifs !`)
          : l('Schön dich zu sehen! Wähle einen Skill oder entdecke etwas Neues.', 'Good to see you! Pick a skill or explore something new.', 'Ravi de vous revoir ! Choisissez ou explorez une compétence.')
      : aiOk
        ? l('Erstelle deinen Lernpfad aus Vorlesungsfolien oder probiere einen Starter-Skill.', 'Create a learning path from your slides or try a starter skill.', 'Créez votre parcours depuis vos cours ou essayez un starter.')
        : l('Such dir einen Offline-Starter-Skill aus – jeder hat sein eigenes Thema & Labor!', 'Pick an offline starter skill – each comes with its own topic & lab!', 'Choisissez un starter hors ligne avec son propre laboratoire !');

  const starterFull = STARTER_SKILLS.filter(
    (s) => !s.mini && (starterFilter === 'all' || starterCategoryOf(s.id) === starterFilter),
  );
  const starterMini = STARTER_SKILLS.filter(
    (s) => s.mini && (starterFilter === 'all' || starterCategoryOf(s.id) === starterFilter),
  );
  const existingStarterIds = new Set(skills.map((s) => s.id));

  const previewEmblem = topic.trim() ? resolveSkillEmblem({ title: topic, topic }) : SKILL_EMBLEMS.compass;
  const activeOptCount =
    (linkedCourseId ? 1 : 0) +
    (targetDate ? 1 : 0) +
    (material.trim() ? 1 : 0);

  const lowTextFiles = useMemo(
    () =>
      files
        .map((f) => ({ name: f.name, chars: (fileTexts[f.name] ?? '').trim().length }))
        .filter((x) => x.chars < 120),
    [files, fileTexts],
  );
  const totalExtractedChars = useMemo(
    () =>
      files.reduce((sum, f) => sum + (fileTexts[f.name] ?? '').trim().length, 0) +
      courseMaterialText.trim().length,
    [files, fileTexts, courseMaterialText],
  );

  const studioSection = (
    <section
      key="studio"
      className={`panel sk-studio${dropOver ? ' over' : ''}`}
      style={{
        ['--studio-accent' as string]: previewEmblem.color,
        ['--studio-from' as string]: previewEmblem.bgFrom,
        ['--studio-to' as string]: previewEmblem.bgTo,
      } as CSSProperties}
      onDragOver={(e) => (e.preventDefault(), setDropOver(true))}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDropOver(false);
      }}
      onDrop={onDropFiles}
    >
      <div className="sk-studio-head">
        <div className="sk-studio-head-copy">
          <span className="sk-studio-eyebrow">
            <IconSparkle size={12} /> {l('KI-Lernpfad-Planer', 'AI Learning Path Builder', 'Planificateur de parcours IA')}
          </span>
          <h2>{l('Eigenen Skill erstellen', 'Create custom skill', 'Créer une compétence')}</h2>
          <p className="muted small" style={{ margin: 0 }}>
            {createMode === 'mini'
              ? l(
                  'Perfekt für 1 Vorlesung oder ein einzelnes Thema: 3 knackige Lektionen in ~20 Minuten – ohne Planungsfragen sofort los.',
                  'Ideal for 1 lecture or a single topic: 3 crisp lessons in ~20 minutes – jump right in without planning steps.',
                  'Idéal pour 1 cours : 3 leçons courtes en ~20 min, sans planification.',
                )
              : l(
                  'Gib ein Thema oder eine Software (z. B. VS Code, RStudio, Blender) ein oder ziehe Folien, Handbücher & Screenshots direkt hinein.',
                  'Enter a topic or software (e.g. VS Code, Blender) or drag and drop slides, manuals, or UI screenshots directly.',
                  'Entrez un sujet ou logiciel ou glissez vos supports et captures d’écran.',
                )}
          </p>
        </div>
        {!aiOk && (
          <Link to="/settings#ki" className="sk-studio-key-pill">
            <IconKey size={13} /> {l('KI-Verbindung einrichten ›', 'Set up AI connection ›', 'Configurer l’IA ›')}
          </Link>
        )}
      </div>

      <div className="sk-mode-switch" role="group" aria-label={l('Skill-Modus wählen', 'Choose skill mode', 'Choisir le mode')}>
        <button
          type="button"
          className={`sk-mode-btn${createMode === 'full' ? ' on' : ''}`}
          aria-pressed={createMode === 'full'}
          onClick={() => setCreateMode('full')}
        >
          <b>{l('Kompletter Lernpfad', 'Full Learning Path', 'Parcours complet')}</b>
          <small>{l('Mehrere Stufen, Tests & Spickzettel', 'Multi-stage path, tests & cheat sheets', 'Plusieurs niveaux et tests')}</small>
        </button>
        <button
          type="button"
          className={`sk-mode-btn${createMode === 'mini' ? ' on' : ''}`}
          aria-pressed={createMode === 'mini'}
          onClick={() => setCreateMode('mini')}
        >
          <b>{l('20-Min-Mini-Skill (sofort los)', '20-Min Mini-Skill (instant)', 'Mini-Skill 20 min (direct)')}</b>
          <small>{l('1 Vorlesung / Thema → 3 Lektionen, ohne Planung', '1 lecture / topic → 3 lessons, no planning', '1 cours → 3 leçons sans attente')}</small>
        </button>
      </div>

      <div className="sk-composer">
        <div className="sk-composer-main">
          <SkillEmblem emblem={previewEmblem} size={40} />
          <input
            ref={topicInputRef}
            className="sk-composer-input"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && start()}
            placeholder={
              createMode === 'mini'
                ? l('Thema oder Vorlesungs-PDF hineinziehen … z. B. Vorlesung 4: Spieltheorie', 'Topic or drop lecture PDF … e.g. Lecture 4: Game Theory', 'Sujet ou PDF de cours …')
                : l('Was möchtest du meistern? z. B. Lineare Algebra, BGB AT, Python …', 'What do you want to master? e.g. Linear Algebra, Python, Spanish …', 'Que souhaitez-vous maîtriser ? ex. Algèbre, Python …')
            }
            aria-label={l('Thema', 'Topic', 'Sujet')}
          />
          <button type="button" className="sk-composer-go" onClick={start} disabled={aiOk && !topic.trim()}>
            <IconSparkle size={14} /> {createMode === 'mini' ? l('Sofort los', 'Start now', 'Démarrer') : l('Planen', 'Plan', 'Planifier')}
          </button>
        </div>
        {noAiHint && !aiOk && (
          <div
            role="status"
            style={{
              marginTop: 10,
              padding: '10px 12px',
              borderRadius: 'var(--r-md, 12px)',
              background: 'var(--surface-2)',
              border: '1px solid var(--line)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <p className="small" style={{ margin: 0, lineHeight: 1.45 }}>
              <b>Eigene Lernpfade nutzen KI</b> – für maßgeschneiderte Lektionen zu „{topic.trim() || 'deinem Thema'}“ braucht Merkora eine KI-Verbindung.
              Die <b>12 Offline-Skills weiter oben</b> kannst du sofort und komplett kostenlos ohne KI starten!
              Tipp: In der Desktop-App funktioniert auch eine <b>kostenlose lokale PC-KI</b> direkt auf deinem Gerät.
            </p>
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <Link to="/settings#ki" className="btn primary sm">
                <IconKey size={13} /> KI-Verbindung oder lokale PC-KI einrichten
              </Link>
              <button type="button" className="btn ghost sm" onClick={() => setNoAiHint(false)}>
                Schließen
              </button>
            </div>
          </div>
        )}

        <div className="sk-composer-rail">
          <div className="sk-composer-tools">
            <label className="sk-composer-tool" title={l('Vorlesungsfolien, PDF oder Word anhängen', 'Attach slides, PDF or Word', 'Joindre diapos, PDF ou Word')}>
              <IconUpload size={13} /> {l('Folien / PDF', 'Slides / PDF', 'Supports / PDF')}
              <input type="file" multiple accept={MATERIAL_ACCEPT} hidden onChange={(e) => void onFiles(e.target.files)} />
            </label>
            <button
              type="button"
              className={`sk-composer-tool${folderPickerOpen ? ' on' : ''}`}
              aria-expanded={folderPickerOpen}
              onClick={() => setFolderPickerOpen((o) => !o)}
              title={l('Material direkt aus einem Modul-Materialordner auswählen', 'Pick materials directly from a course folder', 'Choisir depuis un dossier de cours')}
            >
              <IconFolder size={13} /> {l('Aus Materialordner', 'From Materials', 'Depuis les supports')}
            </button>
            <button
              type="button"
              className={`sk-composer-tool${builderOptsOpen ? ' on' : ''}`}
              aria-expanded={builderOptsOpen}
              onClick={() => setBuilderOptsOpen((o) => !o)}
            >
              <IconEdit size={13} /> {l('Optionen', 'Options', 'Options')}
              {activeOptCount > 0 && <span className="sk-opts-badge">{activeOptCount}</span>}
            </button>
          </div>
          {dropOver ? (
            <span className="sk-drop-active">{l('Dateien hier loslassen …', 'Drop files here …', 'Déposez ici …')}</span>
          ) : (
            <span className="muted small sk-drop-hint">{l('PDF, Handbücher & UI-Screenshots per Drag & Drop', 'Drag & drop PDF, manuals & UI screenshots', 'Glisser-déposer PDF & captures')}</span>
          )}
        </div>
      </div>

      {folderPickerOpen && (
        <MaterialFolderPicker
          courseId={linkedCourseId || undefined}
          alreadyPickedNames={[...files.map((f) => f.name), ...pickedCourseMats.map((m) => m.name)]}
          onClose={() => setFolderPickerOpen(false)}
          onPick={(items, resolvedCourseId) => {
            applyCourseMaterials(items, resolvedCourseId);
            setFolderPickerOpen(false);
          }}
        />
      )}

      {(fileNote || files.length > 0 || linkedFiles.length > 0) && (
        <div className="sk-files-wrap">
          <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
            {fileNote && <small className="muted">{fileNote}</small>}
            {totalExtractedChars > 0 && (
              <small className="sk-char-total">
                Gesamt: <b>{totalExtractedChars.toLocaleString('de-DE')}</b> Zeichen erkannt
              </small>
            )}
          </div>
          {lowTextFiles.length > 0 && (
            <div className="sk-scan-warn" role="alert">
              <b>Kaum Text erkannt (Scan-PDF?):</b>{' '}
              {lowTextFiles.map((x) => `„${x.name}“ (${x.chars} Zeichen)`).join(', ')}. Eingescannte PDFs enthalten oft nur Bilder statt Text – mach die PDF vorher per OCR durchsuchbar oder füge deine Stichpunkte unter „Optionen“ ein.
            </div>
          )}
          {(files.length > 0 || linkedFiles.length > 0) && (
            <ul className="skill-file-list">
              {linkedFiles.map((f) => (
                <li key={f.id}>
                  <IconNote size={14} /> <span className="grow">{f.name}</span>
                  <button
                    type="button"
                    className="icon-btn sm"
                    aria-label={`${f.name} entfernen`}
                    onClick={() => {
                      setLinkedFiles((x) => x.filter((y) => y.id !== f.id));
                      setPickedCourseMats((cur) => {
                        const nextMats = cur.filter((m) => m.id !== f.id);
                        setCourseMaterialText(nextMats.length ? combineMaterialsText(nextMats, 60000) : '');
                        return nextMats;
                      });
                    }}
                  >
                    <IconClose size={12} />
                  </button>
                </li>
              ))}
              {files.map((f) => {
                const chars = (fileTexts[f.name] ?? '').trim().length;
                const low = chars < 120;
                return (
                  <li key={f.name} className={low ? 'is-low-text' : undefined}>
                    <IconNote size={14} /> <span className="grow">{f.name}</span>
                    <span className={`sk-file-chars${low ? ' warn' : ''}`}>
                      {low ? `⚠ ${chars} Zeichen` : `${chars.toLocaleString('de-DE')} Zeichen`}
                    </span>
                    <button
                      type="button"
                      className="icon-btn sm"
                      aria-label={`${f.name} entfernen`}
                      onClick={() => {
                        setFiles((x) => x.filter((y) => y !== f));
                        setFileTexts((cur) => {
                          const next = { ...cur };
                          delete next[f.name];
                          return next;
                        });
                      }}
                    >
                      <IconClose size={12} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {builderOptsOpen && (
        <div className="sk-studio-opts">
          <div className="sk-uni-grid">
            <div className="sk-uni-field">
              <span className="small muted">Fach / Modul verknüpfen</span>
              <div className="sk-inline-row">
                <SelectMenu
                  value={linkedCourseId}
                  ariaLabel="Fach oder Modul wählen"
                  options={[
                    { value: '', label: 'Keinem Modul zugeordnet' },
                    ...data.courses.map((c, idx) => ({
                      value: c.id,
                      label: c.name,
                      dotColor: `var(--c${(idx % 6) + 1})`,
                    })),
                  ]}
                  onChange={setLinkedCourseId}
                />
                {selectedCourseMats.length > 0 && (
                  <button type="button" className="btn outline sm" onClick={pullCourseMaterials} title="Alle Skripte & PDFs des Moduls direkt übernehmen">
                    <IconFolder size={14} /> Material ({selectedCourseMats.length})
                  </button>
                )}
              </div>
            </div>

            <div className="sk-uni-field">
              <span className="small muted">Ziel- / Prüfungsdatum (optional)</span>
              <DatePicker
                value={targetDate}
                min={dayKey(Date.now())}
                placeholder="Zieldatum wählen"
                ariaLabel="Ziel- oder Prüfungsdatum"
                onChange={setTargetDate}
              />
            </div>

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
            placeholder="Optional: Eigene Notizen, Schwerpunkte oder Prüfungsfragen …"
          />
        </div>
      )}

      {aiOk ? (
        <div className="sk-studio-ideas">
          <div className="sk-studio-ideas-top">
            <CatFilter value={skillCat} onChange={setSkillCat} label="Themen filtern" />
            <button type="button" className="btn ghost sm" onClick={() => setSkillPage((x) => x + 1)} title="Andere Themen vorschlagen">
              <IconShuffle size={13} /> Andere Ideen
            </button>
          </div>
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
        </div>
      ) : (
        <div className="sk-studio-preview-row">
          <span className="muted small">{l('Zum Ausprobieren:', 'Try an example:', 'Exemples :')}</span>
          {['Lineare Algebra', 'BGB AT', 'Zellbiologie', 'Machine Learning'].map((sample) => (
            <button
              key={sample}
              type="button"
              className={`tag${topic === sample ? ' on' : ''}`}
              onClick={() => setTopic(sample)}
            >
              {sample}
            </button>
          ))}
        </div>
      )}
    </section>
  );

  const showcaseSection = (
    <section key="showcase" className="sk-showcase">
      <div className="sk-showcase-head">
        <div>
          <div className="sk-starter-title-row">
            <h2>{l('Sofort starten – kostenlos & offline', 'Start now – free & offline', 'Commencer gratuitement hors ligne')}</h2>
            <span className="sk-free-pill">{l('100 % offline & kostenlos', '100% offline & free', '100 % hors ligne')}</span>
          </div>
          <p className="muted small" style={{ margin: '2px 0 0' }}>
            {l(
              'Kuratierte Lernpfade mit eigenem Symbol, interaktiven Laboren, Code-Tests und Grafiken.',
              'Curated paths with interactive labs, coding exercises and rich visuals.',
              'Parcours avec labos interactifs, code et visuels.',
            )}
          </p>
        </div>
        <div className="sk-showcase-cats" role="group" aria-label={l('Starter-Skills filtern', 'Filter starter skills', 'Filtrer les starters')}>
          {(['all', 'tech', 'mint', 'languages', 'knowledge'] as const).map((cat) => {
            const catLbl =
              cat === 'all'
                ? l('Alle', 'All', 'Tous')
                : cat === 'tech'
                  ? l('Tech & Code', 'Tech & Code', 'Tech & Code')
                  : cat === 'mint'
                    ? l('MINT', 'STEM', 'Sciences')
                    : cat === 'languages'
                      ? l('Sprachen', 'Languages', 'Langues')
                      : l('Wissen & Praxis', 'Knowledge & Practice', 'Savoir & Pratique');
            return (
              <button
                key={cat}
                type="button"
                className={`tag${starterFilter === cat ? ' on' : ''}`}
                aria-pressed={starterFilter === cat}
                onClick={() => setStarterFilter(cat)}
              >
                {catLbl || STARTER_GROUP_LABELS[cat]}
              </button>
            );
          })}
        </div>
      </div>

      {starterFull.length > 0 && (
        <div className="sk-showcase-grid">
          {starterFull.map((meta) => {
            const added = existingStarterIds.has(meta.id);
            const emblem = resolveSkillEmblem({ id: meta.id, title: meta.title, domain: meta.domain });
            return (
              <button
                key={meta.id}
                type="button"
                className="sk-showcase-card"
                style={{ ['--emblem-color' as string]: emblem.color } as CSSProperties}
                onClick={() => launchStarter(meta)}
              >
                <div className="sk-showcase-card-top">
                  <SkillEmblem emblem={emblem} size={46} />
                  <div className="sk-showcase-badges">
                    <span className="sk-feature-pill">{meta.badge}</span>
                    <small className="muted">{meta.minutes}</small>
                  </div>
                </div>
                <div className="sk-showcase-card-body">
                  <h3>{meta.title}</h3>
                  <p className="muted small">{meta.desc}</p>
                </div>
                <div className="sk-showcase-card-foot">
                  <span className="sk-mini-tag">{meta.highlights[0]}</span>
                  <span className="sk-mini-showcase-cta">{added ? l('Öffnen ›', 'Open ›', 'Ouvrir ›') : l('Los geht\u2019s ›', 'Start ›', 'C’est parti ›')}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {starterMini.length > 0 && (
        <div className="sk-mini-showcase-wrap">
          <div className="sk-group-head">
            <h3>{l('15-Minuten Mini-Abenteuer', '15-Minute Mini Quests', 'Mini-défis 15 min')}</h3>
            <span className="sk-group-count">{starterMini.length}</span>
          </div>
          <div className="sk-mini-showcase-grid">
            {starterMini.map((meta) => {
              const added = existingStarterIds.has(meta.id);
              const emblem = resolveSkillEmblem({ id: meta.id, title: meta.title, domain: meta.domain });
              return (
                <button
                  key={meta.id}
                  type="button"
                  className="sk-mini-showcase-card"
                  style={{ ['--emblem-color' as string]: emblem.color } as CSSProperties}
                  onClick={() => launchStarter(meta)}
                >
                  <SkillEmblem emblem={emblem} size={38} />
                  <div className="sk-mini-showcase-copy">
                    <div className="sk-mini-showcase-row">
                      <b>{meta.title}</b>
                      <small className="muted">{meta.minutes}</small>
                    </div>
                    <small className="muted">{meta.desc}</small>
                  </div>
                  <span className="sk-mini-showcase-cta">{added ? l('Öffnen ›', 'Open ›', 'Ouvrir ›') : l('Los ›', 'Go ›', 'Go ›')}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );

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
            <h1>{t('nav.skills')}</h1>
            <p className="muted small" style={{ margin: 0 }}>
              {l(
                'Aktiv lernen statt nur lesen: mit Aufgaben, Laboren, Code und deinen eigenen Vorlesungsfolien.',
                'Learn by doing: interactive tasks, labs, code and your own course materials.',
                'Apprenez par la pratique : exercices, labos, code et vos propres supports.',
              )}
            </p>
            <span className="skills-pip-bubble">{pipSay}</span>
          </div>
        </div>

        <div className="sk-head-right">
          <div className="sk-tabs" role="tablist" aria-label={l('Skills-Bereich', 'Skills section', 'Section compétences')}>
            <button
              type="button"
              role="tab"
              aria-selected={mainTab === 'mine'}
              className={mainTab === 'mine' ? 'sk-tab active' : 'sk-tab'}
              onClick={() => setMainTab('mine')}
            >
              {l('Meine Skills', 'My Skills', 'Mes compétences')}
              {skills.length > 0 && <span className="sk-tab-count">{skills.length}</span>}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mainTab === 'discover'}
              className={mainTab === 'discover' ? 'sk-tab active' : 'sk-tab'}
              onClick={() => setMainTab('discover')}
            >
              <IconSparkle size={14} /> {l('Entdecken & Neu', 'Discover & New', 'Découvrir')}
            </button>
          </div>
          <label className="btn ghost sm sk-import-btn" style={{ cursor: 'pointer' }} title={l('Geteiltes Skill-Paket (.merkora-skill) importieren', 'Import shared skill (.merkora-skill)', 'Importer un skill (.merkora-skill)')}>
            <IconUpload size={14} /> {t('act.import')}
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
      </header>

      {/* Laufende Skill-Erstellungen direkt fortsetzen */}
      {planningSkills.length > 0 && (
        <section className="panel sk-planning-bar" aria-label="Laufende Skill-Erstellungen">
          <div className="sk-planning-head">
            <IconSparkle size={15} />
            <b>Skill-Erstellung fortsetzen ({planningSkills.length})</b>
            <small className="muted">Hier geht es genau dort weiter, wo du aufgehört hast:</small>
          </div>
          <div className="sk-planning-list">
            {planningSkills.map((sk) => {
              const runningTask = activeSkillTasks.find((t) => t.skillId === sk.id);
              const statusText = runningTask
                ? skillTaskLabel(runningTask.kind)
                : sk.stages.length
                  ? 'Lernpfad bereit'
                  : sk.plan.questions?.length
                    ? 'Fragen bereit'
                    : sk.mini
                      ? 'Mini-Skill wird vorbereitet …'
                      : 'Wird vorbereitet …';
              return (
                <Link key={sk.id} to={`/skills/${sk.id}`} className="sk-planning-chip">
                  <SkillEmblem emblem={resolveSkillEmblem(sk)} size={26} />
                  <span className="sk-planning-copy">
                    <b>{sk.title}</b>
                    <small>{statusText}</small>
                  </span>
                  <span className="sk-planning-go">Fortsetzen ›</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 1: MEINE SKILLS */}
      {mainTab === 'mine' && (
        <div className="sk-mine-wrap">
          {skills.length === 0 ? (
            <section className="panel sk-empty">
              <SkillEmblem emblem={SKILL_EMBLEMS.compass} size={54} />
              <h2>{l('Noch keine eigenen Skills', 'No custom skills yet', 'Aucune compétence encore')}</h2>
              <p className="muted">
                {l(
                  'Starte direkt einen kostenlosen Offline-Starter-Skill (ohne KI-Verbindung) oder plane mit Pip deinen eigenen Lernpfad aus Skripten & Folien.',
                  'Start a free offline starter skill right away (no AI needed) or plan a custom path from your slides.',
                  'Démarrez une compétence hors ligne gratuite ou créez votre parcours avec l’IA.',
                )}
              </p>
              <div className="row-gap">
                <button type="button" className="btn primary" onClick={() => setMainTab('discover')}>
                  <IconSparkle size={15} /> {l('Zu Starter-Skills & Lernpfad-Planer', 'Explore Starter Skills & Planner', 'Découvrir les compétences')}
                </button>
              </div>
            </section>
          ) : (
            <>
              <SkillsCompass skills={skills} exams={data.exams ?? []} />
              {/* Search, Status, Course, Subtle Today Pill & Sort Bar */}
              <div className="sk-filter-bar">
                <div className="lib-search sk-search">
                  <IconSearch size={15} />
                  <input
                    value={myQuery}
                    onChange={(e) => setMyQuery(e.target.value)}
                    placeholder={l('Meine Skills durchsuchen …', 'Search my skills …', 'Rechercher …')}
                    aria-label={l('Meine Skills durchsuchen', 'Search my skills', 'Rechercher')}
                  />
                  {myQuery && (
                    <button type="button" className="icon-btn sm" aria-label="Suche leeren" onClick={() => setMyQuery('')}>
                      <IconClose size={13} />
                    </button>
                  )}
                </div>

                <div className="sk-filter-chips">
                  {([
                    ['all', l('Alle', 'All', 'Tous')],
                    ['active', l('Aktiv', 'Active', 'Actifs')],
                    ['done', l('Abgeschlossen', 'Completed', 'Terminés')],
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
                        {l('Alle Fächer', 'All courses', 'Tous les cours')}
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

                <div className="sk-filter-right">
                  {todayDoneTotal > 0 && <span className="sk-kpi-pill">{l('Heute:', 'Today:', 'Auj. :')} {todayDoneTotal}</span>}
                  {bestStreak >= 2 && (
                    <span className="sk-kpi-pill streak">
                      <IconFlame size={12} /> {bestStreak} {l('T.', 'd', 'j')}
                    </span>
                  )}
                  {skills.length >= 2 && (
                    <SelectMenu
                      compact
                      className="sk-sort-select"
                      ariaLabel={l('Skills sortieren', 'Sort skills', 'Trier')}
                      value={sortBy}
                      options={[
                        { value: 'recent', label: l('Zuletzt gelernt', 'Recently studied', 'Récents') },
                        { value: 'progress', label: l('Fortschritt', 'Progress', 'Progrès') },
                        { value: 'due', label: l('Nächster Termin', 'Target date', 'Échéance') },
                        { value: 'title', label: 'A–Z' },
                      ]}
                      onChange={(v) => setSortBy(v as SkillSortMode)}
                    />
                  )}
                </div>
              </div>

              {allBig.length > 0 && (
                <section className="sk-group">
                  <div className="sk-group-head">
                    <h2>{l('Deine Lernpfade', 'Your Learning Paths', 'Vos parcours')}</h2>
                    <span className="sk-group-count">
                      {big.length !== allBig.length ? `${big.length}/${allBig.length}` : allBig.length}
                    </span>
                  </div>
                  {big.length > 0 ? (
                    <div className="skill-grid">
                      {big.map((s) => (
                        <SkillTile key={s.id} skill={s} onRename={() => setRenaming(s)} onPickIcon={() => setIconSkill(s)} />
                      ))}
                    </div>
                  ) : (
                    <p className="muted small">Keine passenden Skills gefunden.</p>
                  )}
                </section>
              )}

              {allSmall.length > 0 && (
                <section className="sk-group">
                  <div className="sk-group-head">
                    <h2>Mini-Skills</h2>
                    <span className="sk-group-count">
                      {small.length !== allSmall.length ? `${small.length}/${allSmall.length}` : allSmall.length}
                    </span>
                  </div>
                  {small.length > 0 ? (
                    <div className="skill-grid">
                      {small.map((s) => (
                        <SkillTile key={s.id} skill={s} onRename={() => setRenaming(s)} onPickIcon={() => setIconSkill(s)} />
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
          {aiOk && onboard && (
            <SkillOnboard
              onDone={(lv) => {
                setOnboard(false);
                if (lv !== undefined) setLevel(lv);
                setSkillCat('');
                setMiniCat('');
              }}
            />
          )}

          {aiOk ? (
            <>
              {studioSection}
              {showcaseSection}
            </>
          ) : (
            <>
              {showcaseSection}
              {studioSection}
            </>
          )}

          {/* 3. AI Mini-Skills (20 Min.) */}
          {aiOk && (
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
                {minis.map((m) => {
                  const emblem = resolveSkillEmblem({ title: m, topic: m });
                  return (
                    <button key={m} type="button" className="mini-card" onClick={() => startMini(m)}>
                      <SkillEmblem emblem={emblem} size={34} />
                      <b>{m}</b>
                      {ideaOf(m) && <span className="mini-teaser">{ideaOf(m)!.info}</span>}
                      <small>Los geht&apos;s ›</small>
                    </button>
                  );
                })}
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

      {iconSkill && (
        <Modal title={`Symbol für „${iconSkill.title}“`} onClose={() => setIconSkill(null)}>
          <SkillEmblemPicker
            value={resolveSkillEmblem(iconSkill).id}
            onSelect={(id) => {
              updateSkill(iconSkill.id, { icon: id });
              setIconSkill(null);
              notify('Skill-Symbol geändert');
            }}
          />
        </Modal>
      )}
    </div>
  );
}

/** Quiet, cross-skill daily compass: due refreshes, weak spots & clearest exam pace. Hidden when empty. */
function SkillsCompass({
  skills,
  exams,
}: {
  skills: Skill[];
  exams: { id: string; date: string; title?: string }[];
}) {
  const { l } = useT();
  const compass = useMemo(() => {
    const now = Date.now();
    const active = skills.filter((s) => s.status === 'active');
    const items = active.map((skill) => {
      const target = effectiveTargetDate(skill, exams);
      const scoped = target && target !== skill.targetDate ? { ...skill, targetDate: target } : skill;
      return { skill, sum: skillDueSummary(scoped, now) };
    });
    const dueList = items
      .filter((x) => x.sum.dueRefresh > 0)
      .sort((a, b) => b.sum.dueRefresh - a.sum.dueRefresh);
    const weakList = items
      .filter((x) => x.sum.weakCount > 0)
      .sort((a, b) => b.sum.weakCount - a.sum.weakCount);
    const paceItem = items
      .filter((x) => x.sum.daysUntilExam !== null && x.sum.daysUntilExam >= 0 && x.sum.openCount > 0)
      .sort((a, b) => (a.sum.daysUntilExam ?? 9999) - (b.sum.daysUntilExam ?? 9999))[0];
    const totalDue = dueList.reduce((acc, x) => acc + x.sum.dueRefresh, 0);
    const totalWeak = weakList.reduce((acc, x) => acc + x.sum.weakCount, 0);
    return { dueList, weakList, paceItem, totalDue, totalWeak };
  }, [skills, exams]);

  if (!compass.dueList.length && !compass.weakList.length && !compass.paceItem) return null;

  const paceLine = (() => {
    if (!compass.paceItem) return '';
    const { skill: ps, sum } = compass.paceItem;
    const daysLeft = sum.daysUntilExam ?? 0;
    const perDay = Math.max(1, Math.ceil(sum.lessonsPerDay ?? 1));
    const finishDays = Math.ceil(sum.openCount / perDay);
    const buffer = daysLeft - finishDays;
    const lWord = sum.openCount === 1 ? 'Lektion' : 'Lektionen';
    if (daysLeft === 0) {
      return `${ps.title}: Termin heute – noch ${sum.openCount} ${lWord} offen`;
    }
    if (buffer >= 1) {
      return `${ps.title}: noch ${sum.openCount} ${lWord} → ${perDay} pro Tag hält dich ${buffer} ${buffer === 1 ? 'Tag' : 'Tage'} vor dem Termin fertig`;
    }
    return `${ps.title}: noch ${sum.openCount} ${lWord} in ${daysLeft} ${daysLeft === 1 ? 'Tag' : 'Tagen'} → ${perDay} pro Tag bis zum Termin`;
  })();

  return (
    <section className="panel skills-compass" aria-label={l('Heute im Fokus', 'Focus today', 'Focus du jour')}>
      <div className="skills-compass-head">
        <IconTarget size={15} />
        <b>{l('Heute im Fokus', 'Focus today', 'Focus du jour')}</b>
        <small className="muted">
          {l('Dein ruhiger Tages-Kompass über alle aktiven Skills', 'Your daily compass across active skills', 'Votre boussole quotidienne')}
        </small>
      </div>
      <div className="skills-compass-grid">
        {compass.dueList.length > 0 && (
          <div className="skills-compass-item due">
            <span className="skills-compass-label">
              <IconRefresh size={13} /> Fällige Auffrischungen ({compass.totalDue})
            </span>
            <div className="skills-compass-pills">
              {compass.dueList.slice(0, 3).map(({ skill: s, sum }) => (
                <Link
                  key={s.id}
                  to={`/skills/${s.id}?v=review&focus=${encodeURIComponent(sum.dueLessonIds.slice(0, 3).join(','))}&count=4`}
                  className="skills-compass-chip"
                >
                  <b>{s.title}</b>
                  <span>
                    {sum.dueRefresh} {sum.dueRefresh === 1 ? 'Lektion' : 'Lektionen'} ›
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
        {compass.weakList.length > 0 && (
          <div className="skills-compass-item weak">
            <span className="skills-compass-label">
              <IconSparkle size={13} /> Offene Schwachstellen ({compass.totalWeak})
            </span>
            <div className="skills-compass-pills">
              {compass.weakList.slice(0, 3).map(({ skill: s, sum }) => (
                <Link key={s.id} to={`/skills/${s.id}?v=weakness`} className="skills-compass-chip">
                  <b>{s.title}</b>
                  <span>
                    {sum.weakCount} {sum.weakCount === 1 ? 'Aufgabe' : 'Aufgaben'} ›
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
        {compass.paceItem && (
          <div className="skills-compass-item pace">
            <span className="skills-compass-label">
              <IconCalendar size={13} /> Prüfungs-Tempo
            </span>
            <div className="skills-compass-pills">
              <Link to={`/skills/${compass.paceItem.skill.id}`} className="skills-compass-chip pace">
                <span>{paceLine}</span>
                <b>Öffnen ›</b>
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function SkillTile({ skill, onRename, onPickIcon }: { skill: Skill; onRename: () => void; onPickIcon: () => void }) {
  const data = useData();
  const aiOk = hasKey();
  const p = skillProgress(skill);
  const cp = skillCompletionProgress(skill, aiOk);
  const pct = Math.round(cp.share * 100);
  const isDone = skillComplete(skill, aiOk);
  const next = nextLesson(skill);
  const nextTest = !skill.mini ? skill.stages.find((st) => stageReady(st) && !st.passed) : undefined;
  const nextProj = !skill.mini
    ? skill.stages.find((st) => st.passed && !st.project?.done && !st.projectSkipped && (Boolean(st.project) || aiOk))
    : undefined;
  const course = skill.courseId ? data.courses.find((c) => c.id === skill.courseId) : undefined;
  const dueDate = effectiveTargetDate(skill, data.exams ?? []);
  const dueSummary = useMemo(() => (skill.status === 'active' ? skillDueSummary(skill) : null), [skill]);
  const emblem = resolveSkillEmblem(skill);

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ left: number; top: number }>({ left: 0, top: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const updatePos = useCallback(() => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const width = 186;
    const menuH = menuRef.current?.offsetHeight ?? 168;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const spaceBelow = vh - rect.bottom - 8;
    const top =
      spaceBelow >= menuH || spaceBelow >= rect.top - 8
        ? Math.min(rect.bottom + 6, vh - menuH - 8)
        : Math.max(8, rect.top - menuH - 6);
    const left = Math.max(8, Math.min(rect.right - width, vw - width - 8));
    setMenuPos({ left, top: Math.max(8, top) });
  }, []);

  useLayoutEffect(() => {
    if (menuOpen) updatePos();
  }, [menuOpen, updatePos]);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (btnRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setMenuOpen(false);
        btnRef.current?.focus();
      }
    };
    const onRepos = () => updatePos();
    document.addEventListener('pointerdown', onDown, true);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onRepos);
    window.addEventListener('scroll', onRepos, true);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', onRepos);
      window.removeEventListener('scroll', onRepos, true);
    };
  }, [menuOpen, updatePos]);

  const togglePin = () => {
    const nextPin = skill.pinned ? undefined : true;
    updateSkill(skill.id, { pinned: nextPin });
    notify(nextPin ? 'Skill angeheftet' : 'Skill gelöst');
  };

  return (
    <Link
      to={`/skills/${skill.id}`}
      className={`skill-tile${skill.pinned ? ' pinned' : ''}${isDone ? ' done' : ''}`}
      data-domain={skill.domain}
      style={{ ['--emblem-color' as string]: emblem.color } as CSSProperties}
    >
      <div className="skill-tile-header">
        <SkillEmblem emblem={emblem} size={42} />
        <div className="skill-tile-right">
          {skill.status !== 'planning' && <SkillProgressRing pct={pct} color={emblem.color} size={38} />}
          <span className="skill-tile-tools">
            {skill.pinned && (
              <button
                type="button"
                className="icon-btn sm pin-star"
                aria-label="Nicht mehr anheften"
                title="Lösen"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  togglePin();
                }}
              >
                <IconStar size={14} />
              </button>
            )}
            <button
              ref={btnRef}
              type="button"
              className="icon-btn sm sk-tile-more-btn"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={`Aktionen für „${skill.title}“`}
              title="Aktionen"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setMenuOpen((o) => !o);
              }}
            >
              <IconMore size={14} />
            </button>
            {menuOpen &&
              createPortal(
                <div
                  ref={menuRef}
                  className="sk-more-menu sk-tile-menu"
                  role="menu"
                  style={{ left: `${menuPos.left}px`, top: `${menuPos.top}px` }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                >
                  <button
                    type="button"
                    role="menuitem"
                    className="sk-more-item"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setMenuOpen(false);
                      togglePin();
                    }}
                  >
                    {skill.pinned ? <IconStar size={14} /> : <IconStarLine size={14} />}
                    {skill.pinned ? 'Lösen' : 'Anheften'}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="sk-more-item"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setMenuOpen(false);
                      onPickIcon();
                    }}
                  >
                    <IconSparkle size={14} /> Symbol ändern
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="sk-more-item"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setMenuOpen(false);
                      onRename();
                    }}
                  >
                    <IconEdit size={14} /> Umbenennen
                  </button>
                  <div className="sk-more-sep" />
                  <button
                    type="button"
                    role="menuitem"
                    className="sk-more-item danger"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setMenuOpen(false);
                      undoable(`Skill „${skill.title}“ gelöscht`, () => deleteSkill(skill.id));
                    }}
                  >
                    <IconTrash size={14} /> Löschen
                  </button>
                </div>,
                document.body,
              )}
          </span>
        </div>
      </div>

      <div className="skill-tile-head-copy">
        <b className="skill-tile-title" title={skill.title}>
          {skill.title}
        </b>
        <span className="tile-badges">
          {skill.mini && <span className="badge mini-badge">Mini</span>}
          {course && <span className="badge course-badge">{course.name}</span>}
          {dueDate && <span className="badge course-badge">{daysUntil(dueDate)}</span>}
          {dueSummary && dueSummary.dueRefresh > 0 && (
            <span
              className="sk-tile-due"
              title={`${dueSummary.dueRefresh} ${dueSummary.dueRefresh === 1 ? 'Lektion' : 'Lektionen'} fällig zur Auffrischung`}
            >
              <IconRefresh size={11} /> {dueSummary.dueRefresh} auffrischen
            </span>
          )}
          {!skill.mini && !course && !dueDate && (
            <span className="small muted">
              {skill.status === 'planning' ? 'In Planung' : `${p.done}/${p.total} Lektionen`}
            </span>
          )}
          {skill.status === 'planning' && (course || dueDate || skill.mini) && (
            <span className="badge course-badge">In Planung</span>
          )}
        </span>
      </div>

      {skill.status === 'planning' ? (
        <div className="skill-tile-plan">
          <small className="muted">{skill.mini ? 'Mini-Skill wird vorbereitet …' : 'Auswahl deiner Themen steht bereit.'}</small>
          {!skill.mini && <span className="sk-tile-plan-pill">Lernpfad fertigstellen ›</span>}
        </div>
      ) : (
        <div className="skill-tile-foot">
          <small className="skill-tile-next">
            {next
              ? `Weiter: ${next.lesson.title}`
              : nextTest
                ? `Test: ${nextTest.name}`
                : nextProj
                  ? `Projekt: ${nextProj.name}`
                  : isDone
                    ? 'Abgeschlossen ✓'
                    : skill.levels[skill.targetLevel] ?? ''}
          </small>
          <SkillTileGoal skill={skill} />
        </div>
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
