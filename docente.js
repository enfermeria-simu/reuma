const CLAVE_DOCENTE = "reuma2026";

window.addEventListener('DOMContentLoaded', function() {
    const nav = document.querySelector('.navbar');
    if (nav) {
        const btnDoc = document.createElement('button');
        btnDoc.type = 'button';
        btnDoc.innerText = '🎓 Panel Docente';
        btnDoc.style.cssText = 'background:rgba(255,255,255,0.2); color:white; border:1px solid rgba(255,255,255,0.45); padding:0.45rem 0.85rem; border-radius:6px; cursor:pointer; font-size:0.84rem; font-weight:700;';
        btnDoc.onclick = abrirPanelDocente;
        nav.appendChild(btnDoc);
    }

    const modal = document.createElement('div');
    modal.id = 'modalDocente';
    modal.style.cssText = 'display:none; position:fixed; inset:0; background:rgba(15,23,42,0.75); z-index:9999; align-items:center; justify-content:center; padding:1rem;';
    modal.innerHTML = `
        <div style="background:white; max-width:780px; width:100%; border-radius:14px; padding:1.8rem; max-height:92vh; overflow-y:auto; box-shadow:0 12px 35px rgba(0,0,0,0.3);">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #ccfbf1; padding-bottom:0.7rem; margin-bottom:1.2rem;">
                <h2 style="margin:0; border:none; padding:0; font-size:1.3rem;">🎓 Gestión Docente • Casos y Evaluación</h2>
                <button type="button" onclick="document.getElementById('modalDocente').style.display='none'" style="background:#ef4444; color:white; border:none; border-radius:6px; padding:0.35rem 0.75rem; cursor:pointer; font-weight:700;">✖</button>
            </div>

            <div style="display:flex; gap:0.5rem; margin-bottom:1.2rem;">
                <button type="button" id="tabDocEval" onclick="switchDocTab('eval')" class="tab-btn active" style="flex:1;">📋 Corregir Entregas</button>
                <button type="button" id="tabDocCreate" onclick="switchDocTab('create')" class="tab-btn" style="flex:1;">➕ Crear Caso Clínico</button>
            </div>

            <div id="docPanelEval">
                <p style="font-size:0.88rem; color:#475569; margin-bottom:0.6rem;">Pega aquí <strong>uno o varios códigos de entrega</strong> (uno por línea) copiados de Studium/Moodle para corregir automáticamente:</p>
                <textarea id="txtCodigosBatch" rows="4" placeholder="REU-eyJuIjoiTWFyw61h...&#10;REU-eyJuIjoiQ2FybG9z..." style="width:100%; padding:0.6rem; border:1px solid #cbd5e1; border-radius:8px; font-family:monospace; font-size:0.82rem; margin-bottom:0.6rem;"></textarea>
                <div style="display:flex; gap:0.6rem; margin-bottom:1rem;">
                    <button type="button" onclick="corregirLote()" class="btn-action" style="margin:0; flex:2;">🔍 Corregir y Auditar Entregas</button>
                    <button type="button" onclick="exportarCSVDocente()" class="btn-action" style="margin:0; flex:1; background:#0284c7;">📥 Descargar Excel (CSV)</button>
                </div>
                <div id="resCorreccionBatch"></div>
            </div>

            <div id="docPanelCreate" class="hidden">
                <p style="font-size:0.86rem; color:#475569; margin-bottom:0.8rem;">Crea un caso clínico interactivo con resultados de pruebas y distractores automáticos:</p>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.6rem; margin-bottom:0.6rem;">
                    <input type="text" id="newCaseTitle" placeholder="Título (Ej. Escenario 5: Esclerodermia)" style="padding:0.5rem; border:1px solid #cbd5e1; border-radius:6px;">
                    <input type="text" id="newCaseEnv" placeholder="Entorno (Ej. Consulta Enfermería)" style="padding:0.5rem; border:1px solid #cbd5e1; border-radius:6px;">
                </div>
                <input type="text" id="newCasePatient" placeholder="Resumen paciente (Ej. Laura, 45a | Esclerosis Sistémica | Nifedipino)" style="width:100%; padding:0.5rem; border:1px solid #cbd5e1; border-radius:6px; margin-bottom:0.8rem;">

                <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:0.9rem; margin-bottom:0.8rem;">
                    <strong style="color:#115e59; display:block; margin-bottom:0.5rem;">Añadir Estación al Caso (<span id="countEstaciones">0</span> añadidas):</strong>
                    <input type="text" id="stTitle" placeholder="Título estación (Ej. Estación 1: Valoración Analítica)" style="width:100%; padding:0.45rem; border:1px solid #cbd5e1; border-radius:6px; margin-bottom:0.4rem;">
                    <input type="text" id="stContext" placeholder="Contexto clínico y constantes..." style="width:100%; padding:0.45rem; border:1px solid #cbd5e1; border-radius:6px; margin-bottom:0.4rem;">

                    <div style="margin-bottom:0.4rem;">
                        <div style="display:flex; gap:0.3rem; flex-wrap:wrap; margin-bottom:0.3rem;">
                            <span style="font-size:0.75rem; font-weight:700; color:#115e59;">🧪 Plantillas Pruebas:</span>
                            <button type="button" onclick="insertarPrueba('mtx')" style="font-size:0.72rem; padding:2px 6px; border:1px solid #0f766e; background:#f0fdfa; border-radius:4px; cursor:pointer;">+ Analítica MTX/AR</button>
                            <button type="button" onclick="insertarPrueba('sinovial')" style="font-size:0.72rem; padding:2px 6px; border:1px solid #0f766e; background:#f0fdfa; border-radius:4px; cursor:pointer;">+ Líquido Sinovial</button>
                            <button type="button" onclick="insertarPrueba('les')" style="font-size:0.72rem; padding:2px 6px; border:1px solid #0f766e; background:#f0fdfa; border-radius:4px; cursor:pointer;">+ Perfil LES/Orina</button>
                        </div>
                        <textarea id="stLabs" rows="2" placeholder="Resultados de pruebas complementarias (opcional: analítica, líquido sinovial, tira reactiva...)" style="width:100%; padding:0.45rem; border:1px solid #0284c7; background:#f0f9ff; border-radius:6px; font-size:0.82rem;"></textarea>
                    </div>

                    <input type="text" id="stDialog" placeholder="Frase del paciente..." style="width:100%; padding:0.45rem; border:1px solid #cbd5e1; border-radius:6px; margin-bottom:0.4rem;">
                    <input type="text" id="stQuest" placeholder="Pregunta clínica para el estudiante..." style="width:100%; padding:0.45rem; border:1px solid #cbd5e1; border-radius:6px; margin-bottom:0.4rem;">
                    <button type="button" onclick="generarOpcionesClinicas()" class="btn-action" style="margin:0 0 0.5rem; width:100%; background:#0284c7; font-size:0.85rem;">✨ Asistente Clínico: Sugerir Acertada, Trampas y Clave</button>
                    <input type="text" id="stOptOk" placeholder="✅ Opción CORRECTA" style="width:100%; padding:0.45rem; border:1px solid #10b981; border-radius:6px; margin-bottom:0.35rem;">
                    <input type="text" id="stOptBad1" placeholder="❌ Distractor 1 (Error plausible)" style="width:100%; padding:0.45rem; border:1px solid #ef4444; border-radius:6px; margin-bottom:0.35rem;">
                    <input type="text" id="stOptBad2" placeholder="❌ Distractor 2 (Error plausible)" style="width:100%; padding:0.45rem; border:1px solid #ef4444; border-radius:6px; margin-bottom:0.35rem;">
                    <input type="text" id="stLesson" placeholder="💡 Clave clínica / Justificación basada en evidencia..." style="width:100%; padding:0.45rem; border:1px solid #cbd5e1; border-radius:6px; margin-bottom:0.5rem;">
                    <button type="button" onclick="agregarEstacionBorrador()" class="btn-action" style="margin:0; width:100%; background:#0f766e;">➕ Guardar Estación en el Caso</button>
                </div>

                <button type="button" onclick="descargarCasoHTML()" class="btn-action" style="margin:0; width:100%; background:#b45309;">💾 Descargar Caso Clínico Completo (.html)</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
});
let ultimasCorrecciones = [];
let borradorEstaciones = [];

function abrirPanelDocente() {
    const pass = prompt("Introduce la clave docente:");
    if (pass === CLAVE_DOCENTE) {
        document.getElementById('modalDocente').style.display = 'flex';
    } else if (pass !== null) {
        alert("Clave incorrecta.");
    }
}

function switchDocTab(t) {
    document.getElementById('docPanelEval').classList.toggle('hidden', t !== 'eval');
    document.getElementById('docPanelCreate').classList.toggle('hidden', t !== 'create');
    document.getElementById('tabDocEval').classList.toggle('active', t === 'eval');
    document.getElementById('tabDocCreate').classList.toggle('active', t === 'create');
}

function insertarPrueba(tipo) {
    const box = document.getElementById('stLabs');
    if (tipo === 'mtx') {
        box.value = "Hemograma: Leucocitos 3.100/µL (Neutrófilos 1.400/µL), Hb 10,8 g/dL, VCM 105 fL, Plaquetas 125.000/µL.\nBioquímica: AST 98 U/L, ALT 114 U/L, Creatinina 0,9 mg/dL, PCR 2,4 mg/dL, VSG 42 mm/h.";
    } else if (tipo === 'sinovial') {
        box.value = "Líquido sinovial rodilla: Aspecto turbio-amarillento, viscosidad baja (filamento <1 cm).\nRecuento: 24.000 leucocitos/µL (72% PMN) | Tinción Gram: Negativa | Luz polarizada: Cristales aciculares con birrefringencia negativa.";
    } else if (tipo === 'les') {
        box.value = "Tira reactiva orina: Proteínas +++, Hematíes ++, Leucocitos (-), Nitritos (-).\nAnalítica: Anti-dsDNA positivo alto (180 UI/mL), C3 52 mg/dL (bajo), C4 8 mg/dL (bajo), Crioglobulinas pendientes.";
    }
}

function corregirLote() {
    const lineas = document.getElementById('txtCodigosBatch').value.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const out = document.getElementById('resCorreccionBatch');
    ultimasCorrecciones = [];

    if (lineas.length === 0) {
        out.innerHTML = `<p style="color:#b91c1c;">Pega al menos un código REU-...</p>`;
        return;
    }

    let html = `<table><thead><tr><th>Alumno/a</th><th>Grupo</th><th>Prueba / Caso</th><th>Nota</th><th>Detalle / Trampas</th><th>Fecha</th></tr></thead><tbody>`;

    lineas.forEach((cod, i) => {
        try {
            if (!cod.startsWith("REU-")) throw new Error();
            const json = JSON.parse(decodeURIComponent(escape(atob(cod.replace("REU-", "")))));
            ultimasCorrecciones.push(json);
            html += `<tr>
                <td><strong>${json.n}</strong></td>
                <td>${json.g}</td>
                <td>${json.t}</td>
                <td><strong>${json.s} / 10</strong> (${json.a})</td>
                <td>${json.tr !== undefined ? 'Trampas falladas: ' + json.tr : (json.det || 'OK')}</td>
                <td style="font-size:0.8rem;">${json.f}</td>
            </tr>`;
        } catch (e) {
            html += `<tr style="background:#fee2e2;"><td colspan="6">❌ Línea ${i + 1}: Código inválido o manipulado.</td></tr>`;
        }
    });

    html += `</tbody></table>`;
    out.innerHTML = html;
}

function exportarCSVDocente() {
    if (ultimasCorrecciones.length === 0) {
        alert("Primero pulsa 'Corregir y Auditar Entregas' con al menos un código válido.");
        return;
    }
    let csv = "Alumno;Grupo;Prueba;Nota;Aciertos;Observaciones;Fecha\n";
    ultimasCorrecciones.forEach(r => {
        csv += `"${r.n}";"${r.g}";"${r.t}";"${r.s}";"${r.a}";"${r.tr !== undefined ? 'Trampas: ' + r.tr : (r.det || '')}";"${r.f}"\n`;
    });
    const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Calificaciones_Reumatologia_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
}
function generarOpcionesClinicas() {
    const texto = (
        document.getElementById('newCaseTitle').value + " " +
        document.getElementById('newCasePatient').value + " " +
        document.getElementById('stTitle').value + " " +
        document.getElementById('stContext').value + " " +
        document.getElementById('stLabs').value + " " +
        document.getElementById('stDialog').value + " " +
        document.getElementById('stQuest').value
    ).toLowerCase();

    let res = {
        ok: "Aplicar protocolo de seguridad clínica, verificar constantes/analítica previa y educar sobre signos de alarma antes de intervenir.",
        b1: "Continuar con el procedimiento habitual sin modificar pauta ni diferir la intervención, reevaluando de forma rutinaria en la próxima cita.",
        b2: "Duplicar la dosis del tratamiento de base para controlar los síntomas agudos y suspender la suplementación protectora asociada.",
        clave: "La valoración enfermera debe priorizar la seguridad farmacológica, el cribado de contraindicaciones y la detección precoz de complicaciones."
    };

    if (texto.includes("metotrexato") || texto.includes("mtx") || texto.includes("afta") || texto.includes("vcm")) {
        res = {
            ok: "Confirmar pauta estrictamente SEMANAL (un solo día fijo), separar el Ácido Fólico 24-48h después (nunca el mismo día) y revisar hemograma/transaminasas ante aftas, macrocitosis o citopenias.",
            b1: "Fraccionar la dosis semanal de Metotrexato en 3 tomas (lunes, miércoles y viernes) junto con el Ácido Fólico el mismo día para mejorar la tolerancia digestiva.",
            b2: "Asociar Trimetoprima-Sulfametoxazol (cotrimoxazol) si presenta infección leve sin modificar la pauta ni solicitar control hematológico.",
            clave: "Trampa crítica: El Metotrexato en reumatología es estrictamente semanal (toma diaria/múltiple causa aplasia medular mortal), el ácido fólico va separado 24-48h y el cotrimoxazol está contraindicado."
        };
    } else if (texto.includes("infliximab") || texto.includes("biologico") || texto.includes("biológico") || texto.includes("infusion") || texto.includes("infusión") || texto.includes("reaccion")) {
        res = {
            ok: "Descartar infección activa antes de reconstituir; administrar en SF 0,9% con filtro en línea de baja unión a proteínas (0,2-1,2 µm) y, ante reacción infusional, detener el goteo manteniendo vía con SF 0,9% limpio.",
            b1: "Administrar paracetamol como premedicación para enmascarar la febrícula, agitar el vial reconstituido para disolverlo rápido y pasar sin filtro en 30 minutos.",
            b2: "Ante hipotensión y opresión torácica durante la infusión, reducir el goteo a la mitad o retirar inmediatamente el catéter venoso periférico para frenar el paso del fármaco.",
            clave: "Trampa crítica: Nunca administrar anti-TNF con infección activa, nunca agitar el vial, usar filtro ≤1,2 µm y jamás retirar la vía venosa durante una reacción aguda."
        };
    } else if (texto.includes("artrocentesis") || texto.includes("sinovial") || texto.includes("rodilla") || texto.includes("infiltracion") || texto.includes("infiltración")) {
        res = {
            ok: "Desinfectar con clorhexidina alcohólica 2% esperando secado completo (sin rasurar con cuchilla); distribuir líquido en tubo estéril (cultivo), EDTA (recuento) y heparina/seco (cristales), difiriendo corticoides hasta descartar infección.",
            b1: "Rasurar la zona con cuchilla desechable, puncionar en húmedo, recoger todo el líquido en tubo con EDTA morado para cristales y cultivo, e infiltrar el corticoide en el mismo acto.",
            b2: "Infiltrar lidocaína con adrenalina dentro de la cavidad articular antes de aspirar y explicar al paciente diabético que los corticoides intraarticulares no alteran la glucemia.",
            clave: "Trampa crítica: El EDTA invalida cultivos y crea cristales falsos; jamás infiltrar corticoides antes de descartar artritis séptica; en diabéticos monitorizar glucemia 48-72h."
        };
    } else if (texto.includes("crioglobulina") || texto.includes("capilaroscopia") || texto.includes("raynaud") || texto.includes("lupus") || texto.includes("les") || texto.includes("dsdna")) {
        res = {
            ok: "Mantener tubo de crioglobulinas estrictamente a 37 °C hasta centrifugar; exigir uñas sin esmalte ni manicura reciente (2 semanas) y abstinencia de cafeína/tabaco (4-6h) para capilaroscopia; mantener Hidroxicloroquina.",
            b1: "Refrigerar inmediatamente a 4 °C el tubo de crioglobulinas tras extraerlo en el dorso de la mano y realizar la capilaroscopia aunque lleve brillo transparente y haya tomado café hace 30 minutos.",
            b2: "Suspender la Hidroxicloroquina en cuanto la paciente busque embarazo o durante el verano para reducir la carga acumulativa ocular.",
            clave: "Trampa crítica: El frío (<37 °C) precipita las crioglobulinas dando falsos negativos; el limado de cutículas y la cafeína artefactan la capilaroscopia; la Hidroxicloroquina se mantiene en gestación."
        };
    } else if (texto.includes("alendronato") || texto.includes("osteoporosis") || texto.includes("gota") || texto.includes("alopurinol") || texto.includes("urico")) {
        res = {
            ok: "Administrar Alendronato en ayunas solo con agua del grifo permaneciendo erguido ≥30-60 min (separado del calcio); no iniciar ni subir Alopurinol durante una crisis gotosa aguda y evitar AINEs en enfermedad renal.",
            b1: "Tomar el Alendronato junto con el suplemento de Calcio y un vaso de leche antes de acostarse, e iniciar Alopurinol 300 mg de golpe en cuanto comience el dolor agudo del dedo gordo.",
            b2: "Triturar el comprimido de Alendronato disuelto en zumo para evitar pirosis y pautar Ibuprofeno a dosis altas durante 10 días en paciente hipertenso con filtrado glomerular reducido.",
            clave: "Trampa crítica: El calcio/leche quelan el bifosfonato y tumbarse causa esofagitis erosiva; el alopurinol moviliza cristales y prolonga la crisis aguda si se inicia durante el ataque."
        };
    }

    document.getElementById('stOptOk').value = res.ok;
    document.getElementById('stOptBad1').value = res.b1;
    document.getElementById('stOptBad2').value = res.b2;
    document.getElementById('stLesson').value = res.clave;
}
function agregarEstacionBorrador() {
    const tit = document.getElementById('stTitle').value.trim();
    const ctx = document.getElementById('stContext').value.trim();
    const labs = document.getElementById('stLabs').value.trim();
    const dlg = document.getElementById('stDialog').value.trim();
    const qst = document.getElementById('stQuest').value.trim();
    const ok = document.getElementById('stOptOk').value.trim();
    const b1 = document.getElementById('stOptBad1').value.trim();
    const b2 = document.getElementById('stOptBad2').value.trim();
    const les = document.getElementById('stLesson').value.trim();

    if (!tit || !qst || !ok || !b1) {
        alert("Completa al menos el título, pregunta, opción correcta y un distractor.");
        return;
    }

    const opts = [
        { text: ok, type: "good", safety: 1, tech: 0, outcome: "Actuación clínica adecuada y segura.", lesson: les || "Protocolo basado en evidencia." },
        { text: b1, type: "bad", safety: 0, tech: 0, outcome: "Error de seguridad o prioridad clínica.", lesson: les || "Revisa el protocolo clínico." }
    ];
    if (b2) opts.push({ text: b2, type: "bad", safety: 0, tech: 0, outcome: "Conducta inadecuada para el escenario.", lesson: les || "Revisa el protocolo clínico." });

    opts.sort(() => Math.random() - 0.5);

    borradorEstaciones.push({
        tag: `Estación ${borradorEstaciones.length + 1}`,
        title: tit,
        vitals: { TA: "125/76 mmHg", FC: "78 lpm", Temp: "36.6 °C", SatO2: "98%" },
        introText: ctx || "Valoración en consulta.",
        labs: labs,
        dialogue: dlg || "Indíqueme cómo debo proceder, por favor.",
        question: qst,
        options: opts
    });

    document.getElementById('countEstaciones').innerText = borradorEstaciones.length;
    ['stTitle', 'stContext', 'stLabs', 'stDialog', 'stQuest', 'stOptOk', 'stOptBad1', 'stOptBad2', 'stLesson'].forEach(id => document.getElementById(id).value = '');
    alert(`Estación ${borradorEstaciones.length} añadida. Puedes añadir otra o descargar el caso.`);
}

function descargarCasoHTML() {
    const titulo = document.getElementById('newCaseTitle').value.trim() || "Caso Clínico Personalizado";
    const entorno = document.getElementById('newCaseEnv').value.trim() || "Consulta de Enfermería";
    const paciente = document.getElementById('newCasePatient').value.trim() || "Paciente en seguimiento reumatológico";

    if (borradorEstaciones.length === 0) {
        alert("Añade al menos una estación antes de descargar.");
        return;
    }

    const scenesObj = {};
    borradorEstaciones.forEach((st, idx) => {
        const key = `estacion${idx + 1}`;
        const nextKey = idx + 1 < borradorEstaciones.length ? `estacion${idx + 2}` : 'FIN';
        st.options.forEach(o => o.next = nextKey);
        scenesObj[key] = st;
    });

    const htmlPlantilla = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>${titulo}</title>
<style>body{font-family:'Segoe UI',sans-serif;background:#f1f5f9;color:#1e293b;margin:0;line-height:1.6}.header{background:#78350f;color:#fff;padding:1.2rem 2rem}.container{max-width:880px;margin:2rem auto;padding:0 1rem}.card{background:#fff;border-radius:12px;padding:2rem;border:1px solid #cbd5e1}.hidden{display:none!important}.btn{background:#b45309;color:#fff;border:none;padding:.8rem 1.4rem;border-radius:8px;font-weight:600;cursor:pointer;margin-top:1rem}.opt{display:block;width:100%;text-align:left;padding:1rem;margin-bottom:.7rem;border:2px solid #cbd5e1;border-radius:8px;background:#fff;cursor:pointer}.good{background:#d1fae5;border-left:5px solid #10b981;padding:1rem;margin-top:1rem}.bad{background:#fee2e2;border-left:5px solid #ef4444;padding:1rem;margin-top:1rem}input{width:100%;padding:.6rem;margin:.3rem 0 1rem;border:1px solid #cbd5e1;border-radius:6px}</style></head>
<body><div class="header"><h1>🏥 ${titulo}</h1><small>${entorno}</small></div><div class="container">
<div class="card" id="s1"><h2>${titulo}</h2><p><strong>Paciente:</strong> ${paciente}</p><label>Nombre:</label><input id="n"><label>Grupo:</label><input id="g"><button class="btn" onclick="start()">▶️ Iniciar Caso</button></div>
<div class="card hidden" id="s2"><div id="area"></div><div id="fb"></div></div>
<div class="card hidden" id="s3"><h2>📊 Informe Final</h2><p id="rep"></p><div id="tok"></div><button class="btn" onclick="window.print()">🖨️ PDF</button></div></div>
<script>const SCENES=${JSON.stringify(scenesObj)};let pts=0,tot=${borradorEstaciones.length};
function start(){document.getElementById('s1').classList.add('hidden');document.getElementById('s2').classList.remove('hidden');load('estacion1')}
function load(k){const s=SCENES[k];document.getElementById('fb').innerHTML='';const lb=s.labs?'<div style="background:#eff6ff;border-left:4px solid #0284c7;padding:.8rem;margin:.8rem 0;border-radius:6px;font-size:.9rem;"><strong>🧪 Pruebas Complementarias:</strong><br>'+s.labs.replace(/\\n/g,'<br>')+'</div>':'';document.getElementById('area').innerHTML='<h3>'+s.title+'</h3><p>'+s.introText+'</p>'+lb+'<blockquote>"'+s.dialogue+'"</blockquote><p><strong>'+s.question+'</strong></p>'+s.options.map((o,i)=>'<button class="opt" onclick="ans(\\''+k+'\\','+i+')">'+o.text+'</button>').join('')}
function ans(k,i){const o=SCENES[k].options[i];if(o.type==='good')pts++;document.querySelectorAll('.opt').forEach(b=>b.disabled=true);document.getElementById('fb').innerHTML='<div class="'+o.type+'"><p>'+o.outcome+'</p><p><strong>Clave:</strong> '+o.lesson+'</p></div><button class="btn" onclick="'+(o.next==='FIN'?'end()':'load(\\''+o.next+'\\')')+'">Continuar ➡️</button>'}
function end(){document.getElementById('s2').classList.add('hidden');document.getElementById('s3').classList.remove('hidden');const nota=((pts/tot)*10).toFixed(2);const p={n:document.getElementById('n').value||'Anónimo',g:document.getElementById('g').value||'Sin grupo',t:'${titulo}',s:nota,a:pts+'/'+tot,f:new Date().toLocaleString('es-ES')};const tk='REU-'+btoa(unescape(encodeURIComponent(JSON.stringify(p))));document.getElementById('rep').innerText='Nota: '+nota+' / 10 ('+pts+'/'+tot+')';document.getElementById('tok').innerHTML='<p><strong>Código de entrega:</strong></p><code style="display:block;word-break:break-all;background:#e2e8f0;padding:.5rem">'+tk+'</code>'}
<\/script></body></html>`;

    const blob = new Blob([htmlPlantilla], { type: 'text/html;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `simulacion_nueva_${Date.now().toString().slice(-4)}.html`;
    a.click();
    borradorEstaciones = [];
    document.getElementById('countEstaciones').innerText = "0";
}
const origRenderQuizDoc = window.renderQuiz;
if (typeof origRenderQuizDoc === 'function') {
    window.renderQuiz = function(panel, preguntas) {
        origRenderQuizDoc(panel, preguntas);
        if (quizState.idx >= preguntas.length) {
            const nota = ((quizState.score / preguntas.length) * 10).toFixed(2);
            const payload = {
                n: document.getElementById('stName')?.value || 'Anónimo',
                g: document.getElementById('stGroup')?.value || 'Sin grupo',
                t: window.ASIGNATURA[currentTopic].tituloCorto || 'Tema 1',
                s: nota,
                a: `${quizState.score}/${preguntas.length}`,
                tr: quizState.trapsFailed,
                f: new Date().toLocaleString('es-ES')
            };
            const token = "REU-" + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
            const rep = panel.querySelector('.report-summary');
            if (rep) {
                rep.insertAdjacentHTML('afterend', `
                    <div style="background:#f8fafc; border:1px dashed #64748b; padding:0.8rem; border-radius:8px; margin-bottom:1rem; font-size:0.82rem;">
                        <strong>🔐 Código de Entrega para el Profesor (Copiar y pegar en Studium):</strong><br>
                        <code style="display:block; word-break:break-all; background:#e2e8f0; padding:0.4rem; border-radius:4px; margin-top:0.3rem; user-select:all;">${token}</code>
                    </div>
                `);
            }
        }
    };
}
