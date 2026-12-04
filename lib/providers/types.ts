/**
 * Contracts for the AI capabilities the pipeline leans on. Each one is
 * implemented today by a Meta Model API call (lib/meta/*.ts), registered
 * under the name "meta" in lib/providers/meta.ts - but nothing in lib/
 * outside lib/meta/ talks to that API directly. A new implementation (a
 * different vendor, a local model, a stub for tests) just has to satisfy
 * the interface below and call registerProvider(); see README.md.
 */
import type { Transcript } from "@/types/transcript";
import type { FreeSpace, RenderPlan } from "@/types/diagramPlan";
import type { ReviewFinding } from "@/types/review";
import type { FindingForReplan } from "@/lib/meta/spark";
import type { ReviewFrame, WonderFinding, WonderVerdict, StickerVerdict } from "@/lib/meta/wonder";

export type { FindingForReplan, ReviewFrame, WonderFinding, WonderVerdict, StickerVerdict };

/** Turns a clip's audio into word-level timestamps. */
export interface TranscriptionProvider {
  readonly name: string;
  transcribeVideo(videoPath: string): Promise<Transcript>;
}

/** Cuts the speaker out of one webcam frame as a full-frame grayscale mask (white = person). */
export interface SegmentationProvider {
  readonly name: string;
  segmentPerson(pngBuffer: Buffer, frameWidth: number, frameHeight: number): Promise<Buffer | null>;
}

/** Turns a transcript + free-space description into a diagram plan, and revises one against review findings. */
export interface DiagramPlannerProvider {
  readonly name: string;
  generateDiagramPlan(transcript: Transcript, space: FreeSpace): Promise<unknown>;
  replanScenes(transcript: Transcript, space: FreeSpace, currentPlan: unknown, findings: FindingForReplan[]): Promise<unknown>;
}

/** Generates one sticker illustration from a text prompt. */
export interface IllustrationProvider {
  readonly name: string;
  generateImage(prompt: string, size?: string): Promise<Buffer>;
}

/** Vision judge: critiques rendered frames against the plan, re-checks fixes, and picks between sticker candidates. */
export interface ReviewProvider {
  readonly name: string;
  reviewWithWonder(transcript: Transcript, plan: RenderPlan, frames: ReviewFrame[]): Promise<WonderFinding[]>;
  verifyWithWonder(
    transcript: Transcript,
    plan: RenderPlan,
    findings: Pick<ReviewFinding, "id" | "kind" | "title" | "detail" | "time">[],
    frames: ReviewFrame[]
  ): Promise<WonderVerdict[]>;
  pickBestSticker(subject: string, style: string, candidatesJpegBase64: string[]): Promise<StickerVerdict>;
}

/** One entry per AI capability the pipeline uses; the key doubles as its env var prefix (see registry.ts). */
export interface ProviderKinds {
  transcription: TranscriptionProvider;
  segmentation: SegmentationProvider;
  diagramPlanner: DiagramPlannerProvider;
  illustration: IllustrationProvider;
  review: ReviewProvider;
}
