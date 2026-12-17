import type { QuickWinData } from "../types/quickWin";

export const MAX_DESCRIPTION_CHARS = 500;

export interface QuickWinValidationResult {
	valid: boolean;
	overLimit: boolean;
	missingFields: string[];
}

export function validateQuickWin(data: QuickWinData): QuickWinValidationResult {
	const missingFields: string[] = [];

	if (!data.date.trim() || data.date.trim().length < 10) {
		missingFields.push("RÉALISÉ LE");
	}
	if (!data.collaborator.trim()) {
		missingFields.push("COLLABORATEUR RESPONSABLE");
	}
	if (!data.ua.trim()) {
		missingFields.push("UA DU COLLABORATEUR");
	}
	if (!data.zoneOrProcess.trim()) {
		missingFields.push("ZONE OU PROCESS CONCERNÉ");
	}
	if (!data.irritant.trim()) {
		missingFields.push("DESCRIPTION");
	}

	const hasSelectedGain = Object.values(data.gains).some(Boolean);
	if (!hasSelectedGain) {
		missingFields.push("NATURE DU GAIN");
	}

	const overLimit = data.irritant.length > MAX_DESCRIPTION_CHARS;

	return {
		valid: missingFields.length === 0 && !overLimit,
		overLimit,
		missingFields,
	};
}
