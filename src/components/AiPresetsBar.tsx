import { useEffect, useRef, useState } from 'react';
import {
  applyAiPreset,
  deleteAiPreset,
  findMatchingPreset,
  getLastActivePresetId,
  maskApiKey,
  presetSubtitle,
  saveAiPreset,
  suggestPresetName,
  updateAiPreset,
  useAiPresets,
  type AiConfigSnapshot,
  type AiPreset,
} from '../lib/aiPresets';
import { useT } from '../lib/i18n';
import { notify } from '../lib/undo';
import { IconCheck, IconClose, IconEdit, IconKey, IconLock, IconPlus, IconTrash } from './Icons';

export function AiPresetsBar({
  current,
  onApplied,
  onSyncKey,
}: {
  current: AiConfigSnapshot;
  onApplied: (preset: AiPreset) => void;
  onSyncKey: () => void;
}) {
  const { l } = useT();
  const presets = useAiPresets();
  const [creating, setCreating] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const createInputRef = useRef<HTMLInputElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  const activePreset = findMatchingPreset(presets, current);
  const lastId = getLastActivePresetId();
  const modifiedPreset = !activePreset && lastId ? presets.find((p) => p.id === lastId) ?? null : null;

  useEffect(() => {
    if (creating) {
      requestAnimationFrame(() => {
        createInputRef.current?.focus();
        createInputRef.current?.select();
      });
    }
  }, [creating]);

  useEffect(() => {
    if (editingId) {
      requestAnimationFrame(() => {
        editInputRef.current?.focus();
        editInputRef.current?.select();
      });
    }
  }, [editingId]);

  const openCreate = () => {
    setEditingId(null);
    setNameDraft(suggestPresetName({ provider: current.provider, model: current.model }, presets.map((p) => p.name)));
    setCreating(true);
  };

  const commitCreate = () => {
    onSyncKey();
    const created = saveAiPreset({
      name: nameDraft.trim() || undefined,
      provider: current.provider,
      model: current.model,
      baseUrl: current.baseUrl,
      reasoningEffort: current.reasoningEffort,
      claudeBatch: current.claudeBatch,
      apiKey: current.apiKey,
    });
    setCreating(false);
    setNameDraft('');
    notify(l(`KI-Preset „${created.name}“ gespeichert`, `Saved AI preset "${created.name}"`, `Préréglage IA « ${created.name} » enregistré`));
  };

  const overwriteModified = () => {
    if (!modifiedPreset) return;
    onSyncKey();
    const updated = updateAiPreset(modifiedPreset.id, {
      provider: current.provider,
      model: current.model,
      baseUrl: current.baseUrl,
      reasoningEffort: current.reasoningEffort,
      claudeBatch: current.claudeBatch,
      apiKey: current.apiKey,
    });
    if (updated) {
      notify(l(`Preset „${updated.name}“ aktualisiert`, `Updated preset "${updated.name}"`, `Préréglage « ${updated.name} » mis à jour`));
    }
  };

  const handleSelect = (preset: AiPreset) => {
    if (editingId === preset.id) return;
    applyAiPreset(preset);
    onApplied(preset);
  };

  const startRename = (preset: AiPreset) => {
    setCreating(false);
    setEditingId(preset.id);
    setEditName(preset.name);
  };

  const commitRename = () => {
    if (!editingId) return;
    const trimmed = editName.trim();
    if (trimmed) updateAiPreset(editingId, { name: trimmed });
    setEditingId(null);
    setEditName('');
  };

  const handleDelete = (preset: AiPreset) => {
    if (editingId === preset.id) setEditingId(null);
    deleteAiPreset(preset.id);
    notify(l(`Preset „${preset.name}“ entfernt`, `Removed preset "${preset.name}"`, `Préréglage « ${preset.name} » supprimé`));
  };

  return (
    <div className="ai-presets-box" aria-label={l('KI-Presets', 'AI Presets', 'Préréglages IA')}>
      <div className="ai-presets-head">
        <div className="ai-presets-title-wrap">
          <span className="ai-presets-title">{l('KI-Presets', 'AI Presets', 'Préréglages IA')}</span>
          {presets.length > 0 && <span className="ai-presets-count">{presets.length}</span>}
        </div>
        <div className="ai-presets-head-actions">
          {modifiedPreset && !creating && (
            <button
              type="button"
              className="btn outline sm"
              onClick={overwriteModified}
              title={l(
                `Aktuelle Einstellungen in „${modifiedPreset.name}“ übernehmen`,
                `Save current settings into "${modifiedPreset.name}"`,
                `Enregistrer dans « ${modifiedPreset.name} »`,
              )}
            >
              {l(`„${modifiedPreset.name}“ aktualisieren`, `Update "${modifiedPreset.name}"`, `Mettre à jour « ${modifiedPreset.name} »`)}
            </button>
          )}
          {!creating && (
            <button type="button" className="btn outline sm" onClick={openCreate}>
              <IconPlus size={14} />
              <span>{presets.length > 0 ? l('Neues Preset', 'New preset', 'Nouveau') : l('Als Preset speichern', 'Save as preset', 'Enregistrer')}</span>
            </button>
          )}
        </div>
      </div>

      {presets.length === 0 && !creating && (
        <p className="ai-presets-empty muted small">
          {l(
            'Speichere Kombinationen aus Anbieter, Modell und API-Schlüssel, um später mit einem Klick zu wechseln.',
            'Save combinations of provider, model and API key to switch with one click later.',
            'Enregistrez des combinaisons fournisseur, modèle et clé API pour basculer en un clic.',
          )}
        </p>
      )}

      {creating && (
        <div className="ai-preset-form">
          <input
            ref={createInputRef}
            type="text"
            className="input"
            value={nameDraft}
            maxLength={48}
            placeholder={l('Name, z. B. Privat (Flash) oder Uni-Key', 'Name, e.g. Personal (Flash) or Uni Key', 'Nom du préréglage')}
            aria-label={l('Preset-Name', 'Preset name', 'Nom du préréglage')}
            onChange={(e) => setNameDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitCreate();
              } else if (e.key === 'Escape') {
                setCreating(false);
              }
            }}
          />
          <button type="button" className="btn primary sm" onClick={commitCreate}>
            {l('Speichern', 'Save', 'Enregistrer')}
          </button>
          <button
            type="button"
            className="icon-btn sm"
            aria-label={l('Abbrechen', 'Cancel', 'Annuler')}
            onClick={() => setCreating(false)}
          >
            <IconClose size={15} />
          </button>
        </div>
      )}

      {presets.length > 0 && (
        <div className="ai-preset-grid" role="list">
          {presets.map((preset) => {
            const isActive = activePreset?.id === preset.id;
            const isEditing = editingId === preset.id;
            const maskedKey = preset.provider === 'local' ? '' : maskApiKey(preset.apiKey);
            return (
              <div key={preset.id} role="listitem" className={`ai-preset-card${isActive ? ' on' : ''}`}>
                {isEditing ? (
                  <div className="ai-preset-edit-row">
                    <input
                      ref={editInputRef}
                      type="text"
                      className="input"
                      value={editName}
                      maxLength={48}
                      aria-label={l('Preset umbenennen', 'Rename preset', 'Renommer')}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          commitRename();
                        } else if (e.key === 'Escape') {
                          setEditingId(null);
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="icon-btn sm"
                      aria-label={l('Speichern', 'Save', 'Enregistrer')}
                      onClick={commitRename}
                    >
                      <IconCheck size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn sm"
                      aria-label={l('Abbrechen', 'Cancel', 'Annuler')}
                      onClick={() => setEditingId(null)}
                    >
                      <IconClose size={14} />
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      className="ai-preset-main"
                      aria-pressed={isActive}
                      onClick={() => handleSelect(preset)}
                    >
                      <span className={`ai-preset-dot${isActive ? ' on' : ''}`} aria-hidden="true">
                        {isActive && <IconCheck size={11} />}
                      </span>
                      <span className="ai-preset-info">
                        <b className="ai-preset-name">{preset.name}</b>
                        <small className="ai-preset-sub">
                          <span>{presetSubtitle(preset)}</span>
                          {preset.provider === 'local' ? (
                            <span className="ai-preset-badge">{l('Lokal', 'Local', 'Local')}</span>
                          ) : maskedKey ? (
                            <span className="ai-preset-badge ok" title={l('Eigener API-Schlüssel gespeichert', 'Own API key saved', 'Clé API enregistrée')}>
                              <IconKey size={10} /> {maskedKey}
                            </span>
                          ) : (
                            <span className="ai-preset-badge warn">{l('Kein Key', 'No key', 'Sans clé')}</span>
                          )}
                        </small>
                      </span>
                    </button>
                    <div className="ai-preset-actions">
                      <button
                        type="button"
                        className="icon-btn sm"
                        aria-label={l(`„${preset.name}“ umbenennen`, `Rename "${preset.name}"`, `Renommer « ${preset.name} »`)}
                        title={l('Umbenennen', 'Rename', 'Renommer')}
                        onClick={() => startRename(preset)}
                      >
                        <IconEdit size={13} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn sm danger"
                        aria-label={l(`„${preset.name}“ löschen`, `Delete "${preset.name}"`, `Supprimer « ${preset.name} »`)}
                        title={l('Löschen', 'Delete', 'Supprimer')}
                        onClick={() => handleDelete(preset)}
                      >
                        <IconTrash size={13} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {(presets.length > 0 || creating) && (
        <p className="ai-presets-note muted small">
          <IconLock size={12} />
          <span>
            {l(
              'Presets und API-Schlüssel bleiben nur lokal auf diesem Gerät und werden nie synchronisiert oder exportiert.',
              'Presets and API keys stay strictly local on this device and are never synced or exported.',
              'Les préréglages et clés API restent uniquement sur cet appareil.',
            )}
          </span>
        </p>
      )}
    </div>
  );
}
