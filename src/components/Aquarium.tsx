import { useState, type ReactElement } from 'react';
import { Link } from 'react-router-dom';
import {
  AQUA_FACTS,
  AQUA_ITEMS,
  BANNER_CREATURES,
  MAX_BANNER_CREATURES,
  PIP_ACCESSORIES,
  aquaStats,
  isBannerCreature,
  progressOf,
  resolveBannerCreatures,
  unlockedAccessories,
  unlockedBy,
  type AquaItem,
} from '../lib/aquarium';
import { useT } from '../lib/i18n';
import { pushToast } from '../lib/jobs';
import { getState, setPipCustomization, subscribe, toggleBannerCreature, update, useStore } from '../lib/store';
import { Mascot } from './Mascot';
import { playUi } from '../lib/uiSound';

/** Friendly little drawings (60×40 box) for the sea creatures (shared with HeroScene). */
export const AQUA_ART: Record<string, ReactElement> = {
  minnow: (
    <g>
      <ellipse cx="29" cy="20" rx="20" ry="11" fill="#7df9ff" opacity="0.22" />
      <path d="M39 20l12-7-3 7 3 7z" fill="#38d9e8" />
      <ellipse cx="26" cy="20" rx="14.5" ry="8" fill="#22c3d6" />
      <path d="M23 12q5-4 10 0" fill="#67e8f9" />
      <path d="M16 20q10-3 20 0" stroke="#ccf9ff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <circle cx="17" cy="18.5" r="2.3" fill="#fff" />
      <circle cx="16.5" cy="18.5" r="1.2" fill="#123" />
      <circle cx="44" cy="11" r="1.4" fill="#baf7ff" opacity="0.9" />
      <circle cx="50" cy="8" r="1" fill="#baf7ff" opacity="0.7" />
    </g>
  ),
  shell: (
    <g>
      <path d="M30 8c13 0 20 12 18 22H12C10 20 17 8 30 8z" fill="#ffc6d9" stroke="#f48fb1" strokeWidth="2" />
      <path d="M30 10v20M21 12l3 18M39 12l-3 18" stroke="#f48fb1" strokeWidth="1.6" />
    </g>
  ),
  weed: (
    <g fill="none" strokeLinecap="round">
      <path d="M24 40c-8-10 6-14-2-24s4-12 0-16" stroke="#2bb673" strokeWidth="4" />
      <path d="M34 40c6-9-4-14 3-22" stroke="#1e9e60" strokeWidth="3.5" />
    </g>
  ),
  starfish: <path d="M30 4l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" fill="#ff8a65" stroke="#f4511e" strokeWidth="1.6" strokeLinejoin="round" />,
  clownfish: (
    <g>
      <path d="M44 20l12-9-2 9 2 9z" fill="#ff7a1a" />
      <ellipse cx="28" cy="20" rx="18" ry="11" fill="#ff7a1a" />
      <path d="M20 10v20M31 9v22" stroke="#fff" strokeWidth="3.5" />
      <circle cx="14" cy="17" r="2.6" fill="#fff" />
      <circle cx="13.5" cy="17" r="1.4" fill="#123" />
    </g>
  ),
  crab: (
    <g>
      <path d="M12 16c-6-3-6-10 0-10-1 3 2 6 5 6M48 16c6-3 6-10 0-10 1 3-2 6-5 6" stroke="#e53935" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="30" cy="24" rx="15" ry="10" fill="#ef5350" />
      <circle cx="25" cy="14" r="2.6" fill="#fff" />
      <circle cx="35" cy="14" r="2.6" fill="#fff" />
      <circle cx="25" cy="14" r="1.3" fill="#123" />
      <circle cx="35" cy="14" r="1.3" fill="#123" />
    </g>
  ),
  coral: (
    <g fill="none" strokeLinecap="round">
      <path d="M30 40V26M30 26L20 15M20 15l-3-10M20 15l7-8M30 26l10-10M40 16l-1-11M40 16l8-6" stroke="#ff6f91" strokeWidth="4.5" />
    </g>
  ),
  jelly: (
    <g>
      <path d="M14 18c0-12 32-12 32 0-5 3-10 0-16 3-6-3-11 0-16-3z" fill="#c792ea" />
      <path d="M19 20q-3 8 1 16M26 21q3 9-1 17M34 21q-3 9 1 17M41 20q3 8-1 16" stroke="#b07fd8" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  ),
  bluefish: (
    <g>
      <path d="M44 20l12-9-2 9 2 9z" fill="#1f6fc2" />
      <ellipse cx="28" cy="20" rx="18" ry="12" fill="#2f8fd0" />
      <path d="M12 26q16 8 30-2" stroke="#ffd166" strokeWidth="3" fill="none" />
      <circle cx="14" cy="17" r="2.6" fill="#fff" />
      <circle cx="13.5" cy="17" r="1.4" fill="#123" />
    </g>
  ),
  seahorse: (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M30 4c6 0 9 4 7 8-2 3-6 3-6 7 0 5 7 6 7 12 0 6-8 8-11 4" stroke="#f2b84b" strokeWidth="5" />
      <path d="M36 7l7-1" stroke="#f2b84b" strokeWidth="3" />
      <circle cx="31" cy="8" r="1.3" fill="#123" stroke="none" />
    </g>
  ),
  octopus: (
    <g>
      <path d="M16 22c0-11 28-11 28 0v4H16z" fill="#b8327a" />
      <path d="M18 26q-4 8-8 8M24 26q-1 9-5 11M30 26v12M36 26q1 9 5 11M42 26q4 8 8 8" stroke="#b8327a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="25" cy="18" r="2.4" fill="#fff" />
      <circle cx="35" cy="18" r="2.4" fill="#fff" />
      <circle cx="25" cy="18" r="1.2" fill="#123" />
      <circle cx="35" cy="18" r="1.2" fill="#123" />
    </g>
  ),
  puffer: (
    <g>
      <circle cx="28" cy="20" r="14" fill="#f9d56e" />
      <path d="M28 4v4M16 9l3 3M40 9l-3 3M12 20h4M42 32l-3-3M16 31l3-3" stroke="#d9a520" strokeWidth="2" strokeLinecap="round" />
      <path d="M42 20l10-6v12z" fill="#f2b84b" />
      <circle cx="21" cy="17" r="2.6" fill="#fff" />
      <circle cx="20.5" cy="17" r="1.4" fill="#123" />
    </g>
  ),
  chest: (
    <g>
      <rect x="12" y="18" width="36" height="20" rx="3" fill="#a0632e" />
      <path d="M12 20c0-10 36-10 36 0z" fill="#c17d3c" />
      <rect x="27" y="20" width="6" height="7" rx="1" fill="#f2b84b" />
      <circle cx="24" cy="12" r="2" fill="#ffe27a" />
      <circle cx="36" cy="13" r="1.6" fill="#ffe27a" />
    </g>
  ),
  turtle: (
    <g>
      <ellipse cx="30" cy="22" rx="16" ry="11" fill="#3fa772" />
      <path d="M22 16l8 6 8-6M22 28l8-6 8 6" stroke="#2c7a52" strokeWidth="1.6" fill="none" />
      <circle cx="49" cy="20" r="5" fill="#8fd19e" />
      <circle cx="51" cy="18.5" r="1.1" fill="#123" />
      <path d="M18 30l-5 5M42 30l4 5M18 14l-5-4M42 14l4-4" stroke="#8fd19e" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  anemone: (
    <g fill="none" strokeLinecap="round">
      {[-24, -12, 0, 12, 24].map((r) => (
        <path key={r} d="M30 40q0-14 0-26" stroke="#ff8fab" strokeWidth="3.5" transform={`rotate(${r} 30 40)`} />
      ))}
    </g>
  ),
  snail: (
    <g>
      <path d="M10 34h36q4 0 4-4" stroke="#c9a37a" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="30" cy="24" r="10" fill="#e8b878" />
      <path d="M30 24m-5 0a5 5 0 1 0 5-5" stroke="#b07f45" strokeWidth="2" fill="none" />
    </g>
  ),
  ray: (
    <g>
      <path d="M30 10c10 2 22 8 26 12-8 2-18 4-26 8-8-4-18-6-26-8 4-4 16-10 26-12z" fill="#7b8bb8" />
      <path d="M30 30q2 6 8 10" stroke="#7b8bb8" strokeWidth="2" fill="none" />
      <circle cx="26" cy="17" r="1.3" fill="#123" />
      <circle cx="34" cy="17" r="1.3" fill="#123" />
    </g>
  ),
  whale: (
    <g>
      <path d="M6 22c0-10 14-14 28-12 10 1 16 8 14 14-2 7-16 10-28 8C12 31 6 28 6 22z" fill="#4b6fc9" />
      <path d="M46 18l8-8v14z" fill="#4b6fc9" />
      <path d="M10 26q14 6 34 0" stroke="#c9d6f5" strokeWidth="3" fill="none" />
      <circle cx="16" cy="19" r="1.6" fill="#123" />
    </g>
  ),
  goldfish: (
    <g>
      <path d="M42 20l14-10-3 10 3 10z" fill="#f5a623" />
      <ellipse cx="27" cy="20" rx="17" ry="11" fill="#ffb627" />
      <path d="M22 9q6-6 12 0M22 31q6 6 12 0" fill="#f5a623" />
      <path d="M17 14q8 6 0 12" stroke="#fff3c4" strokeWidth="2" fill="none" />
      <circle cx="13" cy="17" r="2.6" fill="#fff" />
      <circle cx="12.5" cy="17" r="1.4" fill="#123" />
      <circle cx="38" cy="9" r="1.4" fill="#fff6cf" />
      <circle cx="44" cy="5" r="1" fill="#fff6cf" />
    </g>
  ),
  dolphin: (
    <g>
      <path d="M8 24c6-12 22-16 34-10 6 3 10 8 12 12-6-2-10-2-14 0-8 4-22 6-32-2z" fill="#3fb6c9" />
      <path d="M28 12l4-8 4 9z" fill="#3fb6c9" />
      <circle cx="16" cy="21" r="1.6" fill="#123" />
      <path d="M13 26q3 2 6 0" stroke="#123" strokeWidth="1.2" fill="none" />
    </g>
  ),
};

const SEEN_ACC_KEY = 'merkora.seenAccessories';

function readSeenAccessories(): Set<string> | null {
  try {
    const raw = localStorage.getItem(SEEN_ACC_KEY);
    if (!raw) return null;
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.filter((x): x is string => typeof x === 'string')) : null;
  } catch {
    return null;
  }
}

