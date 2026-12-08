"use client";

import { useState } from "react";
import { ORDERED_TUTOR_TIERS } from "../data/defaults";
import { TutorPolicyConfig, TutorTierKey, TutorTierPolicy } from "../types";
import { TutorTierCard } from "./tier-card";

interface TierGridProps {
  policy: TutorPolicyConfig;
  onChangeTier: (tierKey: TutorTierKey, next: TutorTierPolicy) => void;
}

/** Grilla de 5 niveles de acceso configurables para Tutor IA. */
export function TutorTierGrid({ policy, onChangeTier }: TierGridProps) {
  const [manualOverrides, setManualOverrides] = useState<Partial<Record<TutorTierKey, boolean>>>({});

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
      {ORDERED_TUTOR_TIERS.map((tierKey) => (
        <TutorTierCard
          key={tierKey}
          tierKey={tierKey}
          policy={policy}
          isManual={Boolean(manualOverrides[tierKey])}
          onToggleManual={() =>
            setManualOverrides((prev) => ({ ...prev, [tierKey]: !prev[tierKey] }))
          }
          onChange={(next) => onChangeTier(tierKey, next)}
        />
      ))}
    </div>
  );
}
