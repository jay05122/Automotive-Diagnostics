import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wrench, 
  Car, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight, 
  History,
  Activity,
  Zap,
  Fuel,
  ArrowRight,
  Send,
  User,
  Bot,
  RefreshCcw,
  MessageSquare,
  ChevronLeft,
  Cpu,
  CircleDot,
  Dna,
  Disc,
  Settings,
  Thermometer,
  ShieldCheck,
  Wind,
  BatteryCharging,
  Cloud,
  Eye,
  Activity as ActivityIcon
} from 'lucide-react';
import { cn } from './lib/utils';
import type { DiagnosticResult, CommonIssue, Message, ChatResponse } from './types';
import { RCALadder } from './components/RCALadder';

import { FlowChart } from './components/FlowChart';

const ATLAS_DATA: Record<string, any> = {
  "Engine & Powertrain": {
    icon: <Wrench size={24} />,
    description: "Thermal management, mechanical timing, and internal combustion failures.",
    components: {
      "Engine Overheating": {
        severity: "Critical",
        commonCauses: "Coolant leak, thermostat failure, blocked radiator",
        steps: ["Leak in Cooling Circuit", "Coolant Pressure Loss", "Localized Hotspots", "Aluminum Warping", "Head Gasket Breach", "Total Engine Seizure"],
      },
      "Ignition Coil": {
        severity: "High",
        commonCauses: "Age, heat stress, moisture, faulty spark plugs",
        steps: ["Internal Insulation Breakdown", "Voltage Leakage/Arcing", "Weak Spark Event", "Cylinder Misfire", "Unburnt Fuel in Exhaust", "Catalytic Converter Overheat"],
      },
      "Crank Shaft": {
        severity: "Critical",
        commonCauses: "Oil starvation, contaminated oil, bearing wear",
        steps: ["Lubrication Film Failure", "Boundary Friction Increase", "Thermal Expansion of Bearing", "Spinning Bearing", "Connecting Rod Failure", "Piston Ejection"],
      },
      "Engine Head": {
        severity: "Critical",
        commonCauses: "Overheating, freeze event, manufacturing defect",
        steps: ["Thermal Stress Cycling", "Micro-crack Formation", "Coolant-to-Oil Internal Leak", "Hydro-locking (Incompressible fluid)", "Bent Conn-rods", "Total Block Rupture"],
      },
      "Oil Pressure Loss": {
        severity: "Critical",
        commonCauses: "Oil pump failure, severe leak, worn bearings",
        steps: ["Oil Pump Cavitation", "Inadequate Lubrication Film", "Metal-to-Metal Contact", "Bearing Surface Scuffing", "Connecting Rod Failure", "Block Penetration"],
      },
      "Timing Belt failure": {
        severity: "Critical",
        commonCauses: "Wear, skipped teeth, tensioner failure",
        steps: ["Belt Material Fatigue", "Tensioner Bearing Collapse", "Belt Tooth Shear", "Piston-to-Valve Collision", "Bent Valves", "Total Block Failure"],
      },
      "Turbocharger failure": {
        severity: "High",
        commonCauses: "Oil starvation, bearing wear, compressor surge",
        steps: ["Oil Line Blockage", "Bearing Overheating", "Turbine Shaft Play", "Compressor Blade Contact", "Metal Shards in Intake", "Intercooler Contamination"],
      },
      "EGR Valve Clogging": {
        severity: "Medium",
        commonCauses: "Carbon deposit buildup from exhaust recirculation",
        steps: ["Incomplete Combustion", "Soot Accumulation in Valve", "Actuator Mechanical Resistance", "Stuck Valve Position", "Incorrect Air-Fuel Ratio", "Rough Idle & Stalling"],
      },
      "PCV Valve Failure": {
        severity: "Low",
        commonCauses: "Blocked valve, oil consumption, rough idle",
        steps: ["Oil Vapor Saturation", "Spring Mechanism Failure", "Crankcase Pressure Increase", "Seal Straining", "Oil Consumption Increase", "Idle Instability"],
      }
    }
  },
  "Fuel & Injection": {
    icon: <Fuel size={24} />,
    description: "Delivery and atomization of combustible fluids.",
    components: {
      "Fuel Pump failure": {
        severity: "Critical",
        commonCauses: "Wear, running on low fuel, contamination",
        steps: ["Electric Motor Heat Build-up", "Brush Wear", "Internal Impeller Wear", "Pressure Drop in Rail", "Lean Combustion", "Total Stall"],
      },
      "HPFP Failure (GDI)": {
        severity: "Critical",
        commonCauses: "Wear, contaminated fuel, design flaw",
        steps: ["Mechanical Cam Wear", "Internal Seal Leak", "Uncontrolled Rail Pressure", "Fuel System Pressure Spikes", "Direct Injector Damage", "Engine Fire Hazard"],
      },
      "EVAP System Leak": {
        severity: "Medium",
        commonCauses: "Cracked canister, loose fuel cap, solenoid failure",
        steps: ["Plastic Canister Fatigue", "Gas Vapor Escape", "Purge Valve Logic Error", "Incorrect Manifold Pressure", "Fuel Trim Imbalance", "Check Engine Light"],
      },
      "Fuel Injector Clogging": {
        severity: "High",
        commonCauses: "Dirty fuel, carbon deposits, extended service",
        steps: ["Fuel Additive Decay", "Tip Orifice Obstruction", "Irregular Spray Pattern", "Improper Atomization", "Cylinder Wall Washing", "Piston Ring Wear"],
      },
      "Fuel Filter Blockage": {
        severity: "Medium",
        commonCauses: "Particulate buildup from contaminated fuel",
        steps: ["External Debris Ingress", "Filter Media Saturation", "Increased Pump Resistance", "Low Pressure Supply", "Engine Hesitation", "Sudden Stall under Load"],
      }
    }
  },
  "Transmission": {
    icon: <Settings size={24} />,
    description: "Torque conversion and power distribution systems.",
    components: {
      "Gearbox Slipping": {
        severity: "Critical",
        commonCauses: "Low ATF, worn clutch packs, solenoid failure",
        steps: ["Fluid Pressure Loss", "Clutch Plate Friction Heat", "Material Degradation", "Steel Plate Warping", "Loss of Torque Transfer", "Total Transmission Failure"],
      },
      "CVT Belt Failure": {
        severity: "Critical",
        commonCauses: "Wear, overloading, fluid degradation",
        steps: ["High Torque Load", "Metal Belt/Chain Stretch", "Pulley Surface Scoring", "Belt Slip & Debris", "Hydraulic Pressure Spike", "Total Loss of Drive"],
      },
      "DCT Jerking": {
        severity: "High",
        commonCauses: "Software issue, clutch wear, actuator fault",
        steps: ["Initial Software Lag", "Actuator Over-compensation", "Harsh Clutch Engagement", "Synchronizer Stress", "Gear Tooth Wear", "Mechatronic Unit Overheat"],
      },
      "Clutch Wear (Manual)": {
        severity: "High",
        commonCauses: "Riding clutch, aggressive driving, age",
        steps: ["Friction Disc Thinning", "Heat Glazing on Surface", "Pressure Plate Softening", "Torque Slippage", "Friction Smell", "Total Drive Disconnection"],
      }
    }
  },
  "Electronics": {
    icon: <Zap size={24} />,
    description: "The computational brain and electrical infrastructure.",
    components: {
      "ECU/PCM Fault": {
        severity: "Critical",
        commonCauses: "Water ingress, voltage spike, software corruption",
        steps: ["Moisture Entry in Connector", "Corrosion on PCB Leads", "Short Circuit to Ground", "Signal Integrity Loss", "Microprocessor Reboot Loop", "Total Vehicle Deadlock"],
      },
      "CAN Bus Fault": {
        severity: "High",
        commonCauses: "Wiring short, module failure, corrosion",
        steps: ["Wiring Insulation Chafing", "Data Packet Collision", "Communication Timeouts", "System-wide Ghost Codes", "Limp Mode Activation", "Peripheral System Shutdown"],
      },
      "Alternator Failure": {
        severity: "High",
        commonCauses: "Bearing wear, diode failure, brush wear",
        steps: ["Diode Thermal Fatigue", "AC Leaking into DC system", "Battery Voltage Depletion", "Electrical System Noise", "Power Steering Shutdown", "Engine Cut-out"],
      }
    }
  },
  "Braking System": {
    icon: <Disc size={24} />,
    description: "Hydraulic and electronic deceleration mechanics.",
    components: {
      "Master Cylinder Failure": {
        severity: "Critical",
        commonCauses: "Internal seal wear, fluid leak",
        steps: ["Secondary Seal Bypass", "Internal Pressure Loss", "Pedal Sinks to Floor", "One Circuit Operation", "Total Hydraulic Failure", "Collison Risk"],
      },
      "ABS Module Failure": {
        severity: "High",
        commonCauses: "Wheel speed sensor fault, control unit failure",
        steps: ["Sensor Connector Corrosion", "Corrupt Speed Logic", "Unintended ABS Activation", "Electronic Logic Shutdown", "Loss of Anti-lock Control", "Increased Braking Distance"],
      },
      "Brake Line Decay": {
        severity: "High",
        commonCauses: "Cracking, internal collapse, blocking flow",
        steps: ["Rubber Oxidation", "Vibration Stress", "Internal Wall Swelling", "Fluid Flow Obstruction", "Uneven Braking", "Line Burst Under Pressure"],
      }
    }
  },
  "Suspension": {
    icon: <Dna size={24} />,
    description: "Geometry management and road-force dampening.",
    components: {
      "Ball Joint Failure": {
        severity: "Critical",
        commonCauses: "Grease loss, wear, impact damage",
        steps: ["Dust Boot Breach", "Contamination Ingress", "Spherical Bearing Wear", "Excessive Axial Play", "Socket Separation", "Wheel Collapse During Drive"],
      },
      "Tie Rod End Failure": {
        severity: "Critical",
        commonCauses: "Wear, corrosion, impact",
        steps: ["Grease Degradation", "Joint Loosening", "Alignment Angle Shift", "Vague Steering Input", "Wobble under Braking", "Steering Linkage Separation"],
      },
      "Shock Absorber Leak": {
        severity: "High",
        commonCauses: "Oil leak, worn seals, impact damage",
        steps: ["Shaft Scoring", "Seal Failure", "Hydraulic Oil Loss", "Loss of Rebound Damping", "Secondary Spring Stress", "Control Loss on Bumps"],
      }
    }
  },
  "Cooling & HVAC": {
    icon: <Thermometer size={24} />,
    description: "Thermal regulation for passengers and engine.",
    components: {
      "Water Pump Failure": {
        severity: "Critical",
        commonCauses: "Bearing wear, impeller erosion, seal failure",
        steps: ["Seal Fluid Weep", "Bearing Lubricant Wash", "Bearing Cage Collapse", "Impeller Oscillation", "Impeller Shedding", "Sudden Thermal Runaway"],
      },
      "Radiator Blockage": {
        severity: "High",
        commonCauses: "Corrosion, scale buildup, age",
        steps: ["Coolant Electrolysis", "Scale Precipitate Formation", "Internal Core Clogging", "Reduced Flow Volume", "Delta Temperature Increase", "Head Gasket Failure"],
      },
      "AC Compressor Seizure": {
        severity: "Medium",
        commonCauses: "Low refrigerant, clutch failure, bearing seizure",
        steps: ["Refrigerant Oil Dilution", "Internal Friction Heat", "Piston Scoring", "Metal Debris in Lines", "Clutch Overheating", "Serpentine Belt Snap"],
      }
    }
  },
  "ADAS & Safety": {
    icon: <ShieldCheck size={24} />,
    description: "Advanced driver assistance and active safety protocols.",
    components: {
      "Airbag Module Fault": {
        severity: "Critical",
        commonCauses: "Crash sensor failure, wiring fault, recall issue",
        steps: ["Impact Sensor Logic Error", "Communication Link Failure", "SRS Lamp Activation", "Deployment System Lockout", "Loss of Occupant Protection", "Legal & Safety Risk"],
      },
      "Radar Misalignment": {
        severity: "High",
        commonCauses: "Collision, mounting vibration, temperature",
        steps: ["Minor Physical Impact", "Logic Field-of-View Shift", "Incorrect Object Mapping", "Phantom Braking Response", "System Deactivation", "Loss of Collision Mitigation"],
      },
      "TPMS Failure": {
        severity: "Medium",
        commonCauses: "Battery dead in sensor, corrosion",
        steps: ["Internal Battery Depletion", "Signal Strength Pulse Drop", "Intermittent Receiver Data", "Safety Warning Light", "Lack of Real-time Pressure Monitoring", "Increased Tire Failure Risk"],
      }
    }
  },
  "Exhaust": {
    icon: <Wind size={24} />,
    description: "Exhaust gas treatment and noise reduction.",
    components: {
      "Catalytic Failure": {
        severity: "High",
        commonCauses: "Overheating, oil burning, physical damage",
        steps: ["Unburnt Fuel Exposure", "Substrate Overheating", "Ceramic Core Melting", "Exhaust Flow Restriction", "Turbocharger Strain", "Engine Power Loss"],
      },
      "DPF Clog (Diesel)": {
        severity: "High",
        commonCauses: "Short trips, low speed, regeneration failure",
        steps: ["Excessive Soot Accumulation", "Failed Active Regeneration", "Differential Pressure Increase", "EGR Logic Corruption", "Limp Mode", "Compulsory Component Replacement"],
      },
      "Exhaust Manifold Crack": {
        severity: "Medium",
        commonCauses: "Thermal fatigue, sudden quenching",
        steps: ["Thermal Expansion Cycles", "Micro-crack Formation", "Exhaust Leak Under Load", "Turbocharger Lag", "Incorrect O2 Sensor Readings", "Increased Fuel Consumption"],
      }
    }
  },
  "EV / Hybrid": {
    icon: <BatteryCharging size={24} />,
    description: "High-voltage storage and electric propulsion.",
    components: {
      "HV Battery Degradation": {
        severity: "Critical",
        commonCauses: "Age, thermal stress, deep discharge cycles",
        steps: ["Dendrite Formation", "Internal Resistance Increase", "Inaccurate SoC Estimation", "Reduced Range Performance", "Cell Imbalance", "Battery Module Shutdown"],
      },
      "BMS Logic Fault": {
        severity: "Critical",
        commonCauses: "Software bug, sensor failure, cell imbalance",
        steps: ["Cell Temperature Read Error", "Protective Relay Trip", "Charger Communication Loss", "System Fault Code", "Complete Drivetrain Lockout", "Service Center Required"],
      },
      "Electric Motor Winding": {
        severity: "Critical",
        commonCauses: "Overheating, insulation breakdown",
        steps: ["Overcurrent Exposure", "Enamel Insulation Decay", "Internal Winding Short", "Magnetic Field Collapse", "Harsh Torque Ripple", "Motor Lock-up"],
      }
    }
  },
  "Wheels & Tires": {
    icon: <CircleDot size={24} />,
    description: "Physical interface with the road and rotational balance.",
    components: {
      "Wheel Bearing failure": {
        severity: "High",
        commonCauses: "Normal wear, impact damage, water ingress",
        steps: ["Seal degradation", "Grease contamination", "Race pitting", "Heat build-up", "Audible drone", "Wheel hub seizure"],
      },
      "Tire Pressure loss": {
        severity: "Critical",
        commonCauses: "Puncture, valve leak, rim damage",
        steps: ["Pressure drop", "Sidewall flex", "Heat generation", "Structural separation", "Loss of lateral grip", "Blowout"],
      }
    }
  }
};

