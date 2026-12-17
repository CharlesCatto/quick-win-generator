import { useRef } from "react";
import { ImagePlus, Search, Trash2, X } from "lucide-react";
import ideaTeamImg from "../assets/quickwin-idea-team.png";
import bannerTopImg from "../assets/gain-banner-top.png";
import safetyImg from "../assets/gain-safety.png";
import qualityImg from "../assets/gain-quality.png";
import efficiencyImg from "../assets/gain-efficiency.png";
import teamImg from "../assets/gain-team.png";
import environmentImg from "../assets/gain-environment.png";
import processImg from "../assets/gain-process.png";
import type { GainKey, QuickWinData } from "../types/quickWin";
import { MAX_DESCRIPTION_CHARS } from "../utils/quickWinValidation";

interface QuickWinCardProps {
	data: QuickWinData;
	onChange: (next: QuickWinData) => void;
	showValidationErrors?: boolean;
}

const GAIN_ITEMS: { key: GainKey; label: string; image: string }[] = [
	{
		key: "safety",
		label: "Sécurité & Conditions de travail",
		image: safetyImg,
	},
	{
		key: "quality",
		label: "Qualité & Satisfaction client",
		image: qualityImg,
	},
	{
		key: "efficiency",
		label: "Efficacité & Gain de temps",
		image: efficiencyImg,
	},
	{
		key: "team",
		label: "Vie d'équipe & RH",
		image: teamImg,
	},
	{
		key: "environment",
		label: "Environnement & Déchets",
		image: environmentImg,
	},
	{
		key: "process",
		label: "Modes opératoires & Process",
		image: processImg,
	},
];

