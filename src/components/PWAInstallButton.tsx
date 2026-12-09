import React, { useState } from 'react';
import { Download, Smartphone, Monitor, X, CheckCircle2, WifiOff } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface PWAInstallButtonProps {
  variant?: 'hero' | 'compact';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'hero' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [modalOpen, setModalOpen] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);

  if (isInstalled && !modalOpen) {
    return null;
  }

  const handlePrimaryClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) {
        setJustInstalled(true);
        return;
      }
    }
    setModalOpen(true);
  };

  return (
    <>
      {variant === 'hero' ? (
        <button
          type="button"
          onClick={handlePrimaryClick}
          className="inline-flex items-center gap-2.5 px-4 py-2.5 bg-white border border-slate-300 hover:border-[#107C41] text-slate-800 hover:text-[#0B5E31] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src="/pwa-192x192.png"
            alt="Icono AULA EXCEL"
            className="w-5 h-5 rounded object-cover"
          />
          <span>Instalar App AULA EXCEL</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handlePrimaryClick}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B5E31] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Instalar AULA EXCEL</span>
        </button>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-modal-title"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-[#F8FAFC]">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Icono oficial de AULA EXCEL"
                  className="w-11 h-11 rounded-xl shadow-xs object-cover border border-emerald-200"
                />
                <div>
                  <h3 id="pwa-modal-title" className="font-display text-base font-bold text-slate-900">
                    Instalar AULA EXCEL
                  </h3>
                  <p className="text-xs text-slate-500">
                    App instalable con acceso rápido y soporte sin conexión
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Cerrar ventana"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Live Icon Preview across platforms */}
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-3">
                  Vista previa de tu icono instalado en móvil y escritorio:
                </p>
                <div className="grid grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <img
                      src="/pwa-maskable-512x512.png"
                      alt="Vista previa icono Android circular AULA EXCEL"
                      className="w-16 h-16 rounded-full object-cover shadow-sm border border-emerald-200"
                    />
                    <span className="text-[11px] font-medium text-slate-700">Android</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <img
                      src="/apple-touch-icon.png"
                      alt="Vista previa icono iOS AULA EXCEL"
                      className="w-16 h-16 rounded-[16px] object-cover shadow-sm border border-emerald-200"
                    />
                    <span className="text-[11px] font-medium text-slate-700">iPhone / iPad</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <img
                      src="/pwa-512x512.png"
                      alt="Vista previa icono escritorio AULA EXCEL"
                      className="w-16 h-16 rounded-xl object-cover shadow-sm border border-emerald-200"
                    />
                    <span className="text-[11px] font-medium text-slate-700">PC / Mac</span>
                  </div>
                </div>
              </div>

              {justInstalled ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-sm text-emerald-950">
                  <CheckCircle2 className="w-5 h-5 text-[#107C41] shrink-0" />
                  <span>¡AULA EXCEL ha sido instalada con su icono oficial en tu dispositivo!</span>
                </div>
              ) : isInstallable ? (
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await install();
                    if (ok) setJustInstalled(true);
                  }}
                  className="w-full py-3 bg-[#107C41] hover:bg-[#0B5E31] text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Instalar AULA EXCEL ahora</span>
                </button>
              ) : (
                <div className="space-y-3 text-xs sm:text-sm text-slate-600">
                  {isIOS ? (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                      <div className="flex items-center gap-2 font-semibold text-slate-900">
                        <Smartphone className="w-4 h-4 text-[#107C41]" />
                        <span>Cómo instalar en iPhone o iPad (Safari):</span>
                      </div>
                      <ol className="list-decimal pl-5 space-y-1 text-xs">
                        <li>Toca el botón <strong>Compartir</strong> en la barra inferior de Safari.</li>
                        <li>Desplázate y elige <strong>Agregar a pantalla de inicio</strong>.</li>
                        <li>Confirma tocando <strong>Agregar</strong> y aparecerá el icono <strong>AULA EXCEL</strong>.</li>
                      </ol>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                      <div className="flex items-center gap-2 font-semibold text-slate-900">
                        <Monitor className="w-4 h-4 text-[#107C41]" />
                        <span>Cómo instalar en Chrome, Edge o Android:</span>
                      </div>
                      <ol className="list-decimal pl-5 space-y-1 text-xs">
                        <li>Abre la app en una pestaña directa del navegador (fuera de la vista previa).</li>
                        <li>Haz clic en el icono <strong>Instalar AULA EXCEL</strong> en la barra de direcciones o en el menú <strong>⋮ → Instalar aplicación</strong>.</li>
                        <li>Se creará el acceso directo con el icono oficial de <strong>AULA EXCEL</strong>.</li>
                      </ol>
                    </div>
                  )}
                </div>
              )}

              {/* Direct Icon Asset Downloads */}
              <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-500">Descargar icono profesional:</span>
                <div className="flex items-center gap-2">
                  <a
                    href="/pwa-512x512.png"
                    download="AULA_EXCEL_Icono_512.png"
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:border-[#107C41] text-slate-700 hover:text-[#0B5E31] font-medium transition-colors"
                  >
                    PNG 512×512
                  </a>
                  <a
                    href="/icon.svg"
                    download="AULA_EXCEL_Icono.svg"
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:border-[#107C41] text-slate-700 hover:text-[#0B5E31] font-medium transition-colors"
                  >
                    Vector SVG
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Modo sin conexión — Usando datos guardados de AULA EXCEL</span>
    </div>
  );
};
