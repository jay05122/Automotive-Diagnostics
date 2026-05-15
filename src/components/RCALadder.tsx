import { motion } from "motion/react";
import { Info } from "lucide-react";
import type { RCA } from "../types";
import { cn } from "../lib/utils";

interface RCALadderProps {
  rca: RCA;
}

export function RCALadder({ rca }: RCALadderProps) {
  return (
    <div className="mt-6 p-4 bg-zinc-900/50 rounded-xl border border-zinc-800">
      <div className="flex items-center gap-2 mb-4 text-orange-400">
        <Info size={16} />
        <h4 className="text-xs font-mono uppercase tracking-wider font-semibold">Root Cause Analysis</h4>
      </div>
      
      <div className="flex flex-col gap-3">
        {rca.chain?.map((step, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className="flex flex-col items-center">
              <div className={cn(
                "w-6 h-6 rounded-full border flex items-center justify-center text-[10px] font-mono",
                index === 0 ? "border-orange-500 text-orange-500 bg-orange-500/10" : "border-zinc-700 text-zinc-500"
              )}>
                {String(index + 1).padStart(2, '0')}
              </div>
              {index < rca.chain.length - 1 && (
                <div className="w-px h-6 bg-zinc-800 my-1" />
              )}
            </div>
            <div className="flex-1">
              <p className={cn(
                "text-sm font-medium",
                index === 0 ? "text-orange-200" : "text-zinc-300"
              )}>
                {step}
              </p>
              {index === 0 && (
                <span className="text-[10px] text-orange-500/80 font-mono uppercase tracking-tighter">Initial Fault</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-zinc-800">
        <p className="text-xs text-zinc-400 leading-relaxed italic">
          "{rca.explanation}"
        </p>
      </div>
    </div>
  );
}
