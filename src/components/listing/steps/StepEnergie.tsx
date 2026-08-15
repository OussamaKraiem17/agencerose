import { SectionCard } from "@/components/listing/SectionCard";
import { EnergyBadge } from "@/components/listing/EnergyBadge";
import { ENERGY_CLASSES, type EnergyClass } from "@/data/listing";

interface StepEnergieProps {
  energy: EnergyClass;
  ges: EnergyClass;
  onChange: (next: { energy?: EnergyClass; ges?: EnergyClass }) => void;
}

export function StepEnergie({ energy, ges, onChange }: StepEnergieProps) {
  return (
    <div>
      <SectionCard title="Classe energie (DPE)">
        <div className="flex flex-wrap gap-3">
          {ENERGY_CLASSES.map((value) => <EnergyBadge key={value} value={value} selected={energy === value} onClick={() => onChange({ energy: value })} />)}
        </div>
      </SectionCard>
      <SectionCard title="Emissions de GES">
        <div className="flex flex-wrap gap-3">
          {ENERGY_CLASSES.map((value) => <EnergyBadge key={value} value={value} selected={ges === value} onClick={() => onChange({ ges: value })} />)}
        </div>
      </SectionCard>
    </div>
  );
}
