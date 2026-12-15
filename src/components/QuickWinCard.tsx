import { useRef } from 'react';
import {
  ShieldCheck,
  Smile,
  TrendingUp,
  Users,
  Leaf,
  GitBranch,
  ImagePlus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { GainKey, QuickWinData } from '../types/quickWin';

interface QuickWinCardProps {
  data: QuickWinData;
  onChange: (next: QuickWinData) => void;
}

const GAIN_ITEMS: { key: GainKey; label: string; icon: typeof ShieldCheck }[] = [
  { key: 'safety', label: 'Sécurité & Conditions de travail', icon: ShieldCheck },
  { key: 'quality', label: 'Qualité & Satisfaction client', icon: Smile },
  { key: 'efficiency', label: 'Efficacité & Gain de temps', icon: TrendingUp },
  { key: 'team', label: "Vie d'équipe & RH", icon: Users },
  { key: 'environment', label: 'Environnement & Déchets', icon: Leaf },
  { key: 'process', label: 'Modes opératoires & Process', icon: GitBranch },
];

export function QuickWinCard({ data, onChange }: QuickWinCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeSlotRef = useRef<number | null>(null);

  const updateField = <K extends keyof QuickWinData>(field: K, value: QuickWinData[K]) => {
    onChange({ ...data, [field]: value });
  };

  const toggleGain = (key: GainKey) => {
    onChange({
      ...data,
      gains: {
        ...data.gains,
        [key]: !data.gains[key],
      },
    });
  };

  const handlePhotoCountChange = (count: 1 | 2 | 3 | 4) => {
    const nextPhotos = Array.from({ length: count }, (_, idx) => {
      return (
        data.photos[idx] ?? {
          id: `photo-${idx + 1}`,
          url: null,
          caption: '',
          menuOpen: false,
        }
      );
    });
    onChange({ ...data, photoCount: count, photos: nextPhotos });
  };

  const triggerFilePicker = (index: number) => {
    activeSlotRef.current = index;
    fileInputRef.current?.click();
  };

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    const index = activeSlotRef.current;
    event.target.value = '';
    if (!file || index === null) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      const nextPhotos = data.photos.map((item, idx) =>
        idx === index ? { ...item, url: result, menuOpen: false } : item
      );
      onChange({ ...data, photos: nextPhotos });
    };
    reader.readAsDataURL(file);
  };

  const setMenuOpen = (index: number, open: boolean) => {
    const nextPhotos = data.photos.map((item, idx) =>
      idx === index ? { ...item, menuOpen: open } : item
    );
    onChange({ ...data, photos: nextPhotos });
  };

  const removePhoto = (index: number) => {
    const nextPhotos = data.photos.map((item, idx) =>
      idx === index ? { ...item, url: null, menuOpen: false } : item
    );
    onChange({ ...data, photos: nextPhotos });
  };

  const updateCaption = (index: number, caption: string) => {
    const nextPhotos = data.photos.map((item, idx) =>
      idx === index ? { ...item, caption } : item
    );
    onChange({ ...data, photos: nextPhotos });
  };

  const visiblePhotos = data.photos.slice(0, data.photoCount);

  return (
    <section className="quickwin-card" aria-label="Fiche Quick Win">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={handleFileSelected}
      />

      <header className="quickwin-top">
        <div>
          <h1 className="quickwin-title">Quick Win</h1>
          <p className="quickwin-subtitle">Une idée, un impact !</p>
        </div>

        <div className="quickwin-box">
          <label className="quickwin-label" htmlFor="qw-date">
            RÉALISÉ LE
          </label>
          <input
            id="qw-date"
            type="text"
            className="quickwin-input"
            value={data.date}
            placeholder="JJ/MM/AAAA"
            onChange={(e) => updateField('date', e.target.value)}
          />
        </div>
      </header>

      <div className="quickwin-meta-row">
        <div className="quickwin-box">
          <label className="quickwin-label" htmlFor="qw-collab">
            COLLABORATEUR RESPONSABLE
          </label>
          <input
            id="qw-collab"
            type="text"
            className="quickwin-input"
            value={data.collaborator}
            placeholder="Prénom NOM"
            onChange={(e) => updateField('collaborator', e.target.value)}
          />
        </div>

        <div className="quickwin-box">
          <label className="quickwin-label" htmlFor="qw-ua">
            UA DU COLLABORATEUR
          </label>
          <input
            id="qw-ua"
            type="text"
            className="quickwin-input"
            value={data.ua}
            placeholder="Ex. UAG"
            onChange={(e) => updateField('ua', e.target.value)}
          />
        </div>

        <div className="quickwin-box">
          <label className="quickwin-label" htmlFor="qw-zone">
            ZONE OU PROCESS CONCERNÉ
          </label>
          <input
            id="qw-zone"
            type="text"
            className="quickwin-input"
            value={data.zoneOrProcess}
            placeholder="Zone ou process"
            onChange={(e) => updateField('zoneOrProcess', e.target.value)}
          />
        </div>
      </div>

      <div className="quickwin-body">
        <div className="quickwin-left">
          <div className="quickwin-box quickwin-field-group">
            <span className="quickwin-label">DESCRIPTION</span>

            <div>
              <label className="quickwin-label" htmlFor="qw-irritant">
                IRRITANT
              </label>
              <textarea
                id="qw-irritant"
                className="quickwin-textarea"
                value={data.irritant}
                placeholder="Décrire le problème terrain..."
                onChange={(e) => updateField('irritant', e.target.value)}
              />
            </div>

            <div>
              <label className="quickwin-label" htmlFor="qw-solution">
                SOLUTION
              </label>
              <textarea
                id="qw-solution"
                className="quickwin-textarea"
                value={data.solution}
                placeholder="Décrire la solution mise en place ou proposée..."
                onChange={(e) => updateField('solution', e.target.value)}
              />
            </div>
          </div>

          <div className="quickwin-box">
            <span className="quickwin-label">NATURE DU GAIN</span>
            <div className="quickwin-gains-grid">
              {GAIN_ITEMS.map(({ key, label, icon: Icon }) => {
                const checked = data.gains[key];
                return (
                  <button
                    key={key}
                    type="button"
                    className="quickwin-gain-item"
                    onClick={() => toggleGain(key)}
                  >
                    <span className="quickwin-gain-box">{checked ? 'X' : ''}</span>
                    <Icon size={16} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="quickwin-box">
          <div className="quickwin-photos-header">
            <span className="quickwin-label">PHOTO(S)</span>

            {!data.photosLocked ? (
              <div className="quickwin-photo-controls">
                <select
                  aria-label="Nombre de photos"
                  className="quickwin-input"
                  value={data.photoCount}
                  onChange={(e) =>
                    handlePhotoCountChange(Number(e.target.value) as 1 | 2 | 3 | 4)
                  }
                >
                  <option value={1}>1 photo</option>
                  <option value={2}>2 photos</option>
                  <option value={3}>3 photos</option>
                  <option value={4}>4 photos</option>
                </select>
                <button
                  type="button"
                  className="btn btn--primary btn--compact"
                  onClick={() => updateField('photosLocked', true)}
                >
                  Valider
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn--secondary btn--compact"
                onClick={() => updateField('photosLocked', false)}
              >
                Modifier format
              </button>
            )}
          </div>

          <div className="quickwin-photo-grid">
            {visiblePhotos.map((photo, index) => (
              <div key={photo.id} className="quickwin-photo-slot">
                {photo.url ? (
                  <div className="quickwin-photo-dropzone quickwin-photo-dropzone--filled">
                    <img
                      src={photo.url}
                      alt={photo.caption || `Photo ${index + 1}`}
                      className="quickwin-photo-img"
                    />
                    {!data.photosLocked && (
                      <div className="quickwin-photo-actions">
                        {!photo.menuOpen ? (
                          <button
                            type="button"
                            className="quickwin-icon-btn"
                            aria-label="Options photo"
                            onClick={() => setMenuOpen(index, true)}
                          >
                            <Search size={15} />
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="quickwin-icon-btn"
                              aria-label="Modifier la photo"
                              onClick={() => triggerFilePicker(index)}
                            >
                              <Search size={15} />
                            </button>
                            <button
                              type="button"
                              className="quickwin-icon-btn quickwin-icon-btn--danger"
                              aria-label="Supprimer la photo"
                              onClick={() => removePhoto(index)}
                            >
                              <Trash2 size={15} />
                            </button>
                            <button
                              type="button"
                              className="quickwin-icon-btn quickwin-icon-btn--danger"
                              aria-label="Annuler"
                              onClick={() => setMenuOpen(index, false)}
                            >
                              <X size={15} />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  !data.photosLocked && (
                    <button
                      type="button"
                      className="quickwin-photo-dropzone"
                      onClick={() => triggerFilePicker(index)}
                    >
                      <span className="quickwin-photo-empty">
                        <ImagePlus size={22} />
                        <span>Ajouter photo {index + 1}</span>
                      </span>
                    </button>
                  )
                )}

                <input
                  type="text"
                  className="quickwin-caption-input"
                  value={photo.caption}
                  placeholder={`Légende photo ${index + 1} (ex. Avant / Après)`}
                  onChange={(e) => updateCaption(index, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
