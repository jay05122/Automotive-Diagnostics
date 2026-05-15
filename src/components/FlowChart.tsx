import { motion } from "motion/react";
import { ArrowDown, AlertCircle, Hexagon } from "lucide-react";
import { cn } from "../lib/utils";

interface FlowChartProps {
  steps: string[];
  title: string;
  severity?: string;
}

export function FlowChart({ steps, title, severity }: FlowChartProps) {
  return (
    <div className="p-6 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Hexagon className="text-orange-500 fill-orange-500/10" size={24} />
          <h3 className="text-lg font-bold tracking-tight text-zinc-100">{title}</h3>
        </div>
        {severity && (
          <span className={cn(
            "px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase",
            severity === 'Critical' ? "bg-red-500/20 text-red-500" :
            severity === 'High' ? "bg-orange-500/20 text-orange-500" :
            "bg-blue-500/20 text-blue-500"
          )}>
            {severity} Severity
          </span>
        )}
      </div>

      <div className="relative flex flex-col items-center gap-6 py-4">
        {steps?.map((step, idx) => (
          <div key={idx} className="flex flex-col items-center w-full max-w-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              className={cn(
                "w-full p-4 rounded-xl border flex items-center justify-between gap-4 group transition-all",
                idx === 0 ? "bg-orange-500/10 border-orange-500/50 shadow-[0_0_15px_rgba(234,88,12,0.1)]" : 
                idx === steps.length - 1 ? "bg-red-500/10 border-red-500/50 !shadow-[0_0_20px_rgba(239,68,68,0.15)]" : 
                "bg-zinc-800/50 border-zinc-700"
              )}
            >
              <div className="flex-1">
                <span className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
                  {idx === 0 ? "Root Failure" : idx === steps.length - 1 ? "Terminal Symptom" : `Propagating Fault ${idx}`}
                </span>
                <p className="text-sm font-bold text-zinc-100">{step}</p>
              </div>
              {idx === steps.length - 1 && <AlertCircle className="text-red-500 animate-pulse" size={18} />}
            </motion.div>
            
            {idx < steps.length - 1 && (
              <motion.div 
                initial={{ height: 0 }}
                whileInView={{ height: 24 }}
                transition={{ delay: idx * 0.1 + 0.1 }}
                viewport={{ once: true }}
                className="w-px bg-zinc-700 my-1 flex items-center justify-center relative"
              >
                  <ArrowDown className="absolute -bottom-2 text-zinc-700 fill-zinc-900" size={12} />
              </motion.div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