function writeSeenAccessories(set: Set<string>) {
  try {
    localStorage.setItem(SEEN_ACC_KEY, JSON.stringify([...set]));
  } catch {
    /* private mode */
  }
}

/** Notices new inhabitants & Pip accessories while you learn: saved, a toast and the unlock sound. First start with legacy data quietly adopts old unlocks, while brand-new learners always celebrate their very first creature! */
let watching = false;
export function watchAquarium() {
  if (watching) return;
  watching = true;
  let timer: number | undefined;
  let seenAcc: Set<string> | null = readSeenAccessories();
  const check = (isInitial = false) => {
    const d = getState().data;
    const stats = aquaStats(d);
    const have = d.game.aquarium;
    const now = unlockedBy(stats);
    const fresh = now.filter((id) => !have?.[id]);
    let unlockedSomething = false;
    // Only suppress toasts on cold startup when adopting pre-existing legacy progress (!have).
    // Never suppress after startup so a brand-new user's very first Leuchtfisch always celebrates!
    const silentAdopt = isInitial && !have;

    if (fresh.length) {
      const t = Date.now();
      update((x) => ({ ...x, game: { ...x.game, aquarium: { ...(x.game.aquarium ?? {}), ...Object.fromEntries(fresh.map((id) => [id, t])) } } }));
      if (!silentAdopt) {
        for (const id of fresh) {
          const item = AQUA_ITEMS.find((i) => i.id === id);
          if (item && isBannerCreature(item)) {
            pushToast({
              text: `Neues Meerestier freigeschaltet: ${item.name}!`,
              ok: true,
              to: '/stats#meerestiere',
              toLabel: 'Aktivieren',
            });
            unlockedSomething = true;
          }
        }
      }
    }

    const curAcc = unlockedAccessories(stats);
    if (!seenAcc) {
      seenAcc = new Set(curAcc);
      writeSeenAccessories(seenAcc);
    } else {
      const freshAcc = curAcc.filter((id) => id !== 'none' && !seenAcc!.has(id));
      if (freshAcc.length) {
        for (const id of freshAcc) {
          seenAcc.add(id);
          const acc = PIP_ACCESSORIES.find((a) => a.id === id);
          if (acc) {
            pushToast({
              text: `Neues Pip-Accessoire freigeschaltet: ${acc.label}!`,
              ok: true,
              to: '/stats#meerestiere',
              toLabel: 'Pip aufsetzen',
            });
            unlockedSomething = true;
          }
        }
        writeSeenAccessories(seenAcc);
      }
    }

    if (unlockedSomething) playUi('unlock');
  };
  check(true);
  const initial = getState().data;
  let last = {
    reviews: initial.reviews,
    decks: initial.decks,
    todos: initial.todos,
    skills: initial.skills,
    game: initial.game,
  };
  // at most every few seconds (the numbers need a little work)
  subscribe(() => {
    const d = getState().data;
    if (
      d.reviews === last.reviews &&
      d.decks === last.decks &&
      d.todos === last.todos &&
      d.skills === last.skills &&
      d.game === last.game
    ) {
      return;
    }
    last = { reviews: d.reviews, decks: d.decks, todos: d.todos, skills: d.skills, game: d.game };
    window.clearTimeout(timer);
    timer = window.setTimeout(() => check(false), 2500);
  });
}