function formatDateInput(raw: string): string {
	const digits = raw.replace(/\D/g, "").slice(0, 8);
	if (digits.length <= 2) return digits;
	if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
	return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function renderLimitedText(text: string, limit: number) {
	if (text.length <= limit) {
		return text;
	}
	return (
		<>
			<span>{text.slice(0, limit)}</span>
			<span className="quickwin-text-overflow">{text.slice(limit)}</span>
		</>
	);
}

export function QuickWinCard({
	data,
	onChange,
	showValidationErrors = false,
}: QuickWinCardProps) {
	const fileInputRef = useRef<HTMLInputElement | null>(null);
	const activeSlotRef = useRef<number | null>(null);
	const mirrorRef = useRef<HTMLDivElement | null>(null);

	const descriptionLength = data.irritant.length;
	const isDescriptionOver = descriptionLength > MAX_DESCRIPTION_CHARS;
	const hasSelectedGain = Object.values(data.gains).some(Boolean);

	const updateField = <K extends keyof QuickWinData>(
		field: K,
		value: QuickWinData[K],
	) => {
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
					caption: "",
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
		event.target.value = "";
		if (!file || index === null) return;

		const reader = new FileReader();
		reader.onload = () => {
			const result = typeof reader.result === "string" ? reader.result : null;
			const nextPhotos = data.photos.map((item, idx) =>
				idx === index ? { ...item, url: result, menuOpen: false } : item,
			);
			onChange({ ...data, photos: nextPhotos });
		};
		reader.readAsDataURL(file);
	};

	const setMenuOpen = (index: number, open: boolean) => {
		const nextPhotos = data.photos.map((item, idx) =>
			idx === index ? { ...item, menuOpen: open } : item,
		);
		onChange({ ...data, photos: nextPhotos });
	};

	const removePhoto = (index: number) => {
		const nextPhotos = data.photos.map((item, idx) =>
			idx === index ? { ...item, url: null, menuOpen: false } : item,
		);
		onChange({ ...data, photos: nextPhotos });
	};

	const updateCaption = (index: number, caption: string) => {
		const nextPhotos = data.photos.map((item, idx) =>
			idx === index ? { ...item, caption } : item,
		);
		onChange({ ...data, photos: nextPhotos });
	};

	const visiblePhotos = data.photos.slice(0, data.photoCount);

	const isDateMissing =
		showValidationErrors && (!data.date.trim() || data.date.trim().length < 10);
	const isCollabMissing = showValidationErrors && !data.collaborator.trim();
	const isUaMissing = showValidationErrors && !data.ua.trim();
	const isZoneMissing = showValidationErrors && !data.zoneOrProcess.trim();
	const isDescMissing = showValidationErrors && !data.irritant.trim();
	const isGainMissing = showValidationErrors && !hasSelectedGain;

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
				<div className="quickwin-brand">
					<h1 className="quickwin-title">Quick Win</h1>
					<p className="quickwin-subtitle">Une idée, un impact !</p>
				</div>

				<div className="quickwin-hero-visual">
					<img
						src={ideaTeamImg}
						alt=""
						className="quickwin-decor-img quickwin-hero-img"
					/>
				</div>

				<div className="quickwin-top-right">
					<div
						className={`quickwin-box quickwin-date-box ${
							isDateMissing ? "quickwin-box--invalid" : ""
						}`}
					>
						<label className="quickwin-label" htmlFor="qw-date">
							RÉALISÉ LE *
						</label>
						<input
							id="qw-date"
							type="text"
							inputMode="numeric"
							maxLength={10}
							required
							className="quickwin-input"
							value={data.date}
							placeholder="JJ/MM/AAAA"
							onChange={(e) =>
								updateField("date", formatDateInput(e.target.value))
							}
						/>
					</div>

					<div className="quickwin-org-banner">
						<div className="quickwin-org-text">
							<span className="quickwin-org-light">OPÉRATIONS</span> LOGISTIQUES
							ENTREPÔT
						</div>
						<div className="quickwin-org-visual">
							<img
								src={bannerTopImg}
								alt=""
								className="quickwin-decor-img quickwin-org-img"
							/>
						</div>
					</div>
				</div>
			</header>

			<div className="quickwin-meta-row">
				<div
					className={`quickwin-box ${
						isCollabMissing ? "quickwin-box--invalid" : ""
					}`}
				>
					<label className="quickwin-label" htmlFor="qw-collab">
						COLLABORATEUR RESPONSABLE *
					</label>
					<input
						id="qw-collab"
						type="text"
						required
						className="quickwin-input"
						value={data.collaborator}
						placeholder="Prénom NOM"
						onChange={(e) => updateField("collaborator", e.target.value)}
					/>
				</div>

				<div
					className={`quickwin-box ${
						isUaMissing ? "quickwin-box--invalid" : ""
					}`}
				>
					<label className="quickwin-label" htmlFor="qw-ua">
						UA DU COLLABORATEUR *
					</label>
					<input
						id="qw-ua"
						type="text"
						required
						className="quickwin-input"
						value={data.ua}
						placeholder="Ex. UAG"
						onChange={(e) => updateField("ua", e.target.value)}
					/>
				</div>

				<div
					className={`quickwin-box ${
						isZoneMissing ? "quickwin-box--invalid" : ""
					}`}
				>
					<label className="quickwin-label" htmlFor="qw-zone">
						ZONE OU PROCESS CONCERNÉ *
					</label>
					<input
						id="qw-zone"
						type="text"
						required
						className="quickwin-input"
						value={data.zoneOrProcess}
						placeholder="Zone ou process"
						onChange={(e) => updateField("zoneOrProcess", e.target.value)}
					/>
				</div>
			</div>

			<div className="quickwin-body">
				<div className="quickwin-left">
					<div
						className={`quickwin-box quickwin-field-group ${
							isDescriptionOver || isDescMissing ? "quickwin-box--invalid" : ""
						}`}
					>
						<label className="quickwin-label" htmlFor="qw-description">
							DESCRIPTION *
						</label>

						<div className="quickwin-textarea-wrap quickwin-textarea--editor">
							<div
								ref={mirrorRef}
								aria-hidden="true"
								className="quickwin-textarea quickwin-textarea--single quickwin-textarea-mirror"
							>
								{renderLimitedText(data.irritant, MAX_DESCRIPTION_CHARS)}
							</div>
							<textarea
								id="qw-description"
								required
								spellCheck={false}
								className={`quickwin-textarea quickwin-textarea--single quickwin-textarea-input ${
									isDescriptionOver ? "quickwin-textarea--over" : ""
								}`}
								value={data.irritant}
								placeholder={".....\n......."}
								onChange={(e) => updateField("irritant", e.target.value)}
								onScroll={(e) => {
									if (mirrorRef.current) {
										mirrorRef.current.scrollTop = e.currentTarget.scrollTop;
									}
								}}
							/>
						</div>

						<div className="quickwin-textarea quickwin-textarea--single quickwin-textarea--pdf">
							{renderLimitedText(data.irritant, MAX_DESCRIPTION_CHARS)}
						</div>

						{descriptionLength > 0 && (
							<div
								className={`quickwin-char-counter ${
									isDescriptionOver ? "quickwin-char-counter--over" : ""
								}`}
							>
								{descriptionLength}/{MAX_DESCRIPTION_CHARS}
							</div>
						)}
					</div>

					<div
						className={`quickwin-box ${
							isGainMissing ? "quickwin-box--invalid" : ""
						}`}
					>
						<span className="quickwin-label">NATURE DU GAIN *</span>
						<div className="quickwin-gains-grid">
							{GAIN_ITEMS.map(({ key, label, image }) => {
								const checked = data.gains[key];
								return (
									<button
										key={key}
										type="button"
										className="quickwin-gain-item"
										onClick={() => toggleGain(key)}
									>
										<span className="quickwin-gain-box">
											{checked ? "X" : ""}
										</span>
										<span className="quickwin-gain-content">
											<img
												src={image}
												alt=""
												className="quickwin-decor-img quickwin-gain-img"
											/>
											<span className="quickwin-gain-label">{label}</span>
										</span>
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
										handlePhotoCountChange(
											Number(e.target.value) as 1 | 2 | 3 | 4,
										)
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
									onClick={() => updateField("photosLocked", true)}
								>
									Valider
								</button>
							</div>
						) : (
							<button
								type="button"
								className="btn btn--secondary btn--compact"
								onClick={() => updateField("photosLocked", false)}
							>
								Modifier format
							</button>
						)}
					</div>

					<div
						className={`quickwin-photo-grid quickwin-photo-grid--count-${data.photoCount}`}
					>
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
