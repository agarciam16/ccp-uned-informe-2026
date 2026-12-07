/* ==========================================================================
   Dashboard Informe Final de Labores 2026 — CCP UNED
   Arquitectura de navegación por pestañas (barra lateral izquierda, sin scroll infinito)
   Gráficos SVG interactivos (Norma INEC), buscador de 28 acuerdos y visor Lightbox.
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Utilidades de formato estadístico INEC Costa Rica
     ------------------------------------------------------------------------ */
  function formatInecIntZero(n) {
    return Math.round(n)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  }

  function roundHalfToEven(value, decimals) {
    const factor = Math.pow(10, decimals);
    const scaled = value * factor;
    const floor = Math.floor(scaled);
    const diff = scaled - floor;
    const eps = 1e-10;
    if (Math.abs(diff - 0.5) < eps) {
      return (floor % 2 === 0 ? floor : floor + 1) / factor;
    }
    return Math.round(scaled) / factor;
  }

  function formatInecDecimal(value, decimals = 1) {
    return roundHalfToEven(value, decimals).toFixed(decimals).replace('.', ',');
  }

  /* ------------------------------------------------------------------------
     2. Datos verificados del Informe Final de Labores 2026 (CCP-UNED)
        Nota normativa: P2 excluido de ascensos CCP (lo tramita OGTH de oficio
        por grado de Licenciatura o equivalente, Art. 90 inc. b Estatuto de
        Personal y Arts. 4 inc. a y 12 RCU).
     ------------------------------------------------------------------------ */
  const VIEWS = [
    { id: 'resumen', label: 'Resumen ejecutivo' },
    { id: 'indicadores', label: 'Recepción y producción' },
    { id: 'ascensos', label: 'Ascensos y trámites' },
    { id: 'acuerdos', label: 'Acuerdos estratégicos (28)' },
    { id: 'divulgacion', label: 'Divulgación y comunidad' },
    { id: 'comision', label: 'Comisión y autoría' }
  ];

  const DATA = {
    periodos: [
      { label: 'I Período', rango: '2–27 feb 2026', funcionarios: 184, solicitudes: 575, promedio: 575 / 184 },
      { label: 'II Período', rango: '29 oct–13 nov 2026', funcionarios: 182, solicitudes: 441, promedio: 441 / 182 }
    ],
    obras: [
      { label: 'Artículos científicos', valor: 243 },
      { label: 'Capítulos de libro', valor: 28 },
      { label: 'Ponencias académicas', valor: 28 },
      { label: 'Libros y unidades didácticas', valor: 28 },
      { label: 'Obras profesionales', valor: 15 },
      { label: 'Obras literarias', valor: 10 }
    ],
    ascensos: [
      { label: 'Profesional 3 (P3)', short: 'P3', valor: 109, nota: 'Requiere ≥15 puntos en Carrera Profesional' },
      { label: 'Profesional 4 (P4)', short: 'P4', valor: 156, nota: 'Mayor volumen de ascensos resueltos por la CCP (≥30 pts)' },
      { label: 'Profesional 5 (P5)', short: 'P5', valor: 12, nota: 'Nómina nominal de nuevos P5 en 2026' }
    ],
    tramites: [
      { label: 'Fichas confeccionadas', valor: 326 },
      { label: 'Estudios de expedientes', valor: 200 },
      { label: 'Estudios de unidades de paso', valor: 14 },
      { label: 'Solicitudes del PROCI', valor: 2 },
      { label: 'Solicitudes de PUNED', valor: 0 },
      { label: 'Solicitudes del CPPI', valor: 0 }
    ],
    acuerdos: [
      { code: 'CCP.60.2026', cat: 'Gestión y Normativa', title: 'Revisión integral de oficios de años anteriores que requieren actualización.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQCfqAOt248TSIWhMVReyoyxAR67ywhXhnAwztwouJi1L2o?e=C5GoaV' },
      { code: 'CCP.70.2026', cat: 'Idiomas y LESCO', title: 'Lineamientos para valoración de idioma extranjero.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQArluOYng77SbeKyTjmHweXASkO97MGF51lV1j3LGkxwXk?e=w6Bz1F' },
      { code: 'CCP.72.2026', cat: 'Idiomas y LESCO', title: 'Disposiciones sobre reconocimiento de Lengua de Señas Costarricense (LESCO).', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQDWOLAR9Fx4SIUCxd9Eez-wAVqaQG4rLbsSfgZ61VycUyU?e=Fd4Iba' },
      { code: 'CCP.73.2026', cat: 'Obras y Formatos', title: 'Atención de consulta especializada sobre valoración de obras musicales.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQCYXxWCyIa3Sb5jJ6wfCxStAZwdUTSYQbq6WGorGfN5byk?e=9mc8J4' },
      { code: 'CCP.165.2026', cat: 'Gestión y Normativa', title: 'Atención prioritaria y acciones vinculadas al proceso de acreditación institucional.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQBFx9kgz93cT4eGDEUlB2OcAUfJ52qKti0z12z0LZX515k?e=jgJUNT' },
      { code: 'CCP.168.2026', cat: 'Derogatorias', title: 'Deroga el acuerdo CCP.268.2025.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQDA0mu38bbDQo-Q2UWeb3SWAWbHVQHvInTiOCMV-GLpy10?e=xcBBBi' },
      { code: 'CCP.169.2026', cat: 'Derogatorias', title: 'Deroga el acuerdo CCP.530.2025.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQC7V-4QDN5QQLVFa6-s7O8kASPahdlOJDqfu1f6LirF1CU?e=mVDEgI' },
      { code: 'CCP.198.2026', cat: 'Obras y Formatos', title: 'Capacitación especializada sobre arreglos musicales impartida por Rodolfo Alfaro Pineda.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQBEvtDQL7yEQ5JMU389U0fzASCAR3S_4dEy2mjFnbmLxZo?e=ZZbShm' },
      { code: 'CCP.200.2026', cat: 'Derogatorias', title: 'Deroga los acuerdos CCP.265.2023 y CCP.406.2023.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQCplJsM8-R-RJSerRODPH_LASzsx_9BzO7R3L6UncHhEVY?e=AaVgVo' },
      { code: 'CCP.218.2026', cat: 'Gestión y Normativa', title: 'Ratifica la vigencia del acuerdo CCP.385.2023.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQDrlbeuNHVWQ6PRbLmVuSz6AaHZtfUCM83M4ldmIsTTOyU?e=y1OpaB' },
      { code: 'CCP.310.2026', cat: 'Gestión y Normativa', title: 'Criterios claros sobre plazos de caducidad de constancias y certificaciones.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQDcO4x8DyH2R5jOerC_EH_EAdqR0LXdMtYb8sa0whUUxxM?e=cDyPSt' },
      { code: 'CCP.311.2026', cat: 'Derogatorias', title: 'Deroga CCP.534.2023, CCP.1164.2023 y CCP.466.2025; amplía el acuerdo CCP.579.2025.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQDyjm65EnyuR7WgCm60xPD3AR1PRdrxoyXslE04rYtyrP4?e=ayIYOy' },
      { code: 'CCP.312.2026', cat: 'Obras y Formatos', title: 'Aprobación de criterios normativos para la valoración de separatas.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQAmYGY-zgHqSIabiNJhXV1VAW3eSwxyrseiCMpdb6BZphc?e=aK4rmP' },
      { code: 'CCP.376.2026', cat: 'Divulgación y Charlas', title: 'Aprobación del paquete de infografías informativas para la comunidad universitaria.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQAKolNJkMjnRrvorUesl2PVAZPiR281w7X9TkrOK5fgUeY?e=QfgfqD' },
      { code: 'CCP.378.2026', cat: 'Obras y Formatos', title: 'Propuesta de puntajes específicos para la calificación de separatas.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQAB-KVNg8btQ4owtki4Q2nDAS2fjiHHqarVpGMP157zRmE?e=laJBsg' },
      { code: 'CCP.391.2026', cat: 'Obras y Formatos', title: 'Criterios técnicos para la valoración de partituras musicales.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQBP68_FN0uwSqTT-WApHr5cAVjoRYlxQ1H1Qum-ATkEiG8?e=7dH3hy' },
      { code: 'CCP.392.2026', cat: 'Revistas e Indexación', title: 'Reconocimiento de revistas de muy alto impacto (WoS/Scopus Q1-Q2) con menor número de indexaciones.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQAxxPVRgQzqQqpMt1qaociuATIWBUooPNpWXnvC4k29VnY?e=kpJmRD' },
      { code: 'CCP.459.2026', cat: 'Idiomas y LESCO', title: 'Recepción continua durante todo el año de solicitudes de reconocimiento de idiomas.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQDl-tPXkAyhR7hojIcw5NEvATz6cAJ83ocayEJB5xN7FRw?e=Zbe75p' },
      { code: 'CCP.485.2026', cat: 'Divulgación y Charlas', title: 'Aprobación de cápsulas informativas sobre separatas, reseñas e idiomas.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQA4tvjJP4T3TL_gG-K1KPitAbpSs0K4qZSyiVb0PmTUlFw?e=z1GYMF' },
      { code: 'CCP.496.2026', cat: 'Idiomas y LESCO', title: 'Aprobación de infografía divulgativa sobre reconocimiento de idiomas extranjeros.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQBYi27djLb4SYPcMKH_tGsHAajEGYfTNtOGSnGTu7AE_jc?e=njlb60' },
      { code: 'CCP.512.2026', cat: 'Derogatorias', title: 'Deroga los oficios CCP.181.2023 y CCP.396.2023; mantiene vigentes CCP.778.2023 y CCP.902.2024.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQBGTVkTnHYVRbLEaApzNHOKAXnhItTuCFyKVfJDQwQG9oI?e=53TjDE' },
      { code: 'CCP.513.2026', cat: 'Revistas e Indexación', title: 'Unificación de todas las bases de indexación válidas en un solo documento de referencia.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQAPvtBMfUNIQYjhjuN4O0Q5AeXH0WehV-Urd7I6NFW4wEQ?e=iBrVD3' },
      { code: 'CCP.559.2026', cat: 'Divulgación y Charlas', title: 'Definición de agenda temática para el conversatorio informativo con la comunidad.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQD4qA-B50L_SZGygPbjZUYzASbQlY2LbaXvVIwEWBQ237Q?e=OlexOg' },
      { code: 'CCP.561.2026', cat: 'Revistas e Indexación', title: 'Lineamientos preventivos frente a revistas y editoriales depredadoras.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQDIe-3xkwfjSLDY2URJ5-mFAWf3z4adnDWPM837kiL3RA4?e=eITQqg' },
      { code: 'CCP.579.2026', cat: 'Divulgación y Charlas', title: 'Organización logística y distribución temática de charlas entre integrantes de la CCP.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQDEIq6oj_y1RIUive2cjGVtAQleYUsRXv6JzYSrA4CRfes?e=FgYQFo' },
      { code: 'CCP.580.2026', cat: 'Gestión y Normativa', title: 'Análisis institucional del Salario Global y sus implicaciones en el Régimen de Carrera.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQC50tIfqXhTRYJvXrYKGb2-ATEULTYaBRSyKqZddH0017o?e=z3dunh' },
      { code: 'CCP.832.2026', cat: 'Obras y Formatos', title: 'Propuesta normativa para la valoración de lenguajes informáticos en tres niveles.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQCFrgHL9hUJQIMdPmKPEWu7AbmqyOWfaOtGACyiQxJ9c7Y?e=1Q6eef' },
      { code: 'CCP.1110.2026', cat: 'Revistas e Indexación', title: 'Asignación de 3 puntos de oficio a artículos y capítulos tipo artículo en las 10 principales casas editoras.', url: 'https://unedaccr-my.sharepoint.com/:b:/g/personal/ccp_uned_ac_cr/IQCC8nKA-kA8TqC_syRpRaiHAU9I-V-AdsnPPIb1EJN6vLk?e=GDoEPj' }
    ],
    infografias: [
      { file: '01_periodo1_declaracion_jurada.png', cat: 'Períodos de Recepción', title: 'I Período 2026 y Declaración Jurada (2–27 febrero)' },
      { file: '02_periodo2_recepcion.png', cat: 'Períodos de Recepción', title: 'II Período 2026: Apertura y requisitos (29 oct–13 nov)' },
      { file: '03_apertura_febrero.png', cat: 'Períodos de Recepción', title: 'Aviso oficial de recepción de febrero 2026' },
      { file: '04_seguimiento_valoraciones.png', cat: 'Comunidad', title: 'Seguimiento de valoraciones y trámites continuos' },
      { file: '05_acreditacion_institucional.png', cat: 'Comunidad', title: 'Atención prioritaria durante acreditación institucional' },
      { file: '06_caducidad_constancias.png', cat: 'Normativa y Reglas', title: 'Plazos de vigencia y caducidad de constancias (CCP.310.2026)' },
      { file: '07_derecho_moral_autoria.png', cat: 'Normativa y Reglas', title: 'Irrenunciabilidad del derecho moral de autoría' },
      { file: '08_caracter_legal_declaraciones.png', cat: 'Normativa y Reglas', title: 'Carácter legal de las declaraciones juradas' },
      { file: '10_salario_global_transitorio.png', cat: 'Normativa y Reglas', title: 'Salario Global Transitorio y Régimen de Carrera' },
      { file: '11_resenas_academicas.png', cat: 'Valoración de Obras', title: 'Guía sobre valoración de reseñas académicas' },
      { file: '12_revistas_alto_impacto.png', cat: 'Valoración de Obras', title: 'Revistas de muy alto impacto e indexadoras (CCP.392.2026)' },
      { file: '13_separatas_evaluacion.png', cat: 'Valoración de Obras', title: '¿Qué es una separata? Criterio de evaluación excluyente' },
      { file: '15_lenguajes_informaticos.png', cat: 'Valoración de Obras', title: 'Valoración de lenguajes informáticos por niveles (CCP.832.2026)' },
      { file: '14_charla_carrera_profesional.png', cat: 'Comunidad', title: 'Charla informativa: La Carrera Profesional (30 setiembre)' },
      { file: '09_asistencia_administrativa.png', cat: 'Comunidad', title: 'Bienvenida de asistencia administrativa a la CCP' }
    ]
  };

  /* ------------------------------------------------------------------------
     3. Navegación por Barra Lateral Izquierda (Sin scroll infinito)
     ------------------------------------------------------------------------ */
  function initSidebarNavigation() {
    const navButtons = Array.from(document.querySelectorAll('.nav-btn[data-target]'));
    const stepButtons = Array.from(document.querySelectorAll('[data-goto]'));
    const panels = Array.from(document.querySelectorAll('.tab-panel'));
    const crumbLabel = document.getElementById('topbar-view-name');
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');

    function closeDrawer() {
      if (sidebar) sidebar.classList.remove('open');
      if (backdrop) backdrop.classList.remove('open');
      if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
    }

    function openDrawer() {
      if (sidebar) sidebar.classList.add('open');
      if (backdrop) backdrop.classList.add('open');
      if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'true');
    }

    function activateView(viewId, updateHash = true) {
      const valid = VIEWS.find((v) => v.id === viewId) || VIEWS[0];
      navButtons.forEach((btn) => {
        const isActive = btn.dataset.target === valid.id;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
      panels.forEach((panel) => {
        const isActive = panel.id === `panel-${valid.id}`;
        panel.classList.toggle('active', isActive);
        panel.hidden = !isActive;
      });
      if (crumbLabel) crumbLabel.textContent = valid.label;
      if (updateHash && window.location.hash !== `#${valid.id}`) {
        try {
          history.replaceState(null, '', `#${valid.id}`);
        } catch (_) {
          // Ignorar en entornos restringidos
        }
      }
      closeDrawer();
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    navButtons.forEach((btn) => {
      btn.addEventListener('click', () => activateView(btn.dataset.target));
    });

    stepButtons.forEach((btn) => {
      btn.addEventListener('click', () => activateView(btn.dataset.goto));
    });

    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener('click', () => {
        if (sidebar.classList.contains('open')) closeDrawer();
        else openDrawer();
      });
    }
    if (backdrop) backdrop.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDrawer();
    });

    window.addEventListener('hashchange', () => {
      const id = window.location.hash.replace('#', '');
      if (id) activateView(id, false);
    });

    const initialHash = window.location.hash.replace('#', '');
    activateView(initialHash || 'resumen', false);

    const printBtn = document.getElementById('btn-print');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }
  }

  /* ------------------------------------------------------------------------
     4. Tooltip global accesible para gráficos SVG
     ------------------------------------------------------------------------ */
  const tooltip = document.getElementById('chart-tooltip');

  function showTooltip(evt, title, htmlBody) {
    if (!tooltip) return;
    tooltip.innerHTML = `<strong>${title}</strong><div>${htmlBody}</div>`;
    tooltip.classList.add('visible');
    moveTooltip(evt);
  }

  function moveTooltip(evt) {
    if (!tooltip) return;
    const pad = 14;
    let x = evt.clientX + pad;
    let y = evt.clientY - 12;
    const rect = tooltip.getBoundingClientRect();
    if (x + rect.width > window.innerWidth - 12) x = evt.clientX - rect.width - pad;
    if (y + rect.height > window.innerHeight - 12) y = window.innerHeight - rect.height - 12;
    if (y < 12) y = 12;
    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
  }

  function hideTooltip() {
    if (tooltip) tooltip.classList.remove('visible');
  }

  function bindBarTooltip(el, title, body) {
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', `${title}: ${body.replace(/<[^>]+>/g, ' ')}`);
    el.addEventListener('mouseenter', (e) => showTooltip(e, title, body));
    el.addEventListener('mousemove', moveTooltip);
    el.addEventListener('mouseleave', hideTooltip);
    el.addEventListener('focus', () => {
      const r = el.getBoundingClientRect();
      showTooltip({ clientX: r.left + r.width / 2, clientY: r.top }, title, body);
    });
    el.addEventListener('blur', hideTooltip);
  }

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    return node;
  }

  /* ------------------------------------------------------------------------
     5. Gráficos SVG Norma INEC (Eje 0, cuadrícula en eje de valores)
     ------------------------------------------------------------------------ */
  function renderChartPeriodos() {
    const container = document.getElementById('chart-periodos');
    if (!container) return;
    container.innerHTML = '';

    const W = 540, H = 285;
    const m = { top: 22, right: 20, bottom: 50, left: 48 };
    const pw = W - m.left - m.right;
    const ph = H - m.top - m.bottom;
    const maxVal = 600;
    const ticks = [0, 150, 300, 450, 600];

    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart-svg', role: 'img', 'aria-label': 'Gráfico 1: Solicitudes y funcionarios según período de recepción, UNED 2026' });

    ticks.forEach((t) => {
      const y = m.top + ph - (t / maxVal) * ph;
      svg.appendChild(svgEl('line', {
        x1: m.left, y1: y, x2: W - m.right, y2: y,
        stroke: t === 0 ? '#021135' : '#D5D5D5', 'stroke-width': t === 0 ? 1.5 : 1
      }));
      const lbl = svgEl('text', { x: m.left - 10, y: y + 4, 'text-anchor': 'end', fill: '#526075', 'font-size': 11 });
      lbl.textContent = formatInecIntZero(t);
      svg.appendChild(lbl);
    });

    const groupW = pw / DATA.periodos.length;
    const barW = 52;
    const gap = 16;

    DATA.periodos.forEach((d, i) => {
      const cx = m.left + i * groupW + groupW / 2;

      const hSol = (d.solicitudes / maxVal) * ph;
      const xSol = cx - barW - gap / 2;
      const ySol = m.top + ph - hSol;
      const rSol = svgEl('rect', { x: xSol, y: ySol, width: barW, height: hSol, rx: 3, fill: '#0D3996', class: 'chart-bar' });
      bindBarTooltip(rSol, `${d.label} (${d.rango})`, `Solicitudes recibidas: <strong>${formatInecIntZero(d.solicitudes)}</strong><br>Promedio: ${formatInecDecimal(d.promedio, 2)} por persona`);
      svg.appendChild(rSol);

      const tSol = svgEl('text', { x: xSol + barW / 2, y: ySol - 7, 'text-anchor': 'middle', fill: '#021135', 'font-size': 12, 'font-weight': 800 });
      tSol.textContent = formatInecIntZero(d.solicitudes);
      svg.appendChild(tSol);

      const hFun = (d.funcionarios / maxVal) * ph;
      const xFun = cx + gap / 2;
      const yFun = m.top + ph - hFun;
      const rFun = svgEl('rect', { x: xFun, y: yFun, width: barW, height: hFun, rx: 3, fill: '#FBB92A', class: 'chart-bar' });
      bindBarTooltip(rFun, `${d.label} (${d.rango})`, `Personas funcionarias solicitantes: <strong>${formatInecIntZero(d.funcionarios)}</strong>`);
      svg.appendChild(rFun);

      const tFun = svgEl('text', { x: xFun + barW / 2, y: yFun - 7, 'text-anchor': 'middle', fill: '#021135', 'font-size': 12, 'font-weight': 800 });
      tFun.textContent = formatInecIntZero(d.funcionarios);
      svg.appendChild(tFun);

      const cat = svgEl('text', { x: cx, y: m.top + ph + 19, 'text-anchor': 'middle', fill: '#021135', 'font-size': 12.5, 'font-weight': 700 });
      cat.textContent = d.label;
      svg.appendChild(cat);

      const sub = svgEl('text', { x: cx, y: m.top + ph + 35, 'text-anchor': 'middle', fill: '#526075', 'font-size': 10.5 });
      sub.textContent = d.rango;
      svg.appendChild(sub);
    });

    container.appendChild(svg);
  }

  function renderChartObras() {
    const container = document.getElementById('chart-obras');
    if (!container) return;
    container.innerHTML = '';

    const total = DATA.obras.reduce((s, x) => s + x.valor, 0);
    const W = 540, H = 285;
    const m = { top: 12, right: 106, bottom: 34, left: 174 };
    const pw = W - m.left - m.right;
    const ph = H - m.top - m.bottom;
    const maxVal = 250;
    const ticks = [0, 50, 100, 150, 200, 250];

    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart-svg', role: 'img', 'aria-label': 'Gráfico 2: Obras evaluadas y calificadas según tipo de obra, UNED 2026' });

    ticks.forEach((t) => {
      const x = m.left + (t / maxVal) * pw;
      svg.appendChild(svgEl('line', {
        x1: x, y1: m.top, x2: x, y2: m.top + ph,
        stroke: t === 0 ? '#021135' : '#D5D5D5', 'stroke-width': t === 0 ? 1.5 : 1
      }));
      const lbl = svgEl('text', { x: x, y: m.top + ph + 18, 'text-anchor': 'middle', fill: '#526075', 'font-size': 11 });
      lbl.textContent = formatInecIntZero(t);
      svg.appendChild(lbl);
    });

    const rowH = ph / DATA.obras.length;
    const barH = Math.min(23, rowH * 0.62);

    DATA.obras.forEach((d, i) => {
      const y = m.top + i * rowH + (rowH - barH) / 2;
      const w = (d.valor / maxVal) * pw;
      const pct = (d.valor / total) * 100;
      const color = i === 0 ? '#0D3996' : i <= 3 ? '#2B5BB8' : '#F95125';

      const lbl = svgEl('text', { x: m.left - 10, y: y + barH / 2 + 4, 'text-anchor': 'end', fill: '#021135', 'font-size': 11.5, 'font-weight': i === 0 ? 700 : 400 });
      lbl.textContent = d.label;
      svg.appendChild(lbl);

      const rect = svgEl('rect', { x: m.left, y: y, width: w, height: barH, rx: 3, fill: color, class: 'chart-bar' });
      bindBarTooltip(rect, d.label, `Obras calificadas: <strong>${formatInecIntZero(d.valor)}</strong><br>Participación relativa: ${formatInecDecimal(pct, 1)} %`);
      svg.appendChild(rect);

      const val = svgEl('text', { x: m.left + w + 8, y: y + barH / 2 + 4, 'text-anchor': 'start', fill: '#021135', 'font-size': 11.5, 'font-weight': 700 });
      val.textContent = `${formatInecIntZero(d.valor)} (${formatInecDecimal(pct, 1)} %)`;
      svg.appendChild(val);
    });

    container.appendChild(svg);
  }

  function renderChartAscensos() {
    const container = document.getElementById('chart-ascensos');
    if (!container) return;
    container.innerHTML = '';

    const total = DATA.ascensos.reduce((s, x) => s + x.valor, 0);
    const W = 540, H = 278;
    const m = { top: 26, right: 24, bottom: 50, left: 48 };
    const pw = W - m.left - m.right;
    const ph = H - m.top - m.bottom;
    const maxVal = 180;
    const ticks = [0, 45, 90, 135, 180];

    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart-svg', role: 'img', 'aria-label': 'Gráfico 3: Ascensos resueltos por la CCP según categoría profesional P3 a P5, UNED 2026' });

    ticks.forEach((t) => {
      const y = m.top + ph - (t / maxVal) * ph;
      svg.appendChild(svgEl('line', {
        x1: m.left, y1: y, x2: W - m.right, y2: y,
        stroke: t === 0 ? '#021135' : '#D5D5D5', 'stroke-width': t === 0 ? 1.5 : 1
      }));
      const lbl = svgEl('text', { x: m.left - 10, y: y + 4, 'text-anchor': 'end', fill: '#526075', 'font-size': 11 });
      lbl.textContent = formatInecIntZero(t);
      svg.appendChild(lbl);
    });

    const colW = pw / DATA.ascensos.length;
    const barW = 74;
    const colors = ['#2B5BB8', '#0D3996', '#FBB92A'];

    DATA.ascensos.forEach((d, i) => {
      const cx = m.left + i * colW + colW / 2;
      const h = (d.valor / maxVal) * ph;
      const y = m.top + ph - h;
      const pct = (d.valor / total) * 100;

      const rect = svgEl('rect', { x: cx - barW / 2, y: y, width: barW, height: h, rx: 3, fill: colors[i], class: 'chart-bar' });
      bindBarTooltip(rect, d.label, `Ascensos aprobados: <strong>${formatInecIntZero(d.valor)} personas</strong> (${formatInecDecimal(pct, 1)} %)<br>${d.nota}`);
      svg.appendChild(rect);

      const val = svgEl('text', { x: cx, y: y - 8, 'text-anchor': 'middle', fill: '#021135', 'font-size': 13, 'font-weight': 800 });
      val.textContent = formatInecIntZero(d.valor);
      svg.appendChild(val);

      const cat = svgEl('text', { x: cx, y: m.top + ph + 20, 'text-anchor': 'middle', fill: '#021135', 'font-size': 12.5, 'font-weight': 700 });
      cat.textContent = d.label;
      svg.appendChild(cat);

      const pctTxt = svgEl('text', { x: cx, y: m.top + ph + 36, 'text-anchor': 'middle', fill: '#526075', 'font-size': 11 });
      pctTxt.textContent = `${formatInecDecimal(pct, 1)} %`;
      svg.appendChild(pctTxt);
    });

    container.appendChild(svg);
  }

  function renderChartTramites() {
    const container = document.getElementById('chart-tramites');
    if (!container) return;
    container.innerHTML = '';

    const items = DATA.tramites.filter((t) => t.valor > 0);
    const total = items.reduce((s, x) => s + x.valor, 0);
    const W = 540, H = 258;
    const m = { top: 12, right: 106, bottom: 34, left: 186 };
    const pw = W - m.left - m.right;
    const ph = H - m.top - m.bottom;
    const maxVal = 350;
    const ticks = [0, 70, 140, 210, 280, 350];

    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart-svg', role: 'img', 'aria-label': 'Gráfico 4: Gestiones administrativas complementarias atendidas por la CCP, UNED 2026' });

    ticks.forEach((t) => {
      const x = m.left + (t / maxVal) * pw;
      svg.appendChild(svgEl('line', {
        x1: x, y1: m.top, x2: x, y2: m.top + ph,
        stroke: t === 0 ? '#021135' : '#D5D5D5', 'stroke-width': t === 0 ? 1.5 : 1
      }));
      const lbl = svgEl('text', { x: x, y: m.top + ph + 18, 'text-anchor': 'middle', fill: '#526075', 'font-size': 11 });
      lbl.textContent = formatInecIntZero(t);
      svg.appendChild(lbl);
    });

    const rowH = ph / items.length;
    const barH = Math.min(27, rowH * 0.56);

    items.forEach((d, i) => {
      const y = m.top + i * rowH + (rowH - barH) / 2;
      const w = Math.max(4, (d.valor / maxVal) * pw);
      const pct = (d.valor / total) * 100;
      const color = i === 0 ? '#021135' : i === 1 ? '#0D3996' : '#F95125';

      const lbl = svgEl('text', { x: m.left - 10, y: y + barH / 2 + 4, 'text-anchor': 'end', fill: '#021135', 'font-size': 11.5, 'font-weight': i < 2 ? 700 : 400 });
      lbl.textContent = d.label;
      svg.appendChild(lbl);

      const rect = svgEl('rect', { x: m.left, y: y, width: w, height: barH, rx: 3, fill: color, class: 'chart-bar' });
      bindBarTooltip(rect, d.label, `Gestiones completadas: <strong>${formatInecIntZero(d.valor)}</strong> (${formatInecDecimal(pct, 1)} %)`);
      svg.appendChild(rect);

      const val = svgEl('text', { x: m.left + w + 8, y: y + barH / 2 + 4, 'text-anchor': 'start', fill: '#021135', 'font-size': 11.5, 'font-weight': 700 });
      val.textContent = `${formatInecIntZero(d.valor)} (${formatInecDecimal(pct, 1)} %)`;
      svg.appendChild(val);
    });

    container.appendChild(svg);
  }

  /* ------------------------------------------------------------------------
     6. Conmutadores Gráficos / Cuadros INEC / Ambos (independientes por sección)
     ------------------------------------------------------------------------ */
  function initViewSwitchers() {
    document.querySelectorAll('.view-switcher[data-scope]').forEach((group) => {
      const scope = document.getElementById(group.dataset.scope);
      if (!scope) return;
      const buttons = group.querySelectorAll('.switch-btn[data-view]');
      const chartPanels = scope.querySelectorAll('[data-panel="chart"]');
      const tablePanels = scope.querySelectorAll('[data-panel="table"]');

      function apply(mode) {
        buttons.forEach((b) => {
          const active = b.dataset.view === mode;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        chartPanels.forEach((el) => el.classList.toggle('hidden-panel', mode === 'tables'));
        tablePanels.forEach((el) => el.classList.toggle('hidden-panel', mode === 'charts'));
      }

      buttons.forEach((btn) => btn.addEventListener('click', () => apply(btn.dataset.view)));
      apply('charts');
    });
  }

  /* ------------------------------------------------------------------------
     7. Explorador de los 28 Acuerdos CCP 2026
     ------------------------------------------------------------------------ */
  function initAgreementsExplorer() {
    const grid = document.getElementById('agreements-grid');
    const searchInput = document.getElementById('agreement-search');
    const pillsContainer = document.getElementById('agreement-pills');
    const meta = document.getElementById('agreement-results-meta');
    if (!grid || !searchInput || !pillsContainer) return;

    const categories = ['Todos', ...Array.from(new Set(DATA.acuerdos.map((a) => a.cat)))];
    let activeCat = 'Todos';

    function renderPills() {
      pillsContainer.innerHTML = '';
      categories.forEach((cat) => {
        const count = cat === 'Todos' ? DATA.acuerdos.length : DATA.acuerdos.filter((a) => a.cat === cat).length;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `filter-pill${cat === activeCat ? ' active' : ''}`;
        btn.textContent = `${cat} (${count})`;
        btn.addEventListener('click', () => {
          activeCat = cat;
          renderPills();
          renderCards();
        });
        pillsContainer.appendChild(btn);
      });
    }

    function catBadgeClass(cat) {
      if (cat === 'Revistas e Indexación' || cat === 'Derogatorias') return 'agreement-cat agreement-cat--orange';
      if (cat === 'Divulgación y Charlas' || cat === 'Idiomas y LESCO') return 'agreement-cat agreement-cat--yellow';
      return 'agreement-cat';
    }

    function renderCards() {
      const q = searchInput.value.trim().toLowerCase();
      const filtered = DATA.acuerdos.filter((a) => {
        const matchCat = activeCat === 'Todos' || a.cat === activeCat;
        const matchText = !q || a.code.toLowerCase().includes(q) || a.title.toLowerCase().includes(q) || a.cat.toLowerCase().includes(q);
        return matchCat && matchText;
      });

      meta.textContent = `Mostrando ${filtered.length} de ${DATA.acuerdos.length} acuerdos estratégicos destacados de 2026.`;

      if (filtered.length === 0) {
        grid.innerHTML = `<p style="grid-column: 1 / -1; color: var(--ink-muted); padding: 12px 0;">No se encontraron acuerdos que coincidan con «${searchInput.value.trim()}».</p>`;
        return;
      }

      grid.innerHTML = filtered
        .map(
          (a) => `
          <article class="agreement-card">
            <div>
              <div class="agreement-top">
                <span class="agreement-code">${a.code}</span>
                <span class="${catBadgeClass(a.cat)}">${a.cat}</span>
              </div>
              <p class="agreement-title">${a.title}</p>
            </div>
            <a class="agreement-link" href="${a.url}" target="_blank" rel="noopener noreferrer">
              <span>Consultar PDF oficial (SharePoint)</span>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>
          </article>`
        )
        .join('');
    }

    searchInput.addEventListener('input', renderCards);
    renderPills();
    renderCards();
  }

  /* ------------------------------------------------------------------------
     8. Galería de Infografías + Lightbox <dialog>
     ------------------------------------------------------------------------ */
  function initGallery() {
    const grid = document.getElementById('gallery-grid');
    const pills = document.getElementById('gallery-pills');
    const dialog = document.getElementById('lightbox-dialog');
    const lbImg = document.getElementById('lightbox-img');
    const lbTitle = document.getElementById('lightbox-title');
    const lbCounter = document.getElementById('lightbox-counter');
    const lbDownload = document.getElementById('lightbox-download');
    const btnPrev = document.getElementById('lightbox-prev');
    const btnNext = document.getElementById('lightbox-next');
    const btnClose = document.getElementById('lightbox-close');
    if (!grid || !pills || !dialog) return;

    const cats = ['Todas', ...Array.from(new Set(DATA.infografias.map((x) => x.cat)))];
    let activeCat = 'Todas';
    let currentList = DATA.infografias.slice();
    let currentIndex = 0;

    function openLightbox(index) {
      currentIndex = index;
      const item = currentList[currentIndex];
      if (!item) return;
      const src = `./assets/infografias/${item.file}`;
      lbImg.src = src;
      lbImg.alt = item.title;
      lbTitle.textContent = item.title;
      lbCounter.textContent = `${item.cat} · Pieza ${currentIndex + 1} de ${currentList.length}`;
      lbDownload.href = src;
      lbDownload.download = item.file;
      if (!dialog.open) dialog.showModal();
    }

    function stepLightbox(delta) {
      if (!currentList.length) return;
      currentIndex = (currentIndex + delta + currentList.length) % currentList.length;
      openLightbox(currentIndex);
    }

    btnPrev.addEventListener('click', () => stepLightbox(-1));
    btnNext.addEventListener('click', () => stepLightbox(1));
    btnClose.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    });

    function renderPills() {
      pills.innerHTML = '';
      cats.forEach((cat) => {
        const count = cat === 'Todas' ? DATA.infografias.length : DATA.infografias.filter((x) => x.cat === cat).length;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `filter-pill${cat === activeCat ? ' active' : ''}`;
        btn.textContent = `${cat} (${count})`;
        btn.addEventListener('click', () => {
          activeCat = cat;
          renderPills();
          renderCards();
        });
        pills.appendChild(btn);
      });
    }

    function renderCards() {
      currentList = activeCat === 'Todas'
        ? DATA.infografias.slice()
        : DATA.infografias.filter((x) => x.cat === activeCat);

      grid.innerHTML = '';
      currentList.forEach((item, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'gallery-card';
        card.innerHTML = `
          <div class="gallery-thumb-wrap">
            <img class="gallery-thumb" src="./assets/infografias/${item.file}" alt="${item.title}" loading="lazy">
          </div>
          <div class="gallery-meta">
            <span class="gallery-tag">${item.cat}</span>
            <span class="gallery-title">${item.title}</span>
          </div>`;
        card.addEventListener('click', () => openLightbox(idx));
        grid.appendChild(card);
      });
    }

    renderPills();
    renderCards();
  }

  /* ------------------------------------------------------------------------
     9. Inicialización
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    renderChartPeriodos();
    renderChartObras();
    renderChartAscensos();
    renderChartTramites();
    initViewSwitchers();
    initAgreementsExplorer();
    initGallery();
    initSidebarNavigation();
  });
})();
