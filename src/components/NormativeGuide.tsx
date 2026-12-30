import { ArrowUpRight, BookOpen, Flame, Scale, Thermometer, Volume2 } from 'lucide-react';
import { PDF_PATHS } from '../data/catalogOptions';
import { LOSCAT_CHAPTER_INDEX } from '../data/thermalReference';

const OGUC_QUICK_LINKS = [
  { label: 'Índice general', page: 11 },
  { label: 'Definiciones · Art. 1.1.2', page: 17 },
  { label: 'Acústica · Art. 4.1.6', page: 239 },
  { label: 'Accesibilidad · Art. 4.1.7', page: 241 },
  { label: 'Térmica · Art. 4.1.10', page: 248 },
  { label: 'Evacuación · Cap. 2', page: 283 },
  { label: 'Incendio · Art. 4.3.1–4.3.5', page: 295 },
  { label: 'Permisos · Título 5', page: 381 },
  { label: 'Clasificación · Art. 5.3.1', page: 429 },
] as const;

export function NormativeGuide() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-slate-900">
          Marco normativo y documentos fuente
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Referencias oficiales del Ministerio de Vivienda y Urbanismo (MINVU) adjuntas a esta
          aplicación para verificación directa en expediente municipal.
        </p>
      </div>

      {/* OGUC featured card */}
      <div className="bg-white border border-slate-200 rounded-md p-4 hover:border-slate-400 transition-colors space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-800">
            <Scale className="w-4 h-4 text-slate-700 shrink-0" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-600">
              D.S. N° 47/1992 · MARZO 2026 (D.S. N° 2 · D.O. 16.03.2026)
            </span>
          </div>
          <a
            href={PDF_PATHS.oguc}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-slate-700 hover:text-slate-950 underline underline-offset-2 transition-colors"
          >
            Abrir PDF completo (572 págs.)
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div>
          <h2 className="font-display text-lg font-bold uppercase tracking-wide text-slate-900">
            Ordenanza General de Urbanismo y Construcciones (OGUC)
          </h2>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            Texto refundido y actualizado a marzo de 2026 (incluye D.S. N° 15 sobre acondicionamiento
            térmico Art. 4.1.10 y modificaciones hasta el D.S. N° 2, D.O. 16.03.2026). Regula
            habitabilidad, aislamiento acústico (Art. 4.1.6), seguridad contra incendio (Art.
            4.3.1–4.3.5), accesibilidad universal, evacuación y tramitación de permisos de
            edificación.
          </p>
        </div>

        <div className="pt-2.5 border-t border-slate-100">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-2">
            Accesos rápidos por materia
          </div>
          <div className="flex flex-wrap gap-1.5">
            {OGUC_QUICK_LINKS.map((item) => (
              <a
                key={item.page}
                href={`${PDF_PATHS.oguc}#page=${item.page}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 hover:border-slate-300 transition-colors"
              >
                <span>{item.label}</span>
                <span className="text-[10px] text-slate-400">p.{item.page}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Official PDF cards */}
      <div className="grid md:grid-cols-3 gap-3.5">
        <a
          href={PDF_PATHS.fire}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white border border-slate-200 rounded-md p-4 hover:border-amber-400 transition-colors flex flex-col justify-between gap-3"
        >
          <div>
            <div className="flex items-center justify-between">
              <Flame className="w-5 h-5 text-amber-600" />
              <span className="font-mono text-[11px] font-semibold text-amber-700">
                ED17 · 2025
              </span>
            </div>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide text-slate-900 mt-2.5">
              Comportamiento al Fuego (LOCF)
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Resistencia al fuego de elementos constructivos según OGUC Art. 4.3.2 y NCh935/1.
              Incluye productos tradicionales (A.1), soluciones ensayadas (A.2) y asimilaciones
              técnicas (ASIM.1).
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
            Abrir PDF completo (233 págs.) <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </a>

        <a
          href={PDF_PATHS.acoustic}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white border border-slate-200 rounded-md p-4 hover:border-blue-400 transition-colors flex flex-col justify-between gap-3"
        >
          <div>
            <div className="flex items-center justify-between">
              <Volume2 className="w-5 h-5 text-blue-700" />
              <span className="font-mono text-[11px] font-semibold text-blue-700">
                ED13 · 2024
              </span>
            </div>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide text-slate-900 mt-2.5">
              Acondicionamiento Acústico (LOSCAA)
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Res. Ex. Nº786 de mayo de 2024. Índices de reducción acústica Rw y R&apos;w (C, Ctr)
              según OGUC Art. 4.1.6, NCh2785/NCh2786 y espectros por tercios de octava
              (100–5.000 Hz).
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
            Abrir PDF completo (97 págs.) <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </a>

        <a
          href={PDF_PATHS.thermal}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white border border-slate-200 rounded-md p-4 hover:border-emerald-400 transition-colors flex flex-col justify-between gap-3"
        >
          <div>
            <div className="flex items-center justify-between">
              <Thermometer className="w-5 h-5 text-emerald-600" />
              <span className="font-mono text-[11px] font-semibold text-emerald-700">
                ED14 · 2026
              </span>
            </div>
            <h2 className="font-display text-lg font-bold uppercase tracking-wide text-slate-900 mt-2.5">
              Acondicionamiento Térmico (LOSCAT)
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Actualización mayo 2026. Transmitancia térmica U y resistencia Rt según OGUC Art.
              4.1.10 y NCh853 para las 7 zonas térmicas del país.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
            Abrir PDF completo (373 págs.) <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </a>
      </div>

      {/* Criteria & notes */}
      <div className="grid md:grid-cols-2 gap-3.5">
        <div className="bg-white border border-slate-200 rounded-md p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-slate-700" />
            <h3 className="font-display text-base font-bold uppercase tracking-wide text-slate-900">
              Criterio de coincidencia automática
            </h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            El motor evalúa cada configuración con un puntaje determinístico de 0 a 100 puntos:
          </p>
          <ul className="space-y-1.5 text-xs text-slate-700">
            <li className="flex items-center justify-between border-b border-slate-100 pb-1">
              <span>Material de núcleo (acero, madera, hormigón, ladrillo, EPS, SIP, ICF)</span>
              <span className="font-mono font-semibold text-slate-900">28 pts</span>
            </li>
            <li className="flex items-center justify-between border-b border-slate-100 pb-1">
              <span>Configuración y espesor/escuadría del núcleo</span>
              <span className="font-mono font-semibold text-slate-900">14 pts</span>
            </li>
            <li className="flex items-center justify-between border-b border-slate-100 pb-1">
              <span>Cantidad, tipo y espesor de placas (simetría A↔B automática)</span>
              <span className="font-mono font-semibold text-slate-900">38 pts</span>
            </li>
            <li className="flex items-center justify-between">
              <span>Tipo, espesor, densidad y EIFS de aislación</span>
              <span className="font-mono font-semibold text-slate-900">20 pts</span>
            </li>
          </ul>
          <p className="text-[11px] text-slate-500 pt-1">
            Una coincidencia se clasifica como <strong>Exacta</strong> con puntaje ≥ 88%, mismo
            núcleo, igual número de placas por cara y presencia equivalente de aislación.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-md p-4 space-y-2.5">
          <h3 className="font-display text-base font-bold uppercase tracking-wide text-slate-900">
            Asimilaciones y alcance para DOM
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            De acuerdo con el punto 0.1.7 del LOCF ED17-2025, la asimilación de soluciones
            constructivas no inscritas requiere aplicar <strong>NCh3684/1:2022</strong> (comparación
            directa en base a ensayos nacionales), <strong>NCh3684/2:2022</strong> (ensayos
            extranjeros) o <strong>NCh3657</strong> (adición de capas en tabiques de madera o acero
            galvanizado).
          </p>
          <p className="text-xs text-slate-600 leading-relaxed">
            Las soluciones marcadas como «Actualizar, según Res. Ex. Nº1.693 de 2024» o ensayos
            con más de 5 años deben verificarse en el PDF oficial y en el portal DITEC-MINVU antes
            de presentar el expediente ante la Dirección de Obras Municipales.
          </p>
          <div className="pt-2 border-t border-slate-100">
            <span className="block text-[11px] font-semibold text-slate-700 mb-1.5">
              Accesos rápidos a capítulos LOSCAT ED14-2026
            </span>
            <div className="flex flex-wrap gap-1.5">
              {LOSCAT_CHAPTER_INDEX.slice(0, 5).map((ch) => (
                <a
                  key={ch.code}
                  href={`${PDF_PATHS.thermal}#page=${ch.page}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100"
                >
                  {ch.code} (p.{ch.page})
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
