import { useEffect, useMemo, useState } from 'react';
import {
  searchDictionary,
  searchLawNorms,
  type DictLang,
  type LawCountry,
} from '../lib/referencePacks';
import { speak } from '../lib/speech';
import { IconSpeaker } from './Icons';
import { Modal } from './Modal';

type Tab = 'law' | 'dict';

/**
 * Open-Book Reference Drawer / Modal (Phase 3):
 * Searchable offline DE/CH/AT law codes (BGB, StGB, GG, HGB, ZGB, OR, ABGB)
 * and 5-language study dictionary (DE <-> EN / FR / ES / IT) with instant speech playback.
 */
export function ReferenceDrawer({
  open,
  initialTab = 'law',
  initialQuery = '',
  onClose,
}: {
  open: boolean;
  initialTab?: Tab;
  initialQuery?: string;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [query, setQuery] = useState(initialQuery);
  const [country, setCountry] = useState<'ALL' | LawCountry>('ALL');
  const [dictLang, setDictLang] = useState<DictLang>('all');

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setQuery(initialQuery);
    }
  }, [open, initialTab, initialQuery]);

  const lawHits = useMemo(() => searchLawNorms(query, country), [query, country]);
  const dictHits = useMemo(() => searchDictionary(query, dictLang), [query, dictLang]);

  if (!open) return null;

  return (
    <Modal
      wide
      title={tab === 'law' ? 'Offline-Gesetze (Open-Book DE · CH · AT)' : 'Offline-Studienwörterbuch (DE ↔ EN/FR/ES/IT)'}
      onClose={onClose}
      className="ref-drawer-modal"
    >
      <div className="ref-drawer-bar">
        <div className="seg compact" role="tablist" aria-label="Nachschlagewerk">
          <button type="button" role="tab" aria-selected={tab === 'law'} className={tab === 'law' ? 'on' : ''} onClick={() => setTab('law')}>
            Gesetze ({lawHits.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === 'dict'} className={tab === 'dict' ? 'on' : ''} onClick={() => setTab('dict')}>
            Wörterbuch ({dictHits.length})
          </button>
        </div>

        <input
          type="search"
          className="input sm ref-drawer-search"
          placeholder={tab === 'law' ? '§, Artikel, BGB, OR, ABGB oder Stichwort …' : 'Deutsch oder EN / FR / ES / IT suchen …'}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {tab === 'law' ? (
        <>
          <div className="chips" style={{ marginBottom: 10 }}>
            {(['ALL', 'DE', 'CH', 'AT'] as const).map((c) => (
              <button key={c} type="button" className={`chip sm${country === c ? ' on' : ''}`} onClick={() => setCountry(c)}>
                {c === 'ALL' ? 'Alle (DE/CH/AT)' : c}
              </button>
            ))}
          </div>
          <div className="ref-list">
            {lawHits.length === 0 ? (
              <p className="muted small">Keine passende Norm gefunden – versuch z. B. „119“, „Rücktritt“ oder „Art. 97“.</p>
            ) : (
              lawHits.map((norm) => (
                <article key={norm.id} className="ref-card">
                  <div className="ref-card-head">
                    <span className="ref-code-badge">
                      {norm.country} · {norm.code} {norm.section}
                    </span>
                    <b>{norm.title}</b>
                  </div>
                  <p className="ref-norm-text">{norm.text}</p>
                  <div className="ref-exam-tip">
                    <b>Prüfungs-Tipp:</b> {norm.examTip}
                  </div>
                </article>
              ))
            )}
          </div>
        </>
      ) : (
        <>
          <div className="chips" style={{ marginBottom: 10 }}>
            {(
              [
                ['all', 'Alle 5 Sprachen'],
                ['en', 'Englisch'],
                ['fr', 'Französisch'],
                ['es', 'Spanisch'],
                ['it', 'Italienisch'],
              ] as const
            ).map(([code, label]) => (
              <button key={code} type="button" className={`chip sm${dictLang === code ? ' on' : ''}`} onClick={() => setDictLang(code)}>
                {label}
              </button>
            ))}
          </div>
          <div className="ref-list">
            {dictHits.length === 0 ? (
              <p className="muted small">Kein Eintrag gefunden – versuch ein anderes Wort.</p>
            ) : (
              dictHits.map((d) => (
                <article key={d.id} className="ref-card ref-dict-card">
                  <div className="ref-card-head">
                    <span className="ref-code-badge">{d.pos}</span>
                    <b>{d.de}</b>
                    {d.ipaEn && <small className="muted">{d.ipaEn}</small>}
                  </div>
                  <div className="ref-dict-langs">
                    <div>
                      <small className="muted">EN</small> <span>{d.en}</span>{' '}
                      <button type="button" className="icon-btn" aria-label="Englisch vorlesen" onClick={() => speak(d.en, undefined, { lang: 'en' })}>
                        <IconSpeaker size={13} />
                      </button>
                    </div>
                    <div>
                      <small className="muted">FR</small> <span>{d.fr}</span>{' '}
                      <button type="button" className="icon-btn" aria-label="Französisch vorlesen" onClick={() => speak(d.fr.replace(/\s*\([^)]*\)/g, ''), undefined, { lang: 'fr' })}>
                        <IconSpeaker size={13} />
                      </button>
                    </div>
                    <div>
                      <small className="muted">ES</small> <span>{d.es}</span>{' '}
                      <button type="button" className="icon-btn" aria-label="Spanisch vorlesen" onClick={() => speak(d.es, undefined, { lang: 'es' })}>
                        <IconSpeaker size={13} />
                      </button>
                    </div>
                    <div>
                      <small className="muted">IT</small> <span>{d.it}</span>{' '}
                      <button type="button" className="icon-btn" aria-label="Italienisch vorlesen" onClick={() => speak(d.it.replace(/\s*\([^)]*\)/g, ''), undefined, { lang: 'it' })}>
                        <IconSpeaker size={13} />
                      </button>
                    </div>
                  </div>
                  <small className="muted">
                    „{d.exampleDe}“ — <i>{d.exampleEn}</i>
                  </small>
                </article>
              ))
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
