import { Download, Mail } from "lucide-react";
import type { QuickWinData } from "../types/quickWin";

interface QuickWinFooterProps {
	data: QuickWinData;
	onDownloadPdf: () => void;
	isExporting: boolean;
	isValid: boolean;
	onInvalidAttempt: () => void;
}

export function QuickWinFooter({
	data,
	onDownloadPdf,
	isExporting,
	isValid,
	onInvalidAttempt,
}: QuickWinFooterProps) {
	const handleSendMail = () => {
		if (!isValid) {
			onInvalidAttempt();
			return;
		}

		const subject = encodeURIComponent(
			`Quick Win - ${data.ua.trim()} - ${data.collaborator.trim()}`,
		);
		const body = encodeURIComponent(
			`Bonjour,\n\nVeuillez trouver ci-joint la fiche Quick Win (${data.zoneOrProcess.trim()}).\n\nRéalisé le : ${data.date.trim()}\nDescription : ${data.irritant.trim()}`,
		);
		window.location.href = `mailto:?subject=${subject}&body=${body}`;
	};

	const actionsLocked = isExporting || !isValid;

	return (
		<footer className="quickwin-footer" aria-label="Actions d'export">
			<span>Export de la fiche au format PDF ou partage par messagerie.</span>

			<div className="quickwin-footer-actions">
				<button
					type="button"
					className="btn btn--primary"
					onClick={onDownloadPdf}
					disabled={isExporting}
					aria-disabled={actionsLocked}
				>
					<Download size={16} />
					<span>
						{isExporting ? "Export en cours..." : "Télécharger en PDF"}
					</span>
				</button>

				<button
					type="button"
					className="btn btn--secondary"
					onClick={handleSendMail}
					disabled={isExporting}
					aria-disabled={actionsLocked}
				>
					<Mail size={16} />
					<span>Envoyer par mail</span>
				</button>
			</div>

			<p className="quickwin-footer-note">
				<strong>Qu&apos;est-ce qu&apos;un Quick Win ?</strong> Action simple,
				rapide et concrète pour supprimer un irritant terrain. Décris clairement
				le problème, la solution et l&apos;impact attendu avec des photos
				lisibles.
			</p>
		</footer>
	);
}
