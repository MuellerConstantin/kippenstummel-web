import { ChevronUp, ChevronDown, Equal, X } from "lucide-react";
import { MapPin } from "@/components/atoms/MapPin";
import {
  SCORING_DELETION_UPPER_LIMIT,
  SCORING_GOOD_LOWER_LIMIT,
  SCORING_NEUTRAL_LOWER_LIMIT,
} from "@/lib/shared/constants";

interface CvmScorePinProps {
  score: number;
}

function ScoreGlyph({ score }: { score: number }) {
  const className = "h-3 w-3 stroke-[3.5]";

  if (score <= SCORING_DELETION_UPPER_LIMIT) {
    return <X className={`${className} text-red-800`} />;
  }

  if (score < SCORING_NEUTRAL_LOWER_LIMIT) {
    return <ChevronDown className={`${className} text-red-500`} />;
  }

  if (score >= SCORING_GOOD_LOWER_LIMIT) {
    return <ChevronUp className={`${className} text-green-600`} />;
  }

  return <Equal className={`${className} text-slate-500`} />;
}

export function CvmScorePin({ score }: CvmScorePinProps) {
  return (
    <MapPin>
      <ScoreGlyph score={score} />
    </MapPin>
  );
}
