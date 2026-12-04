import React from 'react';
import {
  X,
  Key,
  ExternalLink,
  Copy,
  CheckCircle2,
  Settings,
  ShieldCheck,
  Sparkles,
  Plus,
  ArrowRight,
  HelpCircle,
  Lock,
  Globe,
} from 'lucide-react';
import { sanitizeExternalUrl } from '../utils/urlSecurity';

interface ApiKeyGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoToSettings?: () => void;
}

const AI_STUDIO_URL = sanitizeExternalUrl('https://aistudio.google.com/apikey', 'https://aistudio.google.com');

export const ApiKeyGuideModal: React.FC<ApiKeyGuideModalProps> = ({
  isOpen,
  onClose,
  onGoToSettings,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in select-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-key-guide-title"
    >
      <div className="w-full sm:max-w-2xl bg-slate-900 border border-indigo-500/40 rounded-t-3xl sm:rounded-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-950/70 via-slate-950/80 to-slate-900">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/30 to-cyan-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300 shrink-0 shadow-md">
              <Key className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="api-key-guide-title" className="font-extrabold text-base sm:text-lg text-slate-100 leading-tight">
                Guía Paso a Paso: Tu API Key Gratuita
              </h2>
              <p className="text-xs text-indigo-300/90 truncate">
                Cómo crear tu clave gratis en Google AI Studio y pegarla en Ajustes
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar guía"
            className="p-2 text-slate-400 hover:text-slate-100 rounded-full hover:bg-slate-800 transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* Intro banner */}
          <div className="p-3.5 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-200 leading-relaxed space-y-1">
              <p>
                Una <strong className="text-indigo-200">API Key</strong> es una llave personal y gratuita que te entrega Google (con tu cuenta común de Gmail) para usar el traductor de forma <strong className="text-emerald-300">ilimitada</strong> sin depender del cupo compartido.
              </p>
              <p className="text-[11px] text-slate-400">
                ⏱️ Demora menos de 1 minuto y solo se hace una vez por dispositivo.
              </p>
            </div>
          </div>

          {/* Step 1 */}
          <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/70 space-y-3">
            <div className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-indigo-500 text-white font-black text-xs flex items-center justify-center shrink-0 shadow">
                1
              </span>
              <div className="space-y-1 flex-1 min-w-0">
                <h3 className="font-bold text-sm text-slate-100">
                  Entra a Google AI Studio con tu cuenta de Google
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Toca el botón de abajo para ir directo a la consola oficial de llaves de Google. Si te pide iniciar sesión, usa tu Gmail habitual y acepta los términos si es tu primera vez.
                </p>
              </div>
            </div>

            {/* Illustrated Mini Browser Mockup */}
            <div className="rounded-xl bg-slate-950 border border-slate-700/80 overflow-hidden shadow-inner">
              <div className="px-3 py-1.5 bg-slate-900 border-b border-slate-800 flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500/70" />
                  <span className="w-2 h-2 rounded-full bg-amber-500/70" />
                  <span className="w-2 h-2 rounded-full bg-emerald-500/70" />
                </div>
                <div className="flex-1 flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-[10px] font-mono text-cyan-300 truncate">
                  <Lock className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                  <span className="truncate">aistudio.google.com/apikey</span>
                </div>
              </div>
              <div className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-200">Google AI Studio Console</p>
                    <p className="text-[10px] text-slate-400">Sección &quot;Get API key&quot;</p>
                  </div>
                </div>
                <a
                  href={AI_STUDIO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-400 hover:to-blue-500 text-white font-bold text-xs shadow-md shadow-indigo-500/25 transition shrink-0"
                >
                  <span>Abrir Google AI Studio</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/70 space-y-3">
            <div className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-indigo-500 text-white font-black text-xs flex items-center justify-center shrink-0 shadow">
                2
              </span>
              <div className="space-y-1 flex-1 min-w-0">
                <h3 className="font-bold text-sm text-slate-100">
                  Toca el botón &quot;Create API key&quot;
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Arriba a la derecha verás un botón azul que dice <strong className="text-blue-300">&quot;+ Create API key&quot;</strong>. Toca ahí. Si aparece un cartel preguntando por un proyecto, selecciona <strong className="text-slate-100">&quot;Create API key in new project&quot;</strong> (o elige el proyecto que ya tengas).
                </p>
              </div>
            </div>

            {/* Illustrated UI Mockup for Step 2 */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-700/80 space-y-2">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
                <span className="text-[11px] font-semibold text-slate-300">API keys</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold shadow ring-2 ring-blue-400/50">
                  <Plus className="w-3 h-3" />
                  <span>Create API key</span>
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400">
                <span>💡 Si aparece un selector de proyecto:</span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 font-medium">
                  Create API key in new project
                </span>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/70 space-y-3">
            <div className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-indigo-500 text-white font-black text-xs flex items-center justify-center shrink-0 shadow">
                3
              </span>
              <div className="space-y-1 flex-1 min-w-0">
                <h3 className="font-bold text-sm text-slate-100">
                  Copia tu clave completa generada
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Google generará un código largo de letras y números (puede comenzar con <code className="px-1.5 py-0.5 rounded bg-slate-950 text-emerald-300 font-mono">AQ.</code>, <code className="px-1.5 py-0.5 rounded bg-slate-950 text-emerald-300 font-mono">AIza</code> u otro formato). Toca el botón <strong className="text-emerald-300">&quot;Copy&quot;</strong> (Copiar) para guardarlo en tu portapapeles sin que falte ningún carácter.
                </p>
              </div>
            </div>

            {/* Illustrated UI Mockup for Step 3 */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-700/80 flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] text-slate-400 mb-0.5">API key generated</span>
                <div className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-emerald-500/40 font-mono text-[11px] text-emerald-300 truncate">
                  AQ.Ab8RN6•••••••••••••••8pQ
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[11px] font-bold shrink-0">
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </span>
            </div>
          </div>

          {/* Step 4 */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-950/40 via-slate-800/60 to-indigo-950/40 border border-cyan-500/40 space-y-3">
            <div className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-cyan-500 text-slate-950 font-black text-xs flex items-center justify-center shrink-0 shadow">
                4
              </span>
              <div className="space-y-1 flex-1 min-w-0">
                <h3 className="font-bold text-sm text-slate-100">
                  Vuelve a Traduce Ya y pégala en Ajustes
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Toca <strong className="text-cyan-300">⚙️ Ajustes</strong> arriba a la derecha, busca la tarjeta morada <strong className="text-indigo-200">&quot;Usa tu propia API Key de Gemini (Gratis)&quot;</strong>, pega tu código completo y toca <strong className="text-white">&quot;Guardar y usar mi clave&quot;</strong>.
                </p>
              </div>
            </div>

            {/* Illustrated UI Mockup for Step 4 */}
            <div className="p-3 rounded-xl bg-slate-950 border border-indigo-500/35 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 font-semibold text-indigo-300">
                  <Settings className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Ajustes → Usa tu propia API Key</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold">
                  Ilimitado
                </span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-mono text-slate-300 flex items-center justify-between">
                  <span>AQ.Ab8RN6••••••••••••</span>
                  <span className="text-[10px] text-cyan-400">Pegar aquí</span>
                </div>
                <span className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-[11px] font-bold shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Guardar y usar mi clave</span>
                </span>
              </div>
            </div>
          </div>

          {/* FAQ / Security Reassurance */}
          <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Preguntas frecuentes y privacidad</span>
            </div>
            <ul className="space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
              <li className="flex items-start gap-2">
                <HelpCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-100">¿Me van a cobrar algo?</strong> No. Google AI Studio ofrece una capa gratuita generosa para uso personal sin necesidad de cargar tarjeta.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Lock className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-100">¿Quién ve mi clave?</strong> Solo tú. Se guarda únicamente en este navegador/celular y no se comparte con otros usuarios. Nunca la publiques en capturas o redes sociales.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <a
            href={AI_STUDIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-indigo-500/40 text-indigo-200 font-bold text-xs flex items-center justify-center gap-1.5 transition"
          >
            <span>Ir a Google AI Studio</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <div className="flex items-center gap-2">
            {onGoToSettings && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToSettings();
                }}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/20 transition"
              >
                <Settings className="w-4 h-4" />
                <span>Ir a Ajustes para pegarla</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
