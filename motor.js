let currentTopic = 0;
let currentTab = 'temario';
let quizState = { idx: 0, score: 0, trapsFailed: 0, log: [] };

function renderApp() {
    const app = document.getElementById('app');
    if (!app) return;
    if (!window.ASIGNATURA || window.ASIGNATURA.length === 0) {
        app.innerHTML = '<div class="container"><div class="card-panel"><h2>No se han cargado temas en window.ASIGNATURA</h2></div></div>';
        return;
    }
    const topic = window.ASIGNATURA[currentTopic];

    app.innerHTML = `
        <div class="navbar" style="padding: 0.85rem 1.8rem;">
            <div>
                <h1 style="font-size:1.25rem; margin:0;">🩺 Plataforma de Enfermería • Reumatología</h1>
                <small style="opacity:0.9;">Teoría, Material Real, Autoevaluación y Casos Clínicos</small>
            </div>
            <div class="student-bar">
                <input type="text" id="stName" placeholder="Nombre y Apellidos" value="${localStorage.getItem('stName') || ''}" onchange="localStorage.setItem('stName', this.value)">
                <input type="text" id="stGroup" placeholder="Grupo" style="width:110px;" value="${localStorage.getItem('stGroup') || ''}" onchange="localStorage.setItem('stGroup', this.value)">
            </div>
        </div>
        <div class="container" style="max-width: 1320px; margin-top: 1.2rem;">
            <div class="topic-nav" style="margin-bottom: 0.8rem;">
                ${window.ASIGNATURA.map((t, i) => `<button class="topic-btn ${i === currentTopic ? 'active' : ''}" onclick="selectTopic(${i})">${t.tituloCorto || 'Tema ' + (i + 1)}</button>`).join('')}
            </div>
            <div class="tabs" style="margin-bottom: 1rem;">
                <button class="tab-btn ${currentTab === 'temario' ? 'active' : ''}" onclick="selectTab('temario')">📘 Temario y Cuidados</button>
                ${topic.material ? `<button class="tab-btn ${currentTab === 'material' ? 'active' : ''}" onclick="selectTab('material')">🧰 Material y Técnicas</button>` : ''}
                ${topic.preguntas ? `<button class="tab-btn ${currentTab === 'preguntas' ? 'active' : ''}" onclick="selectTab('preguntas')">📝 Test Avanzado (${topic.preguntas.length})</button>` : ''}
            </div>
            <div style="display: grid; grid-template-columns: minmax(0, 1fr) 315px; gap: 1.5rem; align-items: start;">
                <div class="card-panel" id="mainPanel"></div>
                <aside class="card-panel no-print" style="padding: 1rem; position: sticky; top: 0.8rem;">
                    <div style="display:flex; gap:0.3rem; margin-bottom:0.8rem;">
                        <button type="button" id="sideBtnCasos" onclick="switchSideTab('casos')" class="tab-btn active" style="flex:1; padding:0.38rem 0.2rem; font-size:0.78rem;">🏥 Casos (4)</button>
                        <button type="button" id="sideBtnEscalas" onclick="switchSideTab('escalas')" class="tab-btn" style="flex:1; padding:0.38rem 0.2rem; font-size:0.78rem;">📋 Escalas</button>
                        <button type="button" id="sideBtnTools" onclick="switchSideTab('tools')" class="tab-btn" style="flex:1; padding:0.38rem 0.2rem; font-size:0.78rem;">🛡️ FAME</button>
                    </div>
                    <div id="sideTabCasos">
                        <div class="material-item" style="text-align:left; padding:0.6rem 0.75rem; margin-bottom:0.5rem;">
                            <strong style="font-size:0.86rem; color:var(--primary-dark);">1. María (54a) • AR</strong>
                            <p style="font-size:0.76rem; color:#475569; margin:0.2rem 0 0.4rem;">Metotrexato + Infliximab IV.</p>
                            <a href="simulacion1.html" target="_blank" class="btn-action" style="display:block; text-align:center; text-decoration:none; padding:0.32rem; margin-top:0; font-size:0.78rem;">▶️ Abrir Caso 1</a>
                        </div>
                        <div class="material-item" style="text-align:left; padding:0.6rem 0.75rem; margin-bottom:0.5rem;">
                            <strong style="font-size:0.86rem; color:var(--primary-dark);">2. Carlos (62a) • Rodilla</strong>
                            <p style="font-size:0.76rem; color:#475569; margin:0.2rem 0 0.4rem;">Artrocentesis, gota y DM2.</p>
                            <a href="simulacion2.html" target="_blank" class="btn-action" style="display:block; text-align:center; text-decoration:none; padding:0.32rem; margin-top:0; font-size:0.78rem;">▶️ Abrir Caso 2</a>
                        </div>
                        <div class="material-item" style="text-align:left; padding:0.6rem 0.75rem; margin-bottom:0.5rem;">
                            <strong style="font-size:0.86rem; color:var(--primary-dark);">3. Elena (29a) • LES</strong>
                            <p style="font-size:0.76rem; color:#475569; margin:0.2rem 0 0.4rem;">Crioglobulinas y capilaroscopia.</p>
                            <a href="simulacion3.html" target="_blank" class="btn-action" style="display:block; text-align:center; text-decoration:none; padding:0.32rem; margin-top:0; font-size:0.78rem;">▶️ Abrir Caso 3</a>
                        </div>
                        <div class="material-item" style="text-align:left; padding:0.6rem 0.75rem; margin-bottom:0;">
                            <strong style="font-size:0.86rem; color:var(--primary-dark);">4. Antonio (74a) • Gota</strong>
                            <p style="font-size:0.76rem; color:#475569; margin:0.2rem 0 0.4rem;">Osteoporosis, ERC y alopurinol.</p>
                            <a href="simulacion4.html" target="_blank" class="btn-action" style="display:block; text-align:center; text-decoration:none; padding:0.32rem; margin-top:0; font-size:0.78rem;">▶️ Abrir Caso 4</a>
                        </div>
                    </div>
                    <div id="sideTabEscalas" class="hidden">
                        <div class="material-item" style="text-align:left; padding:0.7rem; margin-bottom:0;">
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.4rem;">
                                <strong style="font-size:0.84rem; color:var(--primary-dark);">🎯 Reto en Consulta</strong>
                                <span id="retoStreak" style="font-size:0.72rem; background:#fef3c7; color:#92400e; padding:1px 6px; border-radius:4px; font-weight:700;">Racha: 0</span>
                            </div>
                            <div id="retoPatientBox" style="background:#f8fafc; border-left:3px solid var(--primary); padding:0.5rem; border-radius:4px; font-size:0.76rem; margin-bottom:0.55rem; line-height:1.35;"></div>
                            <div id="retoFormBox"></div>
                            <button type="button" id="btnCheckReto" onclick="checkReto()" class="btn-action" style="width:100%; padding:0.38rem; margin-top:0.4rem; font-size:0.78rem;">Validar Valoración</button>
                            <div id="retoRes" style="margin-top:0.45rem; font-size:0.75rem;"></div>
                        </div>
                    </div>
                    <div id="sideTabTools" class="hidden">
                        <div class="material-item" style="text-align:left; padding:0.7rem; margin-bottom:0.6rem;">
                            <h4 style="margin:0 0 0.4rem; font-size:0.86rem; color:var(--primary-dark);">💊 Hidroxicloroquina</h4>
                            <div style="display:flex; gap:0.4rem; margin-bottom:0.4rem;">
                                <input type="number" id="hcqPeso" placeholder="Peso (kg)" style="width:50%; padding:0.35rem; border:1px solid var(--border); border-radius:6px; font-size:0.8rem;">
                                <input type="number" id="hcqDosis" placeholder="Dosis (mg)" value="200" style="width:50%; padding:0.35rem; border:1px solid var(--border); border-radius:6px; font-size:0.8rem;">
                            </div>
                            <button type="button" onclick="calcHCQ()" class="btn-action" style="width:100%; padding:0.38rem; margin-top:0; font-size:0.8rem;">Calcular mg/kg/día</button>
                            <div id="hcqRes" style="margin-top:0.4rem; font-size:0.76rem;"></div>
                        </div>
                        <div class="material-item" style="text-align:left; padding:0.7rem; margin-bottom:0;">
                            <h4 style="margin:0 0 0.4rem; font-size:0.86rem; color:var(--primary-dark);">📋 Cribado Pre-Biológico</h4>
                            <label style="display:block; font-size:0.76rem; margin-bottom:0.25rem; cursor:pointer;"><input type="checkbox" class="chk-bio" value="inf"> Fiebre o infección activa</label>
                            <label style="display:block; font-size:0.76rem; margin-bottom:0.25rem; cursor:pointer;"><input type="checkbox" class="chk-bio" value="vac"> Vacuna viva (&lt;4 sem)</label>
                            <label style="display:block; font-size:0.76rem; margin-bottom:0.25rem; cursor:pointer;"><input type="checkbox" class="chk-bio" value="cir"> Cirugía programada</label>
                            <label style="display:block; font-size:0.76rem; margin-bottom:0.4rem; cursor:pointer;"><input type="checkbox" class="chk-bio" value="aft"> Aftas / analítica alterada</label>
                            <button type="button" onclick="evalCribado()" class="btn-action" style="width:100%; padding:0.38rem; margin-top:0; font-size:0.8rem;">Verificar Seguridad</button>
                            <div id="bioRes" style="margin-top:0.4rem; font-size:0.76rem;"></div>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    `;
    renderPanel();
    loadReto();
}
function switchSideTab(tab) {
    document.getElementById('sideTabCasos').classList.toggle('hidden', tab !== 'casos');
    document.getElementById('sideTabEscalas').classList.toggle('hidden', tab !== 'escalas');
    document.getElementById('sideTabTools').classList.toggle('hidden', tab !== 'tools');
    document.getElementById('sideBtnCasos').classList.toggle('active', tab === 'casos');
    document.getElementById('sideBtnEscalas').classList.toggle('active', tab === 'escalas');
    document.getElementById('sideBtnTools').classList.toggle('active', tab === 'tools');
}