export default function App() {
  const [carModel, setCarModel] = useState('');
  const [fuelType, setFuelType] = useState<'Petrol' | 'Diesel' | 'EV' | ''>('');
  const [activeTab, setActiveTab] = useState<'chat' | 'library'>('chat');
  const [atlasPath, setAtlasPath] = useState<string[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [commonIssues, setCommonIssues] = useState<CommonIssue[]>([
    {
      title: "OIL HEALTH",
      symptoms: "Prevents internal friction and sludge buildup.",
      fix: "Change full synthetic oil every 7,500 miles. Visual check every month."
    },
    {
      title: "COOLING INTEGRITY",
      symptoms: "Prevents head gasket failure and engine warping.",
      fix: "Flush coolant every 3 years. Check for micro-leaks in radiator hoses."
    },
    {
      title: "BRAKE PERFORMANCE",
      symptoms: "Ensures maximum stopping power and safety.",
      fix: "Inspect pads every 10k miles. Flush brake fluid every 2 years or 30k miles."
    }
  ]);
  const [loadingKnowledge, setLoadingKnowledge] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDiagnosticStarted, setIsDiagnosticStarted] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchCommonIssues();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchCommonIssues = async () => {
    setLoadingKnowledge(true);
    try {
      const res = await fetch('/api/common-issues');
      if (!res.ok) throw new Error('API unreachable');
      const data = await res.json();
      if (data.issues && data.issues.length > 0) {
        setCommonIssues(data.issues);
      }
    } catch (err) {
      console.error("Knowledge base fetch failed, using fallback tips:", err);
    } finally {
      setLoadingKnowledge(false);
    }
  };

  const startDiagnostic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!carModel) return;
    setIsDiagnosticStarted(true);
    setMessages([{
      role: 'assistant',
      content: `I'm ready to analyze your ${carModel}. Please describe the symptoms you're experiencing in detail.`
    }]);
  };

  const handleSendMessage = async (e?: React.FormEvent, presetMessage?: string) => {
    if (e) e.preventDefault();
    const currentInput = presetMessage || input;
    if (!currentInput || loading) return;

    const userMessage: Message = { role: 'user', content: currentInput };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/chat/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ carModel, fuelType, messages: newMessages }),
      });
      
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 429 || data.error === "QUOTA_EXHAUSTED") {
            setMessages(prev => [...prev, {
              role: 'assistant',
              content: data.message || 'The neural diagnostic buffer is saturated. My cognitive processors need a brief cooldown period (approx. 60s) before further analysis can continue.',
            }]);
            return;
        }
        throw new Error('Communication failure');
      }
      
      let aiContent = "";
      if (data.type === 'clarification') {
        aiContent = data.clarification?.question || "I need more information.";
      } else if (data.type === 'diagnosis') {
        aiContent = "I've completed my analysis based on our session. Review the findings below.";
      }

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: aiContent,
        data: data
      }]);
    } catch (err: any) {
      setError(err.message || 'Neural link unstable. Calibration required.');
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([]);
    setIsDiagnosticStarted(false);
    setCarModel('');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 font-sans selection:bg-orange-500/30">
      {/* HUD Header */}
      <header className="border-b border-zinc-800 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-orange-600 rounded flex items-center justify-center shadow-[0_0_15px_rgba(234,88,12,0.4)] cursor-pointer" onClick={resetChat}>
              <Wrench size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">AUTOMETRIC</h1>
              <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.2em]">Your Own Personal AI Mechanic</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-mono text-emerald-500 uppercase tracking-wider">Session Active</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-[1fr_360px] gap-12 items-start min-h-[600px]">
          
          {/* Diagnostic Interface */}
          <section className="flex flex-col h-[700px] bg-zinc-900/20 border border-zinc-800 rounded-2xl overflow-hidden backdrop-blur-sm relative scanline">
            <div className="flex border-b border-zinc-800 relative z-20">
               <button 
                 onClick={() => setActiveTab('chat')}
                 className={cn(
                   "flex-1 py-4 text-xs font-mono uppercase tracking-widest transition-all",
                   activeTab === 'chat' ? "text-orange-500 bg-orange-500/5 shadow-[inset_0_-2px_0_theme(colors.orange.500)]" : "text-zinc-500 hover:text-zinc-300"
                 )}
               >
                 Neural Diagnostic
               </button>
               <button 
                 onClick={() => setActiveTab('library')}
                 className={cn(
                   "flex-1 py-4 text-xs font-mono uppercase tracking-widest transition-all",
                   activeTab === 'library' ? "text-orange-500 bg-orange-500/5 shadow-[inset_0_-2px_0_theme(colors.orange.500)]" : "text-zinc-500 hover:text-zinc-300"
                 )}
               >
                 Causality Library
               </button>
            </div>

            {activeTab === 'chat' ? (
              <div className="flex flex-col flex-1 min-h-0">
                {!isDiagnosticStarted ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-8">
                <div className="space-y-4 max-w-lg">
                  <h2 className="text-4xl font-bold tracking-tighter uppercase italic">Autometric <span className="text-orange-500">Diagnostic</span></h2>
                  <p className="text-zinc-400 font-mono text-[10px] uppercase tracking-widest">Connect your vehicle telemetry to begin neural analysis</p>
                </div>
                <form onSubmit={startDiagnostic} className="w-full max-w-md space-y-6 relative z-20">
                  <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-orange-800 rounded-xl blur opacity-25 group-hover:opacity-40 transition-opacity"></div>
                    <div className="relative">
                      <Car className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
                      <input 
                        type="text" 
                        autoFocus
                        placeholder="Year / Make / Model"
                        className="w-full h-16 bg-zinc-950 border border-zinc-700/50 rounded-xl pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all font-bold text-white placeholder:text-zinc-700"
                        value={carModel}
                        onChange={(e) => setCarModel(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest pl-2">Propulsion Matrix</p>
                    <div className="grid grid-cols-3 gap-2">
                      {['Petrol', 'Diesel', 'EV'].map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setFuelType(type as any)}
                          className={cn(
                            "py-4 rounded-xl border text-[10px] font-bold uppercase transition-all relative overflow-hidden group",
                            fuelType === type 
                              ? "bg-orange-600 border-orange-500 text-white shadow-lg shadow-orange-900/40" 
                              : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-700"
                          )}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button 
                    disabled={!carModel || !fuelType}
                    className="w-full h-16 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-bold flex items-center justify-center gap-3 transition-all text-white shadow-xl shadow-orange-900/30 group"
                  >
                    DEPLOY NEURAL MECHANIC <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </form>
                <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                   <div className="p-4 bg-zinc-900/40 border border-zinc-800/50 rounded-xl flex items-center gap-3">
                      <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500">
                        <Activity size={14} />
                      </div>
                      <div>
                        <p className="text-[10px] font-mono text-zinc-600 uppercase">Engine Health</p>
                        <p className="text-xs font-bold text-emerald-500">OPTIMAL 98%</p>
                      </div>
                   </div>
                   <div className="p-4 bg-zinc-900/40 border border-zinc-800/50 rounded-xl flex items-center gap-3">
                      <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500">
                        <ShieldCheck size={14} />
                      </div>
                      <div>
                        <p className="text-[10px] font-mono text-zinc-600 uppercase">DTC Protocol</p>
                        <p className="text-xs font-bold text-blue-400">ENCRYPTED</p>
                      </div>
                   </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col min-h-0">
                {/* Chat History */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                   {messages && messages.length > 0 && messages.map((msg, i) => (
                     <div key={i} className={cn(
                       "flex w-full gap-4",
                       msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                     )}>
                        <div className={cn(
                          "w-8 h-8 rounded shrink-0 flex items-center justify-center",
                          msg.role === 'user' ? "bg-zinc-800" : "bg-orange-600"
                        )}>
                           {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                        </div>
                        <div className={cn(
                          "max-w-[85%] space-y-4",
                          msg.role === 'user' ? "items-end" : "items-start"
                        )}>
                           <div className={cn(
                             "p-4 rounded-2xl text-sm leading-relaxed",
                             msg.role === 'user' ? "bg-zinc-100 text-zinc-950 font-medium" : "bg-zinc-800/50 border border-zinc-700/50 text-zinc-200"
                           )}>
                              {msg.content}
                           </div>

                            {/* AI Data Content (Clarification or Diagnosis) */}
                            {msg.data && (
                              <motion.div 
                               initial={{ opacity: 0, y: 10 }}
                               animate={{ opacity: 1, y: 0 }}
                               className="mt-4 space-y-4 w-full"
                              >
                                {msg.data.type === 'clarification' && msg.data.clarification?.options && (
                                  <div className="flex flex-wrap gap-2">
                                     {msg.data.clarification.options.map((opt, oIdx) => (
                                       <button 
                                         key={oIdx}
                                         onClick={() => handleSendMessage(undefined, opt)}
                                         className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white rounded-full text-xs font-medium transition-all"
                                       >
                                         {opt}
                                       </button>
                                     ))}
                                  </div>
                                )}

                                {msg.data.type === 'diagnosis' && (
                                  <div className="grid gap-6 mt-6">
                                     {msg.data.diagnosis?.possibleIssues && msg.data.diagnosis.possibleIssues.length > 0 ? (
                                       msg.data.diagnosis.possibleIssues.map((issue, idx) => (
                                         <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
                                           <div className="p-6">
                                             <div className="flex items-center justify-between mb-4">
                                               <span className={cn(
                                                 "px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase",
                                                 issue.probability === 'High' ? "bg-orange-500/20 text-orange-500" : 
                                                 issue.probability === 'Medium' ? "bg-yellow-500/20 text-yellow-500" :
                                                 "bg-blue-500/20 text-blue-500"
                                               )}>
                                                 {issue.probability} Confidence
                                               </span>
                                               <Activity size={14} className="text-zinc-600" />
                                             </div>
                                             <h4 className="text-xl font-bold mb-3 text-white">{issue.issue}</h4>
                                             <p className="text-zinc-400 text-sm mb-6 leading-relaxed">{issue.explanation}</p>
                                             
                                             {issue.steps && issue.steps.length > 0 && (
                                               <div className="grid sm:grid-cols-2 gap-3 mb-6">
                                                   {issue.steps.map((step, sIdx) => (
                                                       <div key={sIdx} className="p-3 bg-zinc-950 rounded-lg border border-zinc-800 text-[11px] text-zinc-300 flex items-start gap-2">
                                                           <CheckCircle2 size={12} className="mt-0.5 text-emerald-500 shrink-0" />
                                                           {step}
                                                       </div>
                                                   ))}
                                               </div>
                                             )}
                                             
                                             {issue.rca && <RCALadder rca={issue.rca} />}
                                           </div>
                                         </div>
                                       ))
                                     ) : (
                                       <div className="p-8 border border-zinc-800 border-dashed rounded-2xl text-center">
                                          <p className="text-sm text-zinc-500 italic">No specific issues could be determined. Please provide more symptoms.</p>
                                       </div>
                                     )}
                                  </div>
                                )}
                              </motion.div>
                            )}
                        </div>
                     </div>
                   ))}
                   <div ref={chatEndRef} />
                </div>

                {/* Input Controls */}
                <div className="p-6 border-t border-zinc-800 bg-zinc-950/20">
                   {error && (
                     <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs flex items-center gap-2">
                        <AlertTriangle size={14} /> {error}
                     </div>
                   )}
                   <form onSubmit={handleSendMessage} className="flex gap-4">
                      <input 
                        type="text"
                        autoFocus
                        placeholder="Type your response or symptom details..."
                        className="flex-1 bg-zinc-950 border border-zinc-700/50 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm text-white"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={loading}
                      />
                      <button 
                        disabled={loading || !input}
                        className="w-12 h-12 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 rounded-xl flex items-center justify-center transition-all shrink-0 shadow-lg shadow-orange-900/10 text-white"
                      >
                         {loading ? <RefreshCcw size={20} className="animate-spin" /> : <Send size={20} />}
                      </button>
                   </form>
                </div>
              </div>
            )}
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-zinc-950/40 custom-scrollbar flex flex-col min-h-0">
                <div className="space-y-4 mb-4 text-center max-w-xl mx-auto shrink-0">
                    <div className="flex flex-col items-center gap-1 mb-2">
                        <span className="text-[10px] font-mono font-bold text-orange-500 uppercase tracking-widest">Version 1.0 | May 2026</span>
                        <h2 className="text-2xl font-bold tracking-tight flex items-center justify-center gap-3">
                          {atlasPath.length > 0 && (
                            <button 
                              onClick={() => setAtlasPath(prev => prev.slice(0, -1))}
                              className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-orange-500 transition-all shrink-0"
                            >
                              <ChevronLeft size={20} />
                            </button>
                          )}
                          Causality <span className="text-orange-500">Atlas</span>
                        </h2>
                    </div>
                    <p className="text-sm text-zinc-500 leading-relaxed font-mono uppercase text-[10px] tracking-widest">
                      {atlasPath.length === 0 ? "Modern Vehicle Casualty Library" : atlasPath.join(' / ')}
                    </p>
                </div>

                <div className="flex-1 min-h-0">
                  <AnimatePresence mode="wait">
                    {atlasPath.length === 0 && (
                      <motion.div 
                        key="categories"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="grid sm:grid-cols-2 gap-4"
                      >
                        {Object.entries(ATLAS_DATA).map(([key, data]) => (
                          <button 
                            key={key}
                            onClick={() => setAtlasPath([key])}
                            className="p-6 bg-zinc-900 border border-zinc-800 rounded-2xl hover:border-orange-500/50 hover:bg-zinc-800/50 transition-all text-left group"
                          >
                            <div className="w-12 h-12 rounded-xl bg-orange-600/10 flex items-center justify-center text-orange-500 mb-4 group-hover:scale-110 transition-transform">
                              {data.icon}
                            </div>
                            <h3 className="text-lg font-bold mb-2 group-hover:text-orange-500 transition-colors">{key}</h3>
                            <p className="text-xs text-zinc-500 leading-relaxed">{data.description}</p>
                          </button>
                        ))}
                      </motion.div>
                    )}

                    {atlasPath.length === 1 && (
                      <motion.div 
                        key="components"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="grid sm:grid-cols-2 gap-4"
                      >
                        {Object.entries(ATLAS_DATA[atlasPath[0]].components).map(([key, data]: [string, any]) => (
                          <button 
                            key={key}
                            onClick={() => setAtlasPath([...atlasPath, key])}
                            className="p-6 bg-zinc-950 border border-zinc-800 rounded-2xl hover:border-orange-500/50 hover:bg-zinc-900 transition-all text-left group"
                          >
                            <div className="flex items-center justify-between mb-2">
                             <h3 className="text-lg font-bold group-hover:text-orange-500 transition-colors">{key}</h3>
                             <ArrowRight size={16} className="text-zinc-700 group-hover:translate-x-1 group-hover:text-orange-500 transition-all" />
                          </div>
                          <div className="flex items-center gap-2 mb-3">
                             {data.severity && (
                               <span className={cn(
                                 "px-2 py-0.5 rounded-[4px] text-[9px] font-mono font-bold uppercase tracking-wider",
                                 data.severity === 'Critical' ? "bg-red-500/10 text-red-500 border border-red-500/20" :
                                 data.severity === 'High' ? "bg-orange-500/10 text-orange-500 border border-orange-500/20" :
                                 "bg-blue-500/10 text-blue-500 border border-blue-500/20"
                               )}>
                                 {data.severity}
                               </span>
                             )}
                          </div>
                          <p className="text-xs text-zinc-500 leading-relaxed mb-1 italic">"{data.description || data.commonCauses}"</p>

                          </button>
                        ))}
                      </motion.div>
                    )}

                    {atlasPath.length === 2 && (
                      <motion.div 
                        key="flow"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="max-w-2xl mx-auto"
                      >
                        <FlowChart 
                          title={atlasPath[1]} 
                          steps={ATLAS_DATA[atlasPath[0]].components[atlasPath[1]].steps} 
                          severity={ATLAS_DATA[atlasPath[0]].components[atlasPath[1]].severity}
                        />
                        <div className="mt-8 p-4 bg-orange-500/5 border border-orange-500/10 rounded-xl">
                           <p className="text-xs text-orange-200/60 leading-relaxed italic text-center">
                             "This causality chain represents common propagation for this fault. Environmental factors and vehicle age may accelerate these steps."
                           </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </section>

          {/* Side Panel */}
          <aside className="space-y-8 overflow-y-auto max-h-full pb-4">
             <div className="p-6 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
                <h3 className="text-xs font-bold uppercase tracking-widest mb-6 flex items-center gap-2 text-zinc-500">
                    <History size={14} /> System Profile
                </h3>
                {isDiagnosticStarted ? (
                  <div className="space-y-4">
                     <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-800">
                        <p className="text-[10px] font-mono text-zinc-500 uppercase mb-1">Target Vehicle</p>
                        <p className="text-sm font-bold text-orange-500">{carModel}</p>
                     </div>
                     <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-800">
                        <p className="text-[10px] font-mono text-zinc-500 uppercase mb-1">Session Data</p>
                        <p className="text-xs text-zinc-400">{messages.length} Exchanges Recorded</p>
                     </div>
                     <button 
                       onClick={resetChat}
                       className="w-full py-2 text-[10px] font-mono uppercase text-zinc-500 hover:text-orange-500 border border-transparent hover:border-orange-500/20 rounded transition-all"
                     >
                       Terminate Session
                     </button>
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 italic">No active telemetry signal detected.</p>
                )}
             </div>

             <div className="p-6 bg-zinc-900 border border-emerald-500/10 rounded-2xl">
                <h3 className="text-sm font-bold uppercase tracking-widest mb-6 flex items-center gap-2">
                    <Wrench size={16} className="text-emerald-500" /> Support & Parts
                </h3>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-mono text-zinc-500 uppercase">Founder</p>
                    <p className="text-sm font-bold text-zinc-200">Ajay Singh</p>
                    <p className="text-xs text-orange-500 font-mono">+91 9910000673</p>
                  </div>
                  
                  <div className="pt-2 border-t border-zinc-800">
                    <p className="text-[10px] font-mono text-zinc-500 uppercase mb-2">Spare Parts Procurement</p>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Looking for New or Old spare parts? Contact us directly for verified components.
                    </p>
                    <a 
                      href="https://wa.me/919910000673" 
                      target="_blank" 
                      rel="noreferrer"
                      className="mt-3 w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-bold uppercase flex items-center justify-center gap-2 transition-colors"
                    >
                      Contact via WhatsApp
                    </a>
                  </div>
                </div>
             </div>

               <div className="p-6 bg-zinc-900 border border-zinc-800 rounded-3xl relative overflow-hidden h-[600px] flex flex-col shadow-2xl group/panel">
                <h3 className="text-sm font-bold uppercase tracking-widest mb-6 flex items-center justify-between gap-2 shrink-0">
                    <span className="flex items-center gap-2"><ActivityIcon size={16} className="text-orange-500" /> Maintenance & Fitness</span>
                    <div className="flex gap-1">
                      <div className="w-1 h-1 rounded-full bg-orange-500 animate-ping" />
                      <div className="w-1 h-1 rounded-full bg-orange-500/50" />
                    </div>
                </h3>
                <div className="flex-1 overflow-hidden relative mask-fade-vertical">
                  <motion.div 
                    animate={{ y: [0, -2000] }}
                    transition={{ 
                      repeat: Infinity, 
                      duration: 80, 
                      ease: "linear" 
                    }}
                    whileHover={{ transition: { duration: 240 } }}
                    className="space-y-4 absolute w-full"
                  >
                    {/* Quadruple the list for a massive seamless loop */}
                    {[...commonIssues, ...commonIssues, ...commonIssues, ...commonIssues, ...commonIssues].map((issue, i) => (
                      <div key={i} className="group space-y-2 pb-6 border-b border-zinc-800/30 last:border-0 last:pb-0 px-1">
                         <div className="flex items-center justify-between">
                           <p className="text-[9px] font-black text-orange-500/60 uppercase tracking-tighter group-hover:text-orange-500 transition-colors">
                             ID: {(i % commonIssues.length) + 100} / PROT
                           </p>
                           <span className="text-[8px] font-mono text-zinc-700">STABLE</span>
                         </div>
                         <p className="text-[13px] font-bold text-zinc-100 leading-snug group-hover:text-orange-400 transition-colors">{issue.title}</p>
                         <p className="text-[11px] text-zinc-500 leading-tight">{issue.symptoms}</p>
                         <div className="flex items-start gap-3 bg-zinc-950/80 p-3 rounded-xl border border-zinc-800/50 group-hover:border-orange-500/30 group-hover:bg-orange-500/[0.02] transition-all">
                            <CheckCircle2 size={12} className="mt-0.5 text-emerald-500 shrink-0" />
                            <p className="text-[11px] text-zinc-400 leading-tight italic font-mono">{issue.fix}</p>
                         </div>
                      </div>
                    ))}
                  </motion.div>
                </div>
                <div className="mt-4 pt-4 border-t border-zinc-800/50 flex items-center justify-between shrink-0">
                   <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" />
                      <span className="text-[9px] font-mono text-zinc-600 uppercase">Neural Feed Active</span>
                   </div>
                   <span className="text-[9px] font-mono text-zinc-700">UPDATED: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
             </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
