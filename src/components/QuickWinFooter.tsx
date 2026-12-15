import { Download, Mail } from "lucide-react";
import type { QuickWinData } from "../types/quickWin";

interface QuickWinFooterProps {
	data: QuickWinData;
	onDownloadPdf: () => void;
	isExporting: boolean;
}

export function QuickWinFooter({
	data,
	onDownloadPdf,
	isExporting,
}: QuickWinFooterProps) {
	const handleSendMail = () => {
		const subject = encodeURIComponent(
			`Quick Win - ${data.ua || "UA"} - ${data.collaborator || "Collaborateur"}`,
		);
		const body = encodeURIComponent(
			`Bonjour,\n\nVeuillez trouver ci-joint la fiche Quick Win (${data.zoneOrProcess || "Process"}).\n\nIrritant : ${data.irritant}\nSolution : ${data.solution}`,
		);
		window.location.href = `mailto:?subject=${subject}&body=${body}`;
	};

	return (
		<footer className="quickwin-footer" aria-label="Actions d'export">
			<span>Export de la fiche au format PDF ou partage par messagerie.</span>

			<div className="quickwin-footer-actions">
				<button
					type="button"
					className="btn btn--primary"
					onClick={onDownloadPdf}
					disabled={isExporting}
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
