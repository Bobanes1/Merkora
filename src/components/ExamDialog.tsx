import { useEffect, useRef, useState } from 'react';
import type { Skill } from '../lib/skills';
import { addExam, updateExam, useStore, type Exam } from '../lib/store';

const EMPTY_SKILLS: Skill[] = [];
import { dayKey } from '../lib/util';
import { DatePicker } from './DatePicker';
import { TimePicker } from './TimePicker';
import { ScopePicker, type Scope } from './DeckPicker';
import { Modal } from './Modal';

/** Create or edit an exam and choose the decks it covers. */
export function ExamDialog({
  exam,
  presetDeckId,
  presetCourseId,
  presetDate,
  onClose,
}: {
  exam?: Exam;
  presetDeckId?: string;
  presetCourseId?: string;
  presetDate?: string;
  onClose: () => void;
}) {
  const rawSkills = useStore((s) => s.data.skills);
  const skills = rawSkills ?? EMPTY_SKILLS;
  const [title, setTitle] = useState(exam?.title ?? '');
  const [date, setDate] = useState(exam?.date ?? presetDate ?? dayKey(Date.now() + 14 * 86_400_000));
  const [time, setTime] = useState(exam?.time ?? '');
  const [note, setNote] = useState(exam?.note ?? '');
  const [scope, setScope] = useState<Scope>(() => ({
    deckIds: exam?.deckIds ?? (presetDeckId ? [presetDeckId] : []),
    courseIds: exam?.courseIds ?? (presetCourseId ? [presetCourseId] : undefined),
    folderIds: exam?.folderIds,
  }));
  const [skillIds, setSkillIds] = useState<string[]>(() => {
    if (exam) {
      const set = new Set(exam.skillIds ?? []);
      for (const sk of skills) {
        if (sk.examId === exam.id) set.add(sk.id);
      }
      return [...set];
    }
    if (presetCourseId) {
      return skills.filter((sk) => sk.courseId === presetCourseId).map((sk) => sk.id);
    }
    return [];
  });
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);

  const toggleSkill = (id: string) =>
    setSkillIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const ok = title.trim() && /^\d{4}-\d{2}-\d{2}$/.test(date);
  const save = () => {
    if (!ok) return;
    const patch = {
      title: title.trim(),
      date,
      time: time || undefined,
      note: note.trim() || undefined,
      deckIds: scope.deckIds,
      courseIds: scope.courseIds?.length ? scope.courseIds : undefined,
      folderIds: scope.folderIds?.length ? scope.folderIds : undefined,
      skillIds: skillIds.length ? skillIds : undefined,
    };
    if (exam) updateExam(exam.id, patch);
    else addExam(patch);
    onClose();
  };

  return (
    <Modal
      title={exam ? 'Prüfung bearbeiten' : 'Prüfung eintragen'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn ghost" onClick={onClose}>
            Abbrechen
          </button>
          <button type="button" className="btn primary" onClick={save} disabled={!ok}>
            Speichern
          </button>
        </>
      }
    >
      <label className="field-label" htmlFor="exam-title">
        Prüfung
      </label>
      <input
        id="exam-title"
        ref={ref}
        className="input"
        placeholder="z. B. Klausur PR-Forschung"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && save()}
      />
      <div className="form-grid">
        <div>
          <label className="field-label" htmlFor="exam-date">
            Datum
          </label>
          <DatePicker id="exam-date" value={date} placeholder="Prüfungsdatum wählen" clearable={false} ariaLabel="Prüfungsdatum" onChange={setDate} />
        </div>
        <div>
          <label className="field-label" htmlFor="exam-time">
            Uhrzeit (optional)
          </label>
          <TimePicker id="exam-time" value={time} placeholder="Uhrzeit wählen" ariaLabel="Uhrzeit" onChange={setTime} />
        </div>
      </div>
      <span className="field-label">Was kommt dran?</span>
      <p className="muted small scope-hint">Hakst du einen ganzen Kurs oder Ordner an, gehören auch Decks dazu, die du später noch hinzufügst.</p>
      <ScopePicker value={scope} onChange={setScope} whole />
      {skills.length > 0 && (
        <>
          <span className="field-label">Verknüpfte Skills (optional)</span>
          <div className="exam-skill-picker">
            {skills.map((sk) => {
              const active = skillIds.includes(sk.id);
              return (
                <button
                  key={sk.id}
                  type="button"
                  role="checkbox"
                  aria-checked={active}
                  className={'chip' + (active ? ' active' : '')}
                  onClick={() => toggleSkill(sk.id)}
                >
                  {active ? '✓ ' : '+ '}
                  {sk.title}
                </button>
              );
            })}
          </div>
        </>
      )}
      <label className="field-label" htmlFor="exam-note">
        Notiz (optional)
      </label>
      <input id="exam-note" className="input" placeholder="Raum, Hilfsmittel …" value={note} onChange={(e) => setNote(e.target.value)} />
      <p className="muted small">Karten dieser Decks werden so geplant, dass jede vor der Prüfung noch einmal drankommt.</p>
    </Modal>
  );
}