function selectTopic(idx) {
    currentTopic = idx;
    currentTab = 'temario';
    renderApp();
}

function selectTab(tab) {
    currentTab = tab;
    if (tab === 'preguntas') quizState = { idx: 0, score: 0, trapsFailed: 0, log: [] };
    renderApp();
}

function renderPanel() {
    const panel = document.getElementById('mainPanel');
    const topic = window.ASIGNATURA[currentTopic];
    if (currentTab === 'temario') panel.innerHTML = topic.temario || '<p>Contenido en desarrollo.</p>';
    else if (currentTab === 'material') panel.innerHTML = topic.material || '<p>Sin material asociado.</p>';
    else if (currentTab === 'preguntas') renderQuiz(panel, topic.preguntas);
}

function renderQuiz(panel, preguntas) {
    if (quizState.idx >= preguntas.length) {
        const nota = ((quizState.score / preguntas.length) * 10).toFixed(2);
        const stName = document.getElementById('stName')?.value || 'Estudiante';
        const stGroup = document.getElementById('stGroup')?.value || 'Sin grupo';
        panel.innerHTML = `
            <h2>📊 Informe de Autoevaluación</h2>
            <p style="color:#64748b;"><strong>Alumno/a:</strong> ${stName} | <strong>Grupo:</strong> ${stGroup}</p>
            <div class="report-summary">
                <div class="stat-card"><div class="num">${nota} / 10</div><div>Calificación</div></div>
                <div class="stat-card"><div class="num">${quizState.score} / ${preguntas.length}</div><div>Aciertos</div></div>
                <div class="stat-card"><div class="num" style="color:#991b1b;">${quizState.trapsFailed}</div><div>Trampas Falladas</div></div>
            </div>
            ${quizState.log.map(item => `
                <div class="review-row ${item.isOk ? 'ok' : 'fail'}">
                    ${item.trap && !item.isOk ? '<span class="trap-pill">⚠️ Error Crítico</span><br>' : ''}
                    <strong>${item.q}</strong>
                    <p style="margin:0.4rem 0; font-size:0.92rem;">Tu respuesta: <em>${item.chosenText}</em></p>
                    <p style="font-size:0.9rem; color:#334155;">💡 ${item.exp}</p>
                </div>
            `).join('')}
            <div class="no-print">
                <button class="btn-action" onclick="window.print()">🖨️ Imprimir / PDF</button>
                <button class="btn-action" style="background:#475569;" onclick="selectTab('preguntas')">🔄 Repetir Test</button>
            </div>
        `;
        return;
    }
    const qObj = preguntas[quizState.idx];
    panel.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
            <span style="font-weight:700; color:var(--primary);">Pregunta ${quizState.idx + 1} de ${preguntas.length}</span>
            ${qObj.trap ? '<span class="trap-pill">🎯 Alta Discriminación</span>' : ''}
        </div>
        <h3 style="margin-top:0;">${qObj.q}</h3>
        <div id="optsBox" style="margin-top:1.2rem;">${qObj.opts.map((opt, i) => `<button class="option-btn" onclick="answerQuiz(${i})">${opt}</button>`).join('')}</div>
        <div id="quizFeedback"></div>
    `;
}
function answerQuiz(chosenIdx) {
    const qObj = window.ASIGNATURA[currentTopic].preguntas[quizState.idx];
    document.querySelectorAll('#optsBox .option-btn').forEach((b, i) => {
        b.disabled = true;
        if (i === qObj.ok) b.classList.add('correct-ans');
        else if (i === chosenIdx) b.classList.add('wrong-ans');
    });
    const isOk = chosenIdx === qObj.ok;
    if (isOk) quizState.score++;
    else if (qObj.trap) quizState.trapsFailed++;
    quizState.log.push({ q: qObj.q, chosenText: qObj.opts[chosenIdx], isOk, trap: qObj.trap, exp: qObj.exp });
    document.getElementById('quizFeedback').innerHTML = `
        <div class="feedback-card ${isOk ? 'ok' : 'fail'}">
            ${!isOk && qObj.trap ? `<span class="trap-pill">⚠️ Alerta Clínica</span><p style="margin-bottom:0.4rem;"><strong>${qObj.trapMsg}</strong></p>` : ''}
            <p><strong>${isOk ? '✅ ¡Correcto!' : '❌ Incorrecto:'}</strong> ${qObj.exp}</p>
        </div>
        <button class="btn-action" onclick="quizState.idx++; renderPanel();">${quizState.idx + 1 < window.ASIGNATURA[currentTopic].preguntas.length ? 'Siguiente Pregunta ➡️' : '📊 Ver Informe Final'}</button>
    `;
}

const RETOS_CONSULTA = [
    {
        escala: "Morisky-Green (Adherencia)",
        paciente: "<strong>Lucía, 46a (LES):</strong> 'Cuando me noto bien de las articulaciones dejo de tomar la Hidroxicloroquina unos días, y a veces se me olvida la toma de la noche.'",
        items: ["1. ¿Olvida tomar medicación?", "2. ¿NO la toma a sus horas?", "3. ¿La deja si se encuentra bien?", "4. ¿La deja si le sienta mal?"],
        correctos: new Array(0, 2),
        nanda: "<strong>NANDA Gestión ineficaz de la salud</strong> → <em>NIC</em> Enseñanza: medicamentos prescritos."
    },
    {
        escala: "Escala de Downton (Caídas)",
        paciente: "<strong>Manuel, 76a (Osteoporosis + HTA):</strong> 'Tropecé en casa el mes pasado. Toma Enalapril y Lorazepam. Usa bastón y tiene cataratas sin operar.'",
        items: ["Caídas previas", "Fármacos riesgo (sedantes/hipotensores)", "Déficit sensorial / MMII", "Estado mental confuso", "Deambulación insegura / con ayuda"],
        correctos: new Array(0, 1, 2, 4),
        nanda: "<strong>NANDA Riesgo de caídas (4 pts ≥ 3)</strong> → <em>NIC</em> Prevención de caídas."
    },
    {
        escala: "Morisky-Green (Adherencia)",
        paciente: "<strong>Pedro, 58a (AR):</strong> 'Los martes que me toca el Metotrexato me da náuseas, así que muchas semanas me lo salto para no pasar mal día.'",
        items: ["1. ¿Olvida tomar medicación?", "2. ¿NO la toma a sus horas?", "3. ¿La deja si se encuentra bien?", "4. ¿La deja si le sienta mal?"],
        correctos: new Array(3),
        nanda: "<strong>NANDA Gestión ineficaz de la salud</strong> → <em>NIC</em> Manejo de la medicación (revisar Ácido Fólico y vía SC)."
    },
    {
        escala: "Escala de Downton (Caídas)",
        paciente: "<strong>Carmen, 68a (Artrosis rodilla):</strong> 'Nunca me he caído, veo y oigo bien, estoy lúcida y camino sin bastón, aunque tomo Paracetamol si me duele.'",
        items: ["Caídas previas", "Fármacos riesgo (sedantes/hipotensores)", "Déficit sensorial / MMII", "Estado mental confuso", "Deambulación insegura / con ayuda"],
        correctos: new Array(),
        nanda: "<strong>Riesgo bajo (0 pts &lt; 3)</strong> → <em>NIC</em> Enseñanza: ejercicio prescrito."
    }
];
let retoIdx = 0;
let retoStreak = 0;

function loadReto() {
    const r = RETOS_CONSULTA[retoIdx];
    const pBox = document.getElementById('retoPatientBox');
    const fBox = document.getElementById('retoFormBox');
    if (!pBox || !fBox) return;
    pBox.innerHTML = `<span style="color:var(--primary); font-weight:700; display:block; margin-bottom:0.2rem;">Escala: ${r.escala}</span>${r.paciente}`;
    fBox.innerHTML = r.items.map((txt, i) => `<label style="display:block; font-size:0.74rem; margin-bottom:0.22rem; cursor:pointer;"><input type="checkbox" class="reto-chk" value="${i}"> ${txt}</label>`).join('');
    document.getElementById('retoRes').innerHTML = '';
    document.getElementById('btnCheckReto').style.display = 'block';
}

function checkReto() {
    const r = RETOS_CONSULTA[retoIdx];
    const marcados = Array.from(document.querySelectorAll('.reto-chk:checked')).map(c => parseInt(c.value));
    const ok = marcados.length === r.correctos.length && marcados.every(v => r.correctos.includes(v));
    const out = document.getElementById('retoRes');
    if (ok) {
        retoStreak++;
        document.getElementById('retoStreak').innerText = `Racha: ${retoStreak}`;
        out.innerHTML = `<div style="background:#d1fae5; color:#064e3b; padding:0.45rem; border-radius:6px; border-left:3px solid #10b981;"><strong>✅ ¡Valoración exacta!</strong><br>${r.nanda}<button type="button" onclick="nextReto()" class="btn-action" style="width:100%; padding:0.3rem; margin-top:0.4rem; font-size:0.75rem;">Siguiente Paciente ➡️</button></div>`;
        document.getElementById('btnCheckReto').style.display = 'none';
    } else {
        retoStreak = 0;
        document.getElementById('retoStreak').innerText = `Racha: 0`;
        out.innerHTML = `<div style="background:#fee2e2; color:#7f1d1d; padding:0.45rem; border-radius:6px; border-left:3px solid #ef4444;"><strong>❌ Revisa los ítems del relato.</strong> Debes marcar ${r.correctos.length} ítem(s) exacto(s).</div>`;
    }
}

function nextReto() {
    retoIdx = (retoIdx + 1) % RETOS_CONSULTA.length;
    loadReto();
}

function calcHCQ() {
    const peso = parseFloat(document.getElementById('hcqPeso').value);
    const dosis = parseFloat(document.getElementById('hcqDosis').value);
    const out = document.getElementById('hcqRes');
    if (!peso || !dosis || peso <= 0) { out.innerHTML = `<span style="color:#b91c1c;">Introduce peso (kg).</span>`; return; }
    const ratio = (dosis / peso).toFixed(2);
    const maxSegura = Math.floor(peso * 5);
    out.innerHTML = ratio > 5.0
        ? `<div style="background:#fee2e2; color:#7f1d1d; padding:0.45rem; border-radius:6px; border-left:3px solid #ef4444;"><strong>⚠️ ${ratio} mg/kg/d (Sobredosis)</strong><br>Máx: <strong>${maxSegura} mg/d</strong>. Riesgo retina.</div>`
        : `<div style="background:#d1fae5; color:#064e3b; padding:0.45rem; border-radius:6px; border-left:3px solid #10b981;"><strong>✅ ${ratio} mg/kg/d (Segura)</strong><br>OCT + campimetría anual desde 5.º año.</div>`;
}

function evalCribado() {
    const checks = Array.from(document.querySelectorAll('.chk-bio:checked')).map(c => c.value);
    const out = document.getElementById('bioRes');
    if (checks.length === 0) {
        out.innerHTML = `<div style="background:#d1fae5; color:#064e3b; padding:0.45rem; border-radius:6px; border-left:3px solid #10b981;"><strong>✅ Apto para administración</strong><br>Sin contraindicaciones detectadas.</div>`;
        return;
    }
    let alertas = [];
    if (checks.includes('inf')) alertas.push("Diferir biológico/FAME hasta resolver infección.");
    if (checks.includes('vac')) alertas.push("Contraindicado tras vacuna viva (<4 sem).");
    if (checks.includes('cir')) alertas.push("Consultar suspensión perioperatoria.");
    if (checks.includes('aft')) alertas.push("Posible toxicidad MTX: revisar analítica y ácido fólico.");
    out.innerHTML = `<div style="background:#fee2e2; color:#7f1d1d; padding:0.45rem; border-radius:6px; border-left:3px solid #ef4444;"><strong>🛑 NO ADMINISTRAR / AVISAR</strong><br>• ${alertas.join('<br>• ')}</div>`;
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderApp);
else renderApp();
