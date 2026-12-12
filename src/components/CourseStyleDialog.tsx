import { useState } from 'react';
import { useT } from '../lib/i18n';
import { COVER_ICONS, courseStyleOf, type CoverIcon } from '../lib/look';
import { updateCourseStyle, type Course } from '../lib/store';
import { COVER_ICON_LABEL, CoverIconSvg } from './DeckCover';
import { Modal } from './Modal';

/** Modal for customizing a course/module accent color and clean line icon (matching Deck CoverDialog). */
export function CourseStyleDialog({ course, onClose }: { course: Course; onClose: () => void }) {
  const { l, t } = useT();
  const initial = courseStyleOf(course);
  const [color, setColor] = useState<number | undefined>(course.color);
  const [icon, setIcon] = useState<CoverIcon>(initial.icon);
  const effectiveColor = color ?? initial.color;

  const save = () => {
    updateCourseStyle(course.id, { color, icon });
    onClose();
  };

  return (
    <Modal title={l('Farbe & Symbol anpassen', 'Customize color & icon', 'Personnaliser couleur et icône')} onClose={onClose}>
      <div className="cover-dialog course-style-dialog">
        <div className="course-style-preview" style={{ ['--acc' as string]: `var(--c${effectiveColor})` }}>
          <span className="course-style-ico" aria-hidden="true">
            <CoverIconSvg icon={icon} size={20} />
          </span>
          <div>
            <b>{course.name}</b>
            <small className="muted" style={{ display: 'block' }}>
              {l('Vorschau in Bibliothek & Seitenleiste', 'Preview in library & sidebar', 'Aperçu dans bibliothèque & barre latérale')}
            </small>
          </div>
        </div>

        <span className="field-label">{l('Farbe', 'Color', 'Couleur')}</span>
        <div className="cover-colors" role="radiogroup" aria-label={l('Farbe', 'Color', 'Couleur')}>
          <button
            type="button"
            className={!color ? 'on' : ''}
            style={{
              width: 'auto',
              height: 34,
              borderRadius: 999,
              padding: '0 12px',
              background: !color ? 'var(--primary-soft)' : 'var(--surface-2)',
              color: !color ? 'var(--primary-ink)' : 'var(--ink)',
              boxShadow: 'none',
              fontSize: 13,
              fontWeight: 600,
              border: !color ? '2px solid var(--primary)' : '1px solid var(--line)',
            }}
            onClick={() => setColor(undefined)}
          >
            {l('Auto', 'Auto', 'Auto')}
          </button>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={color === n}
              aria-label={`${l('Farbe', 'Color', 'Couleur')} ${n}`}
              className={color === n ? 'on' : ''}
              style={{ ['--cv' as string]: `var(--c${n})` }}
              onClick={() => setColor(n)}
            />
          ))}
        </div>

        <span className="field-label">{l('Symbol', 'Icon', 'Icône')}</span>
        <div className="cover-icons" role="radiogroup" aria-label={l('Symbol', 'Icon', 'Icône')}>
          {COVER_ICONS.map((ic) => (
            <button
              key={ic}
              type="button"
              role="radio"
              aria-checked={icon === ic}
              title={COVER_ICON_LABEL[ic]}
              aria-label={COVER_ICON_LABEL[ic]}
              className={icon === ic ? 'on' : ''}
              onClick={() => setIcon(ic)}
            >
              <CoverIconSvg icon={ic} size={20} />
            </button>
          ))}
        </div>

        <div className="row-gap end">
          <button type="button" className="btn ghost" onClick={onClose}>
            {t('act.cancel')}
          </button>
          <button type="button" className="btn primary" onClick={save}>
            {l('Übernehmen', 'Apply', 'Appliquer')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