function CreatureIcon({ item, locked }: { item: AquaItem; locked?: boolean }) {
  return (
    <svg viewBox="0 0 60 40" className={locked ? 'creature-svg locked' : 'creature-svg'} aria-hidden="true">
      {AQUA_ART[item.id]}
    </svg>
  );
}

/** Collection of unlockable sea creatures that learners can toggle (up to 5) for Pip's home banner. */
export function SeaCreaturesCollection() {
  const { l } = useT();
  const data = useStore((s) => s.data);
  const have = data.game.aquarium ?? {};
  const bannerCreatures = data.game.bannerCreatures;
  const stats = aquaStats(data);
  const activeList = resolveBannerCreatures(have, bannerCreatures, MAX_BANNER_CREATURES);
  const activeIds = new Set(activeList.map((i) => i.id));
  const unlocked = BANNER_CREATURES.filter((i) => Boolean(have[i.id]));
  const locked = BANNER_CREATURES.filter((i) => !have[i.id]).sort((a, b) => {
    const diff = progressOf(b, stats) - progressOf(a, stats);
    if (Math.abs(diff) > 0.0001) return diff;
    return a.need - b.need;
  });
  const ordered = [...unlocked, ...locked];
  const limitReached = activeIds.size >= MAX_BANNER_CREATURES;

  const [selectedFact, setSelectedFact] = useState<{ id: string; name: string; text: string } | null>(null);
  const [accPulse, setAccPulse] = useState(0);
  const unlockedAccs = unlockedAccessories(stats);
  const activeAcc = data.game.pipAccessory ?? 'none';

  return (
    <div className="creatures-collection">
      <div className="creatures-head-bar">
        <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="badge">
            {l(
              `${activeIds.size} / ${MAX_BANNER_CREATURES} im Banner aktiv`,
              `${activeIds.size} / ${MAX_BANNER_CREATURES} active in banner`,
              `${activeIds.size} / ${MAX_BANNER_CREATURES} actifs dans la bannière`,
            )}
          </span>
          <span className="muted small">
            {limitReached
              ? l(
                  `Max. ${MAX_BANNER_CREATURES} aktiv – deaktiviere ein Tier zum Tauschen.`,
                  `Max ${MAX_BANNER_CREATURES} active – disable one to swap.`,
                  `Max. ${MAX_BANNER_CREATURES} actifs – désactivez-en un pour échanger.`,
                )
              : l(
                  `${unlocked.length} von ${BANNER_CREATURES.length} freigeschaltet`,
                  `${unlocked.length} of ${BANNER_CREATURES.length} unlocked`,
                  `${unlocked.length} sur ${BANNER_CREATURES.length} débloqués`,
                )}
          </span>
        </div>
        <Link to="/" className="small-link">
          {l('Im Banner ansehen →', 'View in banner →', 'Voir dans la bannière →')}
        </Link>
      </div>

      {selectedFact && (
        <div className="aq-fact-bubble" role="status">
          <span>
            <b>{selectedFact.name}:</b> {selectedFact.text}
          </span>
          <button
            type="button"
            className="icon-btn sm"
            aria-label={l('Hinweis schließen', 'Close note', 'Fermer')}
            onClick={() => setSelectedFact(null)}
          >
            ×
          </button>
        </div>
      )}

      <div className="creature-grid">
        {ordered.map((item) => {
          const isUnlocked = Boolean(have[item.id]);
          if (isUnlocked) {
            const isActive = activeIds.has(item.id);
            const disabled = !isActive && limitReached;
            const fact = AQUA_FACTS[item.id] ?? item.how;
            return (
              <article key={item.id} className={`creature-card unlocked${isActive ? ' active' : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button
                    type="button"
                    style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', flex: 'none', lineHeight: 0 }}
                    title={`${item.name} – ${l('Lerntipp anzeigen', 'Show study tip', 'Afficher un conseil')}`}
                    aria-label={`${item.name}: ${l('Lerntipp anzeigen', 'Show study tip', 'Afficher un conseil')}`}
                    onClick={() =>
                      setSelectedFact((cur) => (cur?.id === item.id ? null : { id: item.id, name: item.name, text: fact }))
                    }
                  >
                    <CreatureIcon item={item} />
                  </button>
                  <div className="grow min0" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <b>{item.name}</b>
                    <small className="muted">{item.how}</small>
                  </div>
                </div>
                <button
                  type="button"
                  className={`creature-toggle${isActive ? ' on' : ''}`}
                  aria-pressed={isActive}
                  disabled={disabled}
                  title={
                    disabled
                      ? l(
                          `Maximal ${MAX_BANNER_CREATURES} Tiere gleichzeitig aktiv – deaktiviere zuerst ein anderes.`,
                          `Up to ${MAX_BANNER_CREATURES} creatures can be active – disable another one first.`,
                          `Jusqu’à ${MAX_BANNER_CREATURES} animaux actifs – désactivez-en d’abord un autre.`,
                        )
                      : isActive
                        ? l('Aus dem Startseiten-Banner entfernen', 'Remove from home banner', 'Retirer de la bannière')
                        : l('Im Startseiten-Banner anzeigen', 'Show in home banner', 'Afficher dans la bannière')
                  }
                  onClick={() => {
                    const res = toggleBannerCreature(item.id, MAX_BANNER_CREATURES);
                    if (!res.limited) playUi('tick');
                  }}
                >
                  {isActive
                    ? l('Aktiv im Banner', 'Active in banner', 'Actif dans la bannière')
                    : l('Aktivieren', 'Activate', 'Activer')}
                </button>
              </article>
            );
          }

          const p = progressOf(item, stats);
          const curVal = Math.min(stats[item.stat], item.need);
          return (
            <article key={item.id} className="creature-card locked">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CreatureIcon item={item} locked />
                <div className="grow min0" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <b>{item.name}</b>
                  <small className="muted">{item.how}</small>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 'auto' }}>
                <span className="bar grow" aria-hidden="true">
                  <i style={{ width: `${Math.round(p * 100)}%` }} />
                </span>
                <small className="muted" style={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                  {curVal} / {item.need}
                </small>
              </div>
            </article>
          );
        })}
      </div>

      <div className="pip-customize-panel">
        <Mascot who="pip" mood="happy" size={64} pulse={accPulse} />
        <div className="grow min0">
          <div className="small muted" style={{ marginBottom: 6 }}>
            {l('Pip-Accessoires', 'Pip accessories', 'Accessoires de Pip')}
          </div>
          <div className="chips">
            {PIP_ACCESSORIES.map((acc) => {
              const ok = unlockedAccs.includes(acc.id);
              return (
                <button
                  key={acc.id}
                  type="button"
                  disabled={!ok}
                  className={`chip sm${activeAcc === acc.id ? ' on' : ''}`}
                  title={ok ? acc.how : `Gesperrt: ${acc.how}`}
                  onClick={() => {
                    setPipCustomization({ pipAccessory: acc.id });
                    setAccPulse((p) => p + 1);
                  }}
                >
                  {acc.label}
                  {!ok && ' 🔒'}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export const Aquarium = SeaCreaturesCollection;
