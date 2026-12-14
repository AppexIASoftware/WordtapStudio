import type { CSSProperties, ReactNode } from "react";
import { BatteryFull, Signal, Wifi } from "lucide-react";

interface PhoneFrameProps {
  /** Tamaño y forma del marco (ancho, alto, radio y grosor de borde). */
  className?: string;
  /** Tamaño explícito (ancho/alto) cuando el marco es redimensionable. */
  style?: CSSProperties;
  /** Muestra la píldora de cámara/notch centrada arriba. */
  showNotch?: boolean;
  /** Muestra barra de estado (hora + señal/wifi/batería) e indicador Home. */
  showStatusBar?: boolean;
  children: ReactNode;
}

/** Marco de teléfono compartido para simuladores y previews móviles. */
export function PhoneFrame({ className = "", style, showNotch = false, showStatusBar = false, children }: PhoneFrameProps) {
  return (
    <div
      style={style}
      className={`relative overflow-hidden flex flex-col bg-slate-950 border-slate-800 shadow-2xl [container-type:size] ${className}`}
    >
      {showNotch && (
        <div className="pointer-events-none absolute top-[2.4cqw] left-1/2 -translate-x-1/2 w-[26cqw] h-[5.6cqw] bg-slate-950 rounded-full z-30 ring-1 ring-white/10 flex items-center justify-end pr-[1.8cqw]">
          <span className="w-[2cqw] h-[2cqw] rounded-full bg-slate-800 ring-1 ring-slate-700/80" />
        </div>
      )}
      {showStatusBar && (
        <>
          <div className="pointer-events-none absolute top-0 inset-x-0 z-40 flex items-center justify-between px-[5.5cqw] pt-[2.8cqw] text-white">
            <span className="text-[3.1cqw] font-bold tracking-tight tabular-nums leading-none">9:41</span>
            <span className="flex items-center gap-[1.3cqw]">
              <Signal className="w-[3.3cqw] h-[3.3cqw]" strokeWidth={2.4} />
              <Wifi className="w-[3.3cqw] h-[3.3cqw]" strokeWidth={2.4} />
              <BatteryFull className="w-[4cqw] h-[4cqw]" strokeWidth={2.2} />
            </span>
          </div>
          <div className="pointer-events-none absolute bottom-[1.8cqw] left-1/2 -translate-x-1/2 w-[32cqw] h-[1cqw] rounded-full bg-black/25 z-40" />
        </>
      )}
      {children}
    </div>
  );
}
