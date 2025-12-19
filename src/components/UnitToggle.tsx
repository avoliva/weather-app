import type { TemperatureUnit } from "@/lib/weather";

type Props = {
  value: TemperatureUnit;
  onChange: (next: TemperatureUnit) => void;
  disabled?: boolean;
};

export function UnitToggle({ value, onChange, disabled = false }: Props) {
  const isCelsius = value === "c";
  const toggle = () => onChange(isCelsius ? "f" : "c");

  return (
    <div className="flex items-center justify-center gap-4">
      <span
        className={[
          "text-sm font-medium",
          value === "f" ? "text-slate-900" : "text-slate-400",
        ].join(" ")}
      >
        Fahrenheit
      </span>

      <button
        type="button"
        role="switch"
        aria-checked={isCelsius}
        aria-label="Toggle temperature unit"
        disabled={disabled}
        onClick={toggle}
        className={[
          "relative inline-flex h-7 w-14 items-center rounded-full border transition",
          "border-slate-200 bg-slate-200",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        ].join(" ")}
      >
        <span
          className={[
            "inline-block size-6 rounded-full bg-[#5b3ac8] shadow transition-transform",
            isCelsius ? "translate-x-7" : "translate-x-1",
          ].join(" ")}
        />
      </button>

      <span
        className={[
          "text-sm font-medium",
          value === "c" ? "text-slate-900" : "text-slate-400",
        ].join(" ")}
      >
        Celsius
      </span>
    </div>
  );
}


