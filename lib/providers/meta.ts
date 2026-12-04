/**
 * The built-in provider: every AI capability backed by the Meta Model API
 * (lib/meta/*.ts), registered under the name "meta" - the default every
 * <KIND>_PROVIDER env var falls back to. Importing "@/lib/providers" runs
 * this file for its registerProvider() side effects.
 */
import { registerProvider } from "./registry";
import { transcribeVideo } from "@/lib/meta/transcribe";
import { segmentPerson } from "@/lib/meta/sam";
import { generateDiagramPlan, replanScenes } from "@/lib/meta/spark";
import { generateImage } from "@/lib/meta/image";
import { reviewWithWonder, verifyWithWonder, pickBestSticker } from "@/lib/meta/wonder";

registerProvider("transcription", { name: "meta", transcribeVideo });
registerProvider("segmentation", { name: "meta", segmentPerson });
registerProvider("diagramPlanner", { name: "meta", generateDiagramPlan, replanScenes });
registerProvider("illustration", { name: "meta", generateImage });
registerProvider("review", { name: "meta", reviewWithWonder, verifyWithWonder, pickBestSticker });
