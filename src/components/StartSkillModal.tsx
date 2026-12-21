import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { hasKey } from '../lib/ai';
import { levelLabel } from '../lib/mockExamCore';
import { DOMAIN_LABEL } from '../lib/practice';
import { startMiniSkill, startSkill } from '../lib/skillRun';
import { installStarterSkill, STARTER_SKILLS } from '../lib/starterSkills';
import { addSkill, setSettings, useData, type DeckFile } from '../lib/store';
import { dayKey } from '../lib/util';
import { DatePicker } from './DatePicker';
import { IconPlay, IconSparkle } from './Icons';
import { Modal } from './Modal';
import { NoKeyNotice } from './NoKey';

const GOAL_LABEL: Record<string, string> = {
  exam: 'für eine Prüfung',
  job: 'für Beruf / Praxis',
  fun: 'aus Interesse',
};

function defaultLevel(st: { skillLevel?: string; eduLevel?: string; eduDetail?: string }) {
  if (st.skillLevel !== undefined) return st.skillLevel;
  if (!st.eduLevel) return '';
  return levelLabel(st.eduLevel) + (st.eduDetail ? ` (${st.eduDetail})` : '');
}

/**
 * Focused modal to start a Skill directly from existing course/module materials or a deck,
 * reusing already-stored files without re-uploading.
 */
export function StartSkillModal({
  initialTopic,
  material,
  files = [],
  courseId: presetCourseId,
  onClose,
}: {
  initialTopic: string;
  material: string;
  files?: DeckFile[];
  courseId?: string;
  onClose: () => void;
}) {
  const data = useData();
  const navigate = useNavigate();
  const st = data.settings;
  const [topic, setTopic] = useState(initialTopic);
  const [level, setLevel] = useState(() => defaultLevel(st));
  const [courseId, setCourseId] = useState(presetCourseId ?? '');
  const [mini, setMini] = useState(false);
  const [targetDate, setTargetDate] = useState('');

  if (!hasKey()) {
    const existingIds = new Set((data.skills ?? []).map((s) => s.id));
    return (
      <Modal title="Offline-Skill starten" onClose={onClose}>
        <NoKeyNotice compact />
        <p className="muted small" style={{ margin: '10px 0 8px' }}>
          Oder starte direkt einen unserer vorinstallierten Offline-Starter-Skills (ohne API-Key &amp; ohne Internet):
        </p>
        <div className="ssm-starter-list">
          {STARTER_SKILLS.map((meta) => {
            const added = existingIds.has(meta.id);
            return (
              <div key={meta.id} className="ssm-starter-item">
                <div className="ssm-starter-copy">
                  <div className="row-gap" style={{ gap: 6 }}>
                    <span className={'badge ' + meta.domain} data-domain={meta.domain}>
                      {DOMAIN_LABEL[meta.domain]}
                    </span>
                    <small className="muted">{meta.minutes}</small>
                  </div>
                  <b>{meta.title}</b>
                  <small className="muted">{meta.desc}</small>
                </div>
                <button
                  type="button"
                  className={`btn sm ${added ? 'outline' : 'primary'}`}
                  onClick={() => {
                    const res = installStarterSkill(meta.id, data.skills ?? [], { courseId: courseId || undefined });
                    if (res.skill) addSkill(res.skill);
                    onClose();
                    navigate(`/skills/${res.id}`);
                  }}
                >
                  <IconPlay size={12} /> {added ? 'Öffnen' : 'Starten'}
                </button>
              </div>
            );
          })}
        </div>
      </Modal>
    );
  }

  const withGoal = (lv: string) => (st.skillGoal && GOAL_LABEL[st.skillGoal] ? [lv, `Ziel: ${GOAL_LABEL[st.skillGoal]}`].filter(Boolean).join(' – ') : lv);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setSettings({ skillLevel: level });
    const id = mini
      ? startMiniSkill(topic.trim(), withGoal(level), {
          material,
          courseId: courseId || undefined,
          files: files.length ? files : undefined,
          targetDate: targetDate || undefined,
        })
      : startSkill(topic.trim(), withGoal(level), material, {
          courseId: courseId || undefined,
          files: files.length ? files : undefined,
          targetDate: targetDate || undefined,
        });
    onClose();
    navigate(`/skills/${id}`);
  };

  return (
    <Modal
      title={mini ? 'Mini-Skill aus Material erstellen' : 'Skill aus Material erstellen'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn ghost" onClick={onClose}>
            Abbrechen
          </button>
          <button type="submit" form="start-skill-form" className="btn primary" disabled={!topic.trim()}>
            <IconSparkle size={14} /> {mini ? 'Mini-Skill starten' : 'Skill starten'}
          </button>
        </>
      }
    >
      <form id="start-skill-form" onSubmit={submit} className="stack-gap">
        <div className="ssm-mode-toggle" role="radiogroup" aria-label="Lernpfad-Modus">
          <button
            type="button"
            role="radio"
            aria-checked={!mini}
            className={`ssm-mode-btn${!mini ? ' active' : ''}`}
            onClick={() => setMini(false)}
          >
            <b>Voller Lernpfad</b>
            <small>Mehrere Stufen, Tests &amp; Projekte</small>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={mini}
            className={`ssm-mode-btn${mini ? ' active' : ''}`}
            onClick={() => setMini(true)}
          >
            <b>Mini-Skill (~20 Min.)</b>
            <small>3 kompakte Lektionen direkt startklar</small>
          </button>
        </div>

        <p className="muted small" style={{ margin: 0 }}>
          {mini
            ? 'Pip baut aus deinem Material einen kompakten Mini-Skill mit 3 direkten Lektionen – ohne Planungs-Fragen.'
            : 'Pip plant anhand deines Materials einen interaktiven Lernpfad mit aktiven Übungslektionen.'}
          {files.length > 0 && ` (${files.length} ${files.length === 1 ? 'Datei' : 'Dateien'} direkt verknüpft, ${material.trim().length.toLocaleString('de-DE')} Zeichen)`}
          {!files.length && material.trim().length > 0 && ` (${material.trim().length.toLocaleString('de-DE')} Zeichen Material übernommen)`}
        </p>

        <div>
          <label className="field-label" htmlFor="ssm-topic">
            Skill-Thema / Titel
          </label>
          <input
            id="ssm-topic"
            className="input"
            autoFocus
            value={topic}
            placeholder="z. B. Zellbiologie, Statistik, Vertragsrecht …"
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>

        <div>
          <label className="field-label" htmlFor="ssm-level">
            Niveau (optional)
          </label>
          <input
            id="ssm-level"
            className="input"
            value={level}
            placeholder="z. B. Bachelor 2. Semester, Gymnasium, Einsteiger …"
            onChange={(e) => setLevel(e.target.value)}
          />
        </div>

        <div>
          <span className="field-label">Zieldatum / Prüfungstermin (optional)</span>
          <DatePicker
            value={targetDate}
            min={dayKey(Date.now())}
            placeholder="Zieldatum wählen (optional)"
            ariaLabel="Zieldatum"
            onChange={setTargetDate}
          />
        </div>

        {data.courses.length > 0 && (
          <div>
            <label className="field-label" htmlFor="ssm-course">
              Modul / Kurs verknüpfen
            </label>
            <select id="ssm-course" className="input" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">Keinem Modul zugeordnet</option>
              {data.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </form>
    </Modal>
  );
}
