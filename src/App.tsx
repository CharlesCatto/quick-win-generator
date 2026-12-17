import { useRef, useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { QuickWinCard } from "./components/QuickWinCard";
import { QuickWinFooter } from "./components/QuickWinFooter";
import type { QuickWinData } from "./types/quickWin";
import { validateQuickWin } from "./utils/quickWinValidation";

function getTodayFormatted(): string {
	const now = new Date();
	const dd = String(now.getDate()).padStart(2, "0");
	const mm = String(now.getMonth() + 1).padStart(2, "0");
	const yyyy = now.getFullYear();
	return `${dd}/${mm}/${yyyy}`;
}

const INITIAL_DATA: QuickWinData = {
	date: getTodayFormatted(),
	collaborator: "",
	ua: "",
	zoneOrProcess: "",
	irritant: "",
	solution: "",
	gains: {
		safety: false,
		quality: false,
		efficiency: false,
		team: false,
		environment: false,
		process: false,
	},
	photoCount: 2,
	photosLocked: false,
	photos: [
		{ id: "photo-1", url: null, caption: "", menuOpen: false },
		{ id: "photo-2", url: null, caption: "", menuOpen: false },
	],
};

export function App() {
	const [data, setData] = useState<QuickWinData>(INITIAL_DATA);
	const [isExporting, setIsExporting] = useState(false);
	const [showValidationErrors, setShowValidationErrors] = useState(false);
	const exportRef = useRef<HTMLDivElement | null>(null);

	const validation = validateQuickWin(data);

	const handleDownloadPdf = async () => {
		setShowValidationErrors(true);
		if (!validation.valid || !exportRef.current || isExporting) return;

		setIsExporting(true);
		const cardEl = exportRef.current.querySelector(
			".quickwin-card",
		) as HTMLElement | null;

		try {
			cardEl?.classList.add("quickwin-card--pdf-export");
			const canvas = await html2canvas(exportRef.current, {
				scale: 2,
				windowWidth: 1200,
			});
			const imgData = canvas.toDataURL("image/png");
			const pdf = new jsPDF({
				orientation: "landscape",
				unit: "mm",
				format: "a4",
			});
			const pageWidth = pdf.internal.pageSize.getWidth();
			const pageHeight = pdf.internal.pageSize.getHeight();
			const ratio = Math.min(
				pageWidth / canvas.width,
				pageHeight / canvas.height,
			);
			const width = canvas.width * ratio;
			const height = canvas.height * ratio;
			const x = (pageWidth - width) / 2;
			const y = (pageHeight - height) / 2;
			pdf.addImage(imgData, "PNG", x, y, width, height);
			pdf.save("quick-win.pdf");
		} finally {
			cardEl?.classList.remove("quickwin-card--pdf-export");
			setIsExporting(false);
		}
	};

	return (
		<main className="app-shell">
			<div
				ref={exportRef}
				style={{ width: "100%", display: "flex", justifyContent: "center" }}
			>
				<QuickWinCard
					data={data}
					onChange={setData}
					showValidationErrors={showValidationErrors}
				/>
			</div>

			{showValidationErrors && !validation.valid && (
				<div className="quickwin-validation-alert" role="alert">
					{validation.overLimit && (
						<div>La description dépasse la limite de 500 caractères.</div>
					)}
					{validation.missingFields.length > 0 && (
						<div>
							Champs obligatoires à compléter :{" "}
							{validation.missingFields.join(", ")}.
						</div>
					)}
				</div>
			)}

			<QuickWinFooter
				data={data}
				onDownloadPdf={handleDownloadPdf}
				isExporting={isExporting}
				isValid={validation.valid}
				onInvalidAttempt={() => setShowValidationErrors(true)}
			/>
		</main>
	);
}

export default App;
