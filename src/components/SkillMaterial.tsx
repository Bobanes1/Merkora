import { useState } from 'react';
import { attachSkillFiles, linkExistingFilesToSkill, materialAsDeckFile, removeSkillFile } from '../lib/deckFiles';
import { combineMaterialsText } from '../lib/courseDocs';
import { MATERIAL_ACCEPT, readFileText } from '../lib/files';
import { insertTopicLessons } from '../lib/skillRun';
import { nextLesson, type Skill, type SkillScreenshotTour } from '../lib/skills';
import { updateSkill, useData, type DeckFile } from '../lib/store';
import { CreateWithAI } from './CreateWithAI';
import { FileViewer } from './FileViewer';
import { IconCards, IconClose, IconEdit, IconFolder, IconImage, IconNote, IconPlay, IconSparkle, IconTrash, IconUpload } from './Icons';
import { MaterialFolderPicker } from './MaterialFolderPicker';
import { ScreenshotHotspotModal } from './ScreenshotHotspotModal';
import { SelectMenu } from './SelectMenu';

/**
 * „Dein Material“: original documents of a skill + linked course/module selector
 * + 1-click creation of a flashcard deck from this skill's material (zero re-upload).
 */
export function SkillMaterial({ skill }: { skill: Skill }) {
  const data = useData();
  const files = skill.files ?? [];
  const [open, setOpen] = useState<DeckFile | null>(null);
  const [makeDeck, setMakeDeck] = useState(false);
  const [folderPickerOpen, setFolderPickerOpen] = useState(false);
  const [note, setNote] = useState('');
  const [freshMaterial, setFreshMaterial] = useState<{ label: string; excerpt: string } | null>(null);
  const [weaving, setWeaving] = useState(false);
  const [hotspotModal, setHotspotModal] = useState<{ open: boolean; tour?: SkillScreenshotTour; mode: 'edit' | 'play' }>({
    open: false,
    mode: 'edit',
  });
  const tours = skill.uiHotspots ?? [];
  const activeStage = nextLesson(skill)?.stage ?? skill.stages[skill.stages.length - 1];

  const weaveFreshMaterial = async () => {
    if (!freshMaterial || !activeStage || weaving) return;
    setWeaving(true);
    try {
      const ids = await insertTopicLessons(skill.id, activeStage.id, null, freshMaterial.label, {
        materialExcerpt: freshMaterial.excerpt,
      });
      setFreshMaterial(null);
      setNote(
        ids.length
          ? `${ids.length} passende ${ids.length === 1 ? 'Lektion' : 'Lektionen'} in „${activeStage.name}“ eingewebt!`
          : 'Es wurden keine neuen Lektionen ergänzt.',
      );
    } catch (e) {
      setNote((e as Error)?.message || 'Lektionen konnten gerade nicht eingewebt werden.');
    } finally {
      setWeaving(false);
    }
  };

  const add = async (list: FileList | null) => {
    const picked = Array.from(list ?? []);
    const texts: string[] = [];
    for (const f of picked) {
      try {
        texts.push(await readFileText(f));
      } catch (e) {
        setNote(`${f.name}: ${(e as Error).message}`);
      }
    }
    const addedText = texts.filter(Boolean).join('\n\n');
    if (texts.length) updateSkill(skill.id, (s) => ({ material: [s.material, ...texts].filter(Boolean).join('\n\n').slice(0, 60000) }));
    const n = await attachSkillFiles(skill.id, picked);
    if (n || addedText) {
      const names = picked.map((f) => f.name.replace(/\.[^.]+$/, '')).filter(Boolean).slice(0, 2).join(', ');
      setNote(`${n || picked.length} ${(n || picked.length) === 1 ? 'Datei' : 'Dateien'} hinzugefügt – die nächsten Lektionen richten sich auch danach.`);
      if (skill.status === 'active' && activeStage) {
        setFreshMaterial({
          label: names || 'Neue Folien & Notizen',
          excerpt: (addedText || skill.material || names).slice(0, 8000),
        });
      }
    }
  };

  const hasMaterial = Boolean(files.length || skill.material?.trim());
  const deckFallbackText =
    skill.material?.trim() ||
    skill.stages
      .flatMap((st) => [`## ${st.name}: ${st.goal}`, ...st.lessons.map((l) => `- ${l.title}: ${l.goal}`)])
      .join('\n');

  const initialMaterials = files.length
    ? files.map((f, idx) => ({
        name: f.name,
        text: idx === 0 ? (skill.material?.trim() || '') : '',
        file: f,
      }))
    : deckFallbackText
      ? [{ name: skill.title, text: deckFallbackText }]
      : [];

  return (
    <details className="panel skill-material" open={files.length > 0 && files.length <= 3}>
      <summary>
        Material &amp; Modul{' '}
        <small className="muted">
          {files.length ? `${files.length} ${files.length === 1 ? 'Datei' : 'Dateien'}` : skill.material ? 'eingefügter Text' : 'optional'}
        </small>
      </summary>

      {data.courses.length > 0 && (
        <div className="skill-course-row">
          <span className="field-label" style={{ margin: 0 }}>
            Verknüpftes Modul:
          </span>
          <SelectMenu
            ariaLabel="Verknüpftes Modul"
            value={skill.courseId ?? ''}
            options={[
              { value: '', label: 'Keinem Modul zugeordnet' },
              ...data.courses.map((c, idx) => ({
                value: c.id,
                label: c.name,
                dotColor: `var(--c${(idx % 6) + 1})`,
              })),
            ]}
            onChange={(val) => updateSkill(skill.id, { courseId: val || undefined })}
          />
        </div>
      )}

      {files.length > 0 && (
        <ul className="skill-file-list">
          {files.map((f) => (
            <li key={f.id}>
              <button type="button" className="link-btn grow" onClick={() => setOpen(f)}>
                <IconNote size={15} /> {f.name}
              </button>
              <small className="muted">{Math.max(1, Math.round(f.size / 1024))} KB</small>
              <button type="button" className="icon-btn sm" aria-label={`${f.name} entfernen`} onClick={() => removeSkillFile(skill.id, f.id)}>
                <IconClose size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {!files.length && skill.material && <p className="muted small">Du hast Text eingefügt – der Lernpfad richtet sich danach. Dateien kannst du hier ergänzen.</p>}

      <div className="row-gap" style={{ flexWrap: 'wrap', marginTop: 6 }}>
        <label className="btn outline sm">
          <IconUpload size={14} /> Dateien hinzufügen
          <input type="file" multiple accept={MATERIAL_ACCEPT} hidden onChange={(e) => void add(e.target.files)} />
        </label>
        <button
          type="button"
          className={`btn outline sm${folderPickerOpen ? ' active' : ''}`}
          aria-expanded={folderPickerOpen}
          onClick={() => setFolderPickerOpen((o) => !o)}
        >
          <IconFolder size={14} /> Aus Materialordner wählen
        </button>
        {(hasMaterial || deckFallbackText.length >= 40) && (
          <button type="button" className="btn outline sm" onClick={() => setMakeDeck(true)}>
            <IconCards size={14} /> Kartendeck daraus erstellen
          </button>
        )}
        <button type="button" className="btn outline sm" onClick={() => setHotspotModal({ open: true, mode: 'edit' })}>
          <IconImage size={14} /> + Screenshot-Hotspots
        </button>
      </div>

      {tours.length > 0 && (
        <div className="ss-tour-list">
          <div className="small muted"><strong>Interaktive UI-Screenshots ({tours.length})</strong></div>
          <ul className="skill-file-list">
            {tours.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  className="link-btn grow"
                  onClick={() => setHotspotModal({ open: true, tour: t, mode: 'play' })}
                >
                  <IconImage size={15} /> {t.title}
                </button>
                <small className="muted">{t.regions.length} Bereiche</small>
                <button
                  type="button"
                  className="icon-btn sm"
                  aria-label={`${t.title} Rundgang starten`}
                  onClick={() => setHotspotModal({ open: true, tour: t, mode: 'play' })}
                >
                  <IconPlay size={12} />
                </button>
                <button
                  type="button"
                  className="icon-btn sm"
                  aria-label={`${t.title} bearbeiten`}
                  onClick={() => setHotspotModal({ open: true, tour: t, mode: 'edit' })}
                >
                  <IconEdit size={12} />
                </button>
                <button
                  type="button"
                  className="icon-btn sm"
                  aria-label={`${t.title} löschen`}
                  onClick={() =>
                    updateSkill(skill.id, (s) => ({
                      uiHotspots: (s.uiHotspots ?? []).filter((x) => x.id !== t.id),
                    }))
                  }
                >
                  <IconTrash size={12} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {folderPickerOpen && (
        <MaterialFolderPicker
          courseId={skill.courseId}
          alreadyPickedNames={files.map((f) => f.name)}
          onClose={() => setFolderPickerOpen(false)}
          onPick={(items, resolvedCourseId) => {
            if (!items.length) return;
            const dfs = items.map((m) => materialAsDeckFile(m)).filter((f): f is DeckFile => f !== null);
            if (dfs.length) linkExistingFilesToSkill(skill.id, dfs);
            const newText = combineMaterialsText(items, 60000);
            updateSkill(skill.id, (s) => ({
              ...(newText ? { material: [s.material, newText].filter(Boolean).join('\n\n').slice(0, 60000) } : {}),
              ...(resolvedCourseId && !s.courseId ? { courseId: resolvedCourseId } : {}),
            }));
            setNote(`${items.length} ${items.length === 1 ? 'Element' : 'Elemente'} aus dem Materialordner verknüpft.`);
            if (skill.status === 'active' && activeStage) {
              const names = items.map((m) => m.name.replace(/\.[^.]+$/, '')).filter(Boolean).slice(0, 2).join(', ');
              setFreshMaterial({
                label: names || 'Neues Modulmaterial',
                excerpt: (newText || skill.material || names).slice(0, 8000),
              });
            }
            setFolderPickerOpen(false);
          }}
        />
      )}

      {freshMaterial && activeStage && (
        <div className="sk-mat-weave-banner" role="status">
          <div className="sk-mat-weave-copy">
            <strong>Neues Material bereit:</strong> {freshMaterial.label}
            <small className="muted">Fügt 1–3 passende Lektionen direkt in „{activeStage.name}“ ein (bestehender Fortschritt bleibt unberührt).</small>
          </div>
          <div className="row-gap" style={{ gap: 6 }}>
            <button type="button" className="btn primary sm" disabled={weaving} onClick={() => void weaveFreshMaterial()}>
              <IconSparkle size={13} /> {weaving ? 'Wird eingewebt …' : 'Passende Lektionen aus den neuen Folien einweben'}
            </button>
            <button type="button" className="icon-btn sm" aria-label="Hinweis schließen" onClick={() => setFreshMaterial(null)}>
              <IconClose size={12} />
            </button>
          </div>
        </div>
      )}

      {note && <small className="muted"> {note}</small>}
      {open && <FileViewer file={open} onClose={() => setOpen(null)} />}
      {makeDeck && (
        <CreateWithAI
          courseId={skill.courseId}
          initialTitle={skill.title}
          initialMaterials={initialMaterials}
          onClose={() => setMakeDeck(false)}
        />
      )}
      {hotspotModal.open && (
        <ScreenshotHotspotModal
          skill={skill}
          tour={hotspotModal.tour}
          initialMode={hotspotModal.mode}
          onClose={() => setHotspotModal({ open: false, mode: 'edit' })}
        />
      )}
    </details>
  );
}
