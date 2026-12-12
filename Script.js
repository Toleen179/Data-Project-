let currentLang = 'ar';
const i18n = {
    ar: {
        appTitle: 'نظام إدارة الطوارئ والإسعاف الذكي', appSubtitle: 'Emergency Rescue Finder System • Multi-Governorate Network',
        autoSim: 'محاكاة تلقائية', stopSim: 'إيقاف المحاكاة', themeBtn: 'تبديل المظهر',
        statCritical: 'حالات طوارئ حرجة', statNormal: 'حالات عادية / مستقرة', statFleet: 'سيارات إسعاف جاهزة', statCompleted: 'حالات تم إنقاذها',
        tabOverview: '🗺️ غرفة العمليات والخريطة', tabFleet: '🚑 أسطول الإسعاف', tabHistory: '📋 سجل الحالات', resetRoads: '🔄 تصفير الزحام',
        legHospital: 'مستشفى (Hospital)', legDistrict: 'حي / منطقة (District)', legShortest: 'أقصر مسار (Dijkstra)', legTraffic: 'زحمة (اضغطي على الطريق)', legBlocked: 'طريق مغلق',
        newReportTitle: 'تسجيل بلاغ طوارئ جديد', lblPatient: 'اسم الحالة / المريض', lblLocation: 'المنطقة / الحي', lblSeverity: 'درجة الخطورة (الأولوية)',
        btnAddCase: '➕ إضافة لطابور الأولوية', pqTitle: 'طابور الأولوية المباشر', btnDispatch: '🚑 إرسال إسعاف للأعلى أولوية', btnDispatchRow: '🚑 إخراج إسعاف',
        fleetTitle: 'أسطول الإسعاف', btnAddAmb: '➕ إضافة وحدة إسعاف', historyTitle: 'سجل الحالات التي تم إنقاذها',
        fleetDesc: 'السيارة الموجودة في مقدمة الطابور تخرج فوراً عند الإرسال وتبقى غير متاحة طوال مدة الوصول بالدقائق الحقيقية، ثم تعود لنهاية الطابور.',
        sev1: 'حرجة جداً', sev2: 'متوسطة', sev3: 'عادية', ready: 'تجهيز للإخراج', standby: 'في الانتظار', dispatched: 'تم الخروج • مش متاح', minutes: 'دقيقة', mapPrefix: 'خريطة '
    },
    en: {
        appTitle: 'Emergency Rescue Finder System', appSubtitle: 'Smart Dispatch Network • C# Data Structures UI',
        autoSim: 'Auto Simulation', stopSim: 'Stop Simulation', themeBtn: 'Switch Theme',
        statCritical: 'Critical Emergency Cases', statNormal: 'Normal / Stable Cases', statFleet: 'Ready Ambulances', statCompleted: 'Rescued Cases',
        tabOverview: '🗺️ Command Map & Dispatch', tabFleet: '🚑 Ambulance Fleet', tabHistory: '📋 Case History', resetRoads: '🔄 Reset Traffic',
        legHospital: 'Hospital Node', legDistrict: 'District / Area Node', legShortest: 'Shortest Path (Dijkstra)', legTraffic: 'Heavy Traffic (Click Road)', legBlocked: 'Blocked Road',
        newReportTitle: 'Register New Emergency', lblPatient: 'Patient / Case Name', lblLocation: 'District / Area', lblSeverity: 'Severity Level (Priority)',
        btnAddCase: '➕ Enqueue in Priority Queue', pqTitle: 'Live Priority Queue', btnDispatch: '🚑 Dispatch Highest Priority', btnDispatchRow: '🚑 Dispatch',
        fleetTitle: 'Ambulance Queue', btnAddAmb: '➕ Add Ambulance Unit', historyTitle: 'Processed Case History',
        fleetDesc: 'The unit at the Front dispatches immediately and stays unavailable for the full route duration in real minutes before returning to Rear.',
        sev1: 'Critical', sev2: 'Medium', sev3: 'Normal', ready: 'Prepared', standby: 'Standby', dispatched: 'Dispatched • Unavailable', minutes: 'min', mapPrefix: 'Map of '
    }
};

const buildGov = (nameAr, nameEn, prefix, ambLabel, rawNodes, rawEdges, rawQueue) => ({
    nameAr, nameEn,
    nodes: rawNodes.map(([id, ar, en, type, x, y]) => ({ id, ar, en, type, x, y })),
    edges: rawEdges.map(([from, to, weight]) => ({ from, to, weight, state: 'normal' })),
    ambulances: [1, 2, 3].slice(0, prefix === 'GIZ' ? 2 : 3).map(i => ({ id: `${prefix}-0${i}`, callSign: `إسعاف ${ambLabel} 0${i}` })),
    queue: rawQueue.map(([id, patient, phone, bloodType, locationId, severity], idx) => ({ id, patient, phone, bloodType, locationId, severity, seq: idx + 1 }))
});

const governoratesData = {
    cairo: buildGov('القاهرة', 'Cairo', 'CAI', 'القاهرة',
        [['H1', 'مستشفى القصر العيني', 'Kasr Al-Ainy Hospital', 'hospital', 110, 180], ['H2', 'مستشفى عين شمس التخصصي', 'Ain Shams Specialized', 'hospital', 470, 85], ['H3', 'مستشفى مدينة نصر التخصصي', 'Nasr City Hospital', 'hospital', 485, 270], ['N1', 'وسط البلد / التحرير', 'Downtown / Tahrir', 'district', 245, 165], ['N2', 'مصر الجديدة', 'Heliopolis', 'district', 380, 120], ['N3', 'مدينة نصر', 'Nasr City', 'district', 375, 245], ['N4', 'المعادي', 'Maadi', 'district', 185, 335], ['N5', 'التجمع الخامس', 'Fifth Settlement', 'district', 510, 355]],
        [['H1', 'N1', 4], ['H1', 'N4', 6], ['N1', 'N2', 5], ['N1', 'N3', 6], ['N2', 'H2', 3], ['N2', 'N3', 4], ['N3', 'H3', 3], ['N3', 'N4', 7], ['H3', 'N5', 5], ['N4', 'N5', 8]],
        [['EMG-101', 'أحمد كمال', '01011223344', 'O+', 'N3', 1], ['EMG-102', 'سلمى حسن', '01122334455', 'A+', 'N4', 3]]),
    giza: buildGov('الجيزة', 'Giza', 'GIZ', 'الجيزة',
        [['H1', 'مستشفى أم المصريين', 'Om El-Masryeen Hosp.', 'hospital', 290, 230], ['H2', 'مستشفى الشيخ زايد التخصصي', 'Sheikh Zayed Specialized', 'hospital', 100, 100], ['H3', 'مستشفى 6 أكتوبر الجامعي', '6th October Univ. Hosp.', 'hospital', 115, 315], ['N1', 'الدقي والمهندسين', 'Dokki & Mohandessin', 'district', 430, 120], ['N2', 'الهرم وفيصل', 'Haram & Faisal', 'district', 350, 310], ['N3', 'الشيخ زايد', 'Sheikh Zayed', 'district', 215, 125], ['N4', '6 أكتوبر', '6th of October', 'district', 205, 265], ['N5', 'البدرشين', 'El-Badrashein', 'district', 485, 340]],
        [['H2', 'N3', 3], ['N3', 'N1', 6], ['N3', 'N4', 4], ['H3', 'N4', 3], ['N4', 'N2', 5], ['N1', 'H1', 4], ['H1', 'N2', 3], ['N2', 'N5', 7]],
        [['EMG-201', 'محمود طارق', '01233445566', 'B+', 'N2', 1]]),
    dakahlia: buildGov('الدقهلية', 'Dakahlia', 'DAK', 'الدقهلية',
        [['H1', 'مستشفى المنصورة الجامعي', 'Mansoura Univ. Hospital', 'hospital', 260, 170], ['H2', 'مستشفى طلخا المركزي', 'Talkha Central Hospital', 'hospital', 155, 115], ['H3', 'مستشفى ميت غمر العام', 'Mit Ghamr General Hosp.', 'hospital', 280, 345], ['N1', 'حي الجامعة (المنصورة)', 'University Dist. (Mansoura)', 'district', 350, 130], ['N2', 'المنصورة الجديدة', 'New Mansoura', 'district', 95, 230], ['N3', 'دكرنس', 'Dekernes', 'district', 470, 165], ['N4', 'السنبلاوين', 'El-Sinbellawein', 'district', 410, 280]],
        [['H2', 'H1', 3], ['H2', 'N2', 7], ['H1', 'N1', 2], ['N1', 'N3', 5], ['H1', 'N4', 5], ['N4', 'H3', 5], ['N3', 'N4', 4]],
        [['EMG-301', 'يوسف السيد', '01544556677', 'O-', 'N2', 1], ['EMG-302', 'مريم هاني', '01055667788', 'AB+', 'N1', 3]]),
    alex: buildGov('الإسكندرية', 'Alexandria', 'ALX', 'إسكندرية',
        [['H1', 'المستشفى الرئيسي الجامعي (الميري)', 'Alex Main Univ. Hospital', 'hospital', 230, 210], ['H2', 'مستشفى شرق المدينة', 'Sharq El-Madina Hosp.', 'hospital', 430, 120], ['H3', 'مستشفى العامرية العام', 'Amreya General Hosp.', 'hospital', 95, 320], ['N1', 'محطة الرمل', 'Raml Station', 'district', 210, 120], ['N2', 'سموحة وسيدي جابر', 'Smouha & Sidi Gaber', 'district', 325, 175], ['N3', 'المنتزه والمعمورة', 'Montaza & Maamoura', 'district', 515, 80], ['N4', 'العجمي', 'Agami', 'district', 115, 210]],
        [['N1', 'H1', 3], ['N1', 'N2', 4], ['H1', 'N2', 3], ['N2', 'H2', 4], ['H2', 'N3', 4], ['H1', 'N4', 6], ['N4', 'H3', 5]],
        [['EMG-401', 'نورهان سامي', '01266778899', 'A-', 'N3', 2]]),
    damietta: buildGov('دمياط ودمياط الجديدة', 'Damietta & New Damietta', 'DAM', 'دمياط',
        [['H1', 'مستشفى دمياط التخصصي', 'Damietta Specialized Hosp.', 'hospital', 390, 120], ['H2', 'مستشفى الأزهر الجامعي (دمياط الجديدة)', 'Al-Azhar Univ. Hosp. (New Damietta)', 'hospital', 145, 215], ['H3', 'مستشفى كفر سعد المركزي', 'Kafr Saad Central Hosp.', 'hospital', 350, 330], ['N1', 'دمياط الجديدة (الحي الأول والثاني)', 'New Damietta (1st & 2nd Dist.)', 'district', 195, 120], ['N2', 'الحي الثالث والرابع (دمياط الجديدة)', '3rd & 4th Districts (New Damietta)', 'district', 255, 195], ['N3', 'الحي المتميز والجامعة (دمياط الجديدة)', 'Distinguished & Univ. Zone', 'district', 120, 315], ['N4', 'شارع البحر', 'El-Bahr Street', 'district', 310, 95], ['N5', 'رأس البر', 'Ras El-Bar', 'district', 485, 80], ['N6', 'وسط دمياط', 'Downtown Damietta', 'district', 385, 225], ['N7', 'فارسكور', 'Faraskour', 'district', 495, 295]],
        [['N1', 'H2', 3], ['N1', 'N2', 2], ['N1', 'N4', 4], ['N2', 'H2', 3], ['N2', 'N3', 4], ['H2', 'N3', 3], ['N4', 'H1', 3], ['N4', 'N5', 4], ['H1', 'N5', 4], ['H1', 'N6', 2], ['N2', 'N6', 5], ['N6', 'H3', 4], ['N6', 'N7', 5], ['H3', 'N7', 4]],
        [['EMG-501', 'آية محمد', '01077889900', 'O+', 'N2', 1], ['EMG-502', 'رامي عادل', '01188990011', 'B-', 'N4', 3]])
};
governoratesData.damietta.ambulances[0].callSign = 'إسعاف دمياط الجديدة 01';

let currentGovKey = 'damietta', caseCounter = 700, activeShortestPath = [], simInterval = null, activeDispatches = [], orOrders = [], arrivalHideTimer = null;
let linkedListHistory = [{ id: 'EMG-099', patient: 'كريم عادل', phone: '01099887766', bloodType: 'O+', govAr: 'القاهرة', govEn: 'Cairo', severity: 1, hospital: 'مستشفى القصر العيني', ambulance: 'إسعاف القاهرة 01', eta: 4, time: '10:30 PM' }];

const getCurrentGov = () => governoratesData[currentGovKey];
const getGovActiveDispatches = (govKey = currentGovKey) => activeDispatches.filter(d => d.govKey === govKey);
const getNodeLabel = n => currentLang === 'ar' ? n.ar : n.en;
const formatMinutes = m => `${m} ${i18n[currentLang].minutes}`;
const getOrderedPriorityQueue = () => [...getCurrentGov().queue].sort((a, b) => a.severity - b.severity || a.seq - b.seq);
const svgEl = (tag, attrs = {}) => { const el = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); return el; };

function showArrivalMessage(msg) {
    const box = document.getElementById('arrivalMessageBox');
    if (!box) return;
    box.textContent = msg;
    box.style.display = 'block';
    clearTimeout(arrivalHideTimer);
    arrivalHideTimer = setTimeout(() => { box.style.display = 'none'; }, 6000);
}

// --- Operating Room Orders ---
function renderOperatingRoomOrders() {
    const listEl = document.getElementById('orOrdersList');
    const orders = orOrders.filter(o => o.govKey === currentGovKey && o.status === 'preparing');
    document.getElementById('orOrdersBadge').textContent = orders.length;
    listEl.innerHTML = orders.map(o => `
        <div class="or-order-item ${o.isCritical ? 'or-critical' : ''}">
            <div class="or-order-top">
                <div><strong>🏥 ${o.hospital}</strong> • المريض: <strong>${o.patient}</strong> (${o.caseId})</div>
                <span class="blood-alert-tag">🩸 فصيلة الدم: ${o.bloodType}</span>
            </div>
            <div style="font-size:0.83rem;">${o.note}</div>
            <div style="font-size:0.78rem; color:var(--text-secondary); display:flex; justify-content:space-between; flex-wrap:wrap;">
                <span>🚑 بواسطة: ${o.ambulance}</span>
                <span style="color:#f59e0b; font-weight:700;">⏳ جاري التجهيز (وصول الإسعاف خلال ${formatMinutes(o.remainingEta)})</span>
            </div>
        </div>`).join('');
}

// --- Dijkstra Algorithm ---
const getEdgeCost = e => e.state === 'blocked' ? Infinity : (e.state === 'traffic' ? e.weight * 2 : e.weight);

function runDijkstra(startId, targetId) {
    const gov = getCurrentGov(), dist = Object.fromEntries(gov.nodes.map(n => [n.id, Infinity])), prev = {}, visited = new Set();
    dist[startId] = 0;

    while (visited.size < gov.nodes.length) {
        let u = null, best = Infinity;
        for (const id in dist) if (!visited.has(id) && dist[id] < best) { best = dist[id]; u = id; }
        if (!u || u === targetId) break;
        visited.add(u);

        gov.edges.forEach(e => {
            const v = e.from === u ? e.to : (e.to === u ? e.from : null);
            const cost = getEdgeCost(e);
            if (v && !visited.has(v) && cost !== Infinity && dist[u] + cost < dist[v]) {
                dist[v] = dist[u] + cost;
                prev[v] = u;
            }
        });
    }
    if (dist[targetId] === Infinity) return { path: [], cost: Infinity };
    const path = [];
    for (let s = targetId; s; s = prev[s]) path.unshift(s);
    return { path, cost: dist[targetId] };
}

function findNearestHospitalRoute(targetId) {
    const hospitals = getCurrentGov().nodes.filter(n => n.type === 'hospital');
    return hospitals.reduce((best, h) => {
        const res = runDijkstra(h.id, targetId);
        return res.cost < best.cost ? { hospital: h, path: res.path, cost: res.cost } : best;
    }, { hospital: hospitals[0], path: [], cost: Infinity });
}

// --- Map ---
function renderMap() {
    const gov = getCurrentGov(), svg = document.getElementById('cityMap');
    svg.innerHTML = '';
    document.getElementById('currentGovTitle').textContent = `${i18n[currentLang].mapPrefix}${currentLang === 'ar' ? gov.nameAr : gov.nameEn}`;

    gov.edges.forEach(edge => {
        const n1 = gov.nodes.find(n => n.id === edge.from), n2 = gov.nodes.find(n => n.id === edge.to);
        const isShortest = activeShortestPath.some((id, i) => i < activeShortestPath.length - 1 &&
            ((activeShortestPath[i] === edge.from && activeShortestPath[i + 1] === edge.to) || (activeShortestPath[i] === edge.to && activeShortestPath[i + 1] === edge.from)));

        const line = svgEl('line', { x1: n1.x, y1: n1.y, x2: n2.x, y2: n2.y, class: `road-line ${edge.state !== 'normal' ? edge.state : ''} ${isShortest ? 'shortest-path' : ''}` });
        line.onclick = () => { const s = ['normal', 'traffic', 'blocked']; edge.state = s[(s.indexOf(edge.state) + 1) % 3]; refreshRoute(); };
        svg.appendChild(line);

        const mx = (n1.x + n2.x) / 2, my = (n1.y + n2.y) / 2;
        svg.appendChild(svgEl('rect', { x: mx - 15, y: my - 10, width: 30, height: 20, rx: 6, class: 'road-weight-bg' }));
        const txt = svgEl('text', { x: mx, y: my, class: 'road-weight-text' });
        txt.textContent = edge.state === 'blocked' ? '✖' : `${getEdgeCost(edge)}m`;
        svg.appendChild(txt);
    });

    gov.nodes.forEach(node => {
        const isHosp = node.type === 'hospital', g = svgEl('g', { class: 'node-circle' });
        g.onclick = () => previewRouteTo(node.id);
        g.appendChild(svgEl('circle', { cx: node.x, cy: node.y, r: isHosp ? 18 : 13, fill: isHosp ? '#ec4899' : '#f472b6', stroke: '#fff', 'stroke-width': '2.5' }));
        const icon = svgEl('text', { x: node.x, y: node.y + 4, 'text-anchor': 'middle', 'font-size': isHosp ? '14' : '11' });
        icon.textContent = isHosp ? '🏥' : '📍';
        const label = svgEl('text', { x: node.x, y: node.y + 31, class: 'node-label' });
        label.textContent = getNodeLabel(node);
        g.append(icon, label);
        svg.appendChild(g);
    });

    getGovActiveDispatches().forEach((d, i) => {
        const step = Math.min(d.path.length - 1, Math.floor(((d.eta - d.remainingEta) / Math.max(1, d.eta)) * Math.max(1, d.path.length - 1)));
        const node = gov.nodes.find(n => n.id === d.path[step]);
        if (node) {
            const amb = svgEl('text', { x: node.x + i * 16, y: node.y - 22, 'text-anchor': 'middle', 'font-size': '22' });
            amb.textContent = '🚑';
            svg.appendChild(amb);
        }
    });
}

function updateRouteBanner(path, cost) {
    const gov = getCurrentGov(), banner = document.getElementById('routeBanner'), routeText = document.getElementById('routeText'), routeEta = document.getElementById('routeEta');
    if (cost === Infinity) {
        activeShortestPath = [];
        banner.classList.add('alert');
        routeText.textContent = currentLang === 'ar' ? '⚠️ جميع الطرق المؤدية لهذا الموقع مغلقة حالياً!' : '⚠️ All roads to this location are currently blocked!';
        routeEta.textContent = '∞';
        return;
    }
    activeShortestPath = path;
    banner.classList.remove('alert');
    routeText.textContent = `${currentLang === 'ar' ? 'أقصر مسار:' : 'Shortest Path:'} ${path.map(id => getNodeLabel(gov.nodes.find(x => x.id === id))).join(' ➔ ')}`;
    routeEta.textContent = formatMinutes(cost);
}

function previewRouteTo(id) { const r = findNearestHospitalRoute(id); updateRouteBanner(r.path, r.cost); renderMap(); }
function refreshRoute() { const top = getOrderedPriorityQueue()[0]; top ? previewRouteTo(top.locationId) : renderMap(); }
function resetRoads() { getCurrentGov().edges.forEach(e => e.state = 'normal'); refreshRoute(); }

// --- Queue & Dispatch ---
function addNewCase() {
    const gov = getCurrentGov(), nameEl = document.getElementById('patientInput'), phoneEl = document.getElementById('phoneInput'), locId = document.getElementById('locationSelect').value;
    caseCounter++;
    gov.queue.push({
        id: `EMG-${caseCounter}`,
        patient: nameEl.value.trim() || (currentLang === 'ar' ? `حالة طارئة #${caseCounter}` : `Emergency #${caseCounter}`),
        phone: phoneEl.value.trim() || (currentLang === 'ar' ? 'غير مسجل' : 'N/A'),
        bloodType: document.getElementById('bloodSelect').value || 'O+',
        locationId: locId,
        severity: parseInt(document.getElementById('severitySelect').value, 10),
        seq: caseCounter
    });
    nameEl.value = phoneEl.value = '';
    renderAll();
    previewRouteTo(locId);
}

function dispatchCaseById(caseId = null) {
    const gov = getCurrentGov(), ordered = getOrderedPriorityQueue();
    if (!ordered.length || !gov.ambulances.length) return;

    const target = (caseId && ordered.find(c => c.id === caseId)) || ordered[0];
    gov.queue = gov.queue.filter(c => c.id !== target.id);
    const amb = gov.ambulances.shift();
    const route = findNearestHospitalRoute(target.locationId);
    const path = route.path.length ? route.path : [target.locationId];
    const eta = route.cost === Infinity ? 1 : Math.max(1, route.cost);
    const hospName = route.hospital ? getNodeLabel(route.hospital) : (currentLang === 'ar' ? 'أقرب مستشفى' : 'Nearest Hospital');

    updateRouteBanner(path, eta);

    const disp = {
        govKey: currentGovKey, caseItem: target, ambulance: amb, hospital: route.hospital, path, eta, remainingEta: eta,
        targetLocName: getNodeLabel(gov.nodes.find(n => n.id === target.locationId))
    };
    const order = {
        id: `OR-${target.id}`, govKey: currentGovKey, caseId: target.id, patient: target.patient, bloodType: target.bloodType,
        isCritical: target.severity === 1, hospital: hospName, ambulance: amb.callSign, remainingEta: eta, status: 'preparing',
        note: target.severity === 1 ? `🚨 حالة حرجة: تجهيز فوري لغرفة العمليات وتحضير أكياس دم (${target.bloodType}) قبل وصول المريض!` : `تجهيز غرفة العمليات لاستقبال الحالة مع تأكيد فصيلة الدم (${target.bloodType}).`
    };
    orOrders.unshift(order);

    disp.timerId = setInterval(() => {
        if (disp.remainingEta > 1) {
            disp.remainingEta--; order.remainingEta = disp.remainingEta;
            renderMap(); renderAmbulanceQueue(); renderOperatingRoomOrders(); updateDispatchStatus();
            return;
        }
        clearInterval(disp.timerId);
        orOrders = orOrders.filter(o => o.id !== order.id);
        activeDispatches = activeDispatches.filter(d => d !== disp);
        const tGov = governoratesData[disp.govKey];
        tGov.ambulances.push(amb);

        linkedListHistory.unshift({
            id: target.id, patient: target.patient, phone: target.phone, bloodType: target.bloodType,
            govAr: tGov.nameAr, govEn: tGov.nameEn, severity: target.severity, hospital: hospName, ambulance: amb.callSign,
            eta, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        renderAll();
        syncRescuedCasesToJson(linkedListHistory);
        showArrivalMessage(`✅ تم وصول المريض (${target.patient} • 🩸 ${target.bloodType}) إلى ${hospName} ودخل غرفة العمليات، وتم تسجيله في حالات تم إنقاذها.`);
    }, 60000);

    activeDispatches.push(disp);
    renderAll();
}

const dispatchHighestPriority = () => dispatchCaseById(null);

function updateDispatchStatus() {
    const statusEl = document.getElementById('liveDispatchStatus'), gov = getCurrentGov(), ordered = getOrderedPriorityQueue(), active = getGovActiveDispatches();
    document.getElementById('dispatchBtn').disabled = !ordered.length || !gov.ambulances.length;
    const nextTxt = ordered[0] ? (currentLang === 'ar' ? ` • الحالة المجهزة التالية: ${ordered[0].patient}` : ` • Next prepared: ${ordered[0].patient}`) : '';

    if (!active.length) {
        statusEl.textContent = ordered.length
            ? (currentLang === 'ar' ? `✅ جاهز للإرسال: الحالة المجهزة (${ordered[0].patient}) • الحالات في الطابور: ${ordered.length}` : `✅ Ready: Prepared case (${ordered[0].patient}) • Queued: ${ordered.length}`)
            : (currentLang === 'ar' ? 'ℹ️ لا توجد حالات منتظرة في الطابور حالياً.' : 'ℹ️ No pending cases in queue right now.');
        return;
    }
    statusEl.textContent = active.map(d => currentLang === 'ar'
        ? `🚑 ${d.ambulance.callSign} تم الخروج إلى (${d.caseItem.patient} • 🩸 ${d.caseItem.bloodType}) • مش متاح • المدة: ${formatMinutes(d.eta)} • لسا قد إيه: ${formatMinutes(d.remainingEta)} • تم إرسال أمر لغرفة العمليات`
        : `🚑 ${d.ambulance.callSign} dispatched to (${d.caseItem.patient} • 🩸 ${d.caseItem.bloodType}) • Unavailable • ETA: ${formatMinutes(d.eta)} • Left: ${formatMinutes(d.remainingEta)} • OR order sent`
    ).join(' | ') + nextTxt;
}

function renderPriorityQueue() {
    const gov = getCurrentGov(), ordered = getOrderedPriorityQueue();
    document.getElementById('pqCountBadge').textContent = ordered.length;
    document.getElementById('priorityQueueList').innerHTML = ordered.map((item, idx) => `
        <div class="case-card sev-${item.severity}" style="cursor:pointer" onclick="previewRouteTo('${item.locationId}')">
            <div>
                <strong>${item.patient}</strong> <small style="color:var(--text-muted)">(${item.id})</small>
                ${idx === 0 ? `<span style="font-size:0.74rem; color:var(--pink-light); font-weight:700;">(${currentLang === 'ar' ? 'تجهيز للإخراج التالي' : 'Prepared Next'})</span>` : ''}
                <div style="font-size:0.8rem; color:var(--text-secondary);">📍 ${getNodeLabel(gov.nodes.find(n => n.id === item.locationId))} • 📞 ${item.phone} • 🩸 ${item.bloodType}</div>
            </div>
            <div class="case-actions" onclick="event.stopPropagation()">
                <button class="btn btn-success" ${!gov.ambulances.length ? 'disabled' : ''} onclick="dispatchCaseById('${item.id}')">${i18n[currentLang].btnDispatchRow}</button>
                <span class="severity-pill">${i18n[currentLang][`sev${item.severity}`]}</span>
            </div>
        </div>`).join('');
}

function addAmbulanceUnit() {
    const gov = getCurrentGov(), num = gov.ambulances.length + getGovActiveDispatches().length + 1;
    gov.ambulances.push({ id: `${currentGovKey.toUpperCase()}-0${num}`, callSign: currentLang === 'ar' ? `إسعاف ${gov.nameAr} 0${num}` : `Ambulance 0${num}` });
    renderAll();
}

function renderAmbulanceQueue() {
    const activeHtml = getGovActiveDispatches().map(d => `
        <div class="amb-card dispatched-card">
            <div style="font-size:1.8rem;">🚨</div><strong>${d.ambulance.callSign}</strong>
            <div style="font-size:0.75rem; color:var(--text-muted);">${d.ambulance.id}</div>
            <span class="amb-status dispatched">${i18n[currentLang].dispatched}</span>
            <div class="amb-mission-text">
                ${currentLang === 'ar' ? `الحالة: <strong>${d.caseItem.patient}</strong> (🩸 ${d.caseItem.bloodType})<br/>الوجهة: ${d.targetLocName}<br/>مدة المسار: <strong>${formatMinutes(d.eta)}</strong> • لسا قد إيه: <strong>${formatMinutes(d.remainingEta)}</strong>`
            : `Case: <strong>${d.caseItem.patient}</strong> (🩸 ${d.caseItem.bloodType})<br/>Destination: ${d.targetLocName}<br/>Route ETA: <strong>${formatMinutes(d.eta)}</strong> • Left: <strong>${formatMinutes(d.remainingEta)}</strong>`}
            </div>
        </div>`).join('');

    const standbyHtml = getCurrentGov().ambulances.map((a, i) => `
        <div class="amb-card ${i === 0 ? 'next-in-queue' : ''}">
            <div style="font-size:1.8rem;">🚑</div><strong>${a.callSign}</strong>
            <div style="font-size:0.75rem; color:var(--text-muted);">${a.id}</div>
            <span class="amb-status">${i === 0 ? i18n[currentLang].ready : i18n[currentLang].standby}</span>
        </div>`).join('');

    document.getElementById('ambulanceQueueContainer').innerHTML = activeHtml + standbyHtml;
}

function renderHistory() {
    const q = (document.getElementById('historySearch')?.value || '').toLowerCase();
    document.getElementById('linkedListContainer').innerHTML = linkedListHistory
        .filter(c => [c.patient, c.phone, c.bloodType, c.hospital, c.govAr, c.govEn, c.id].some(v => (v || '').toLowerCase().includes(q)))
        .map(item => `
            <div class="ll-node">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <strong>${item.patient}</strong>
                    <span style="width:10px; height:10px; border-radius:50%; background:${item.severity === 1 ? 'var(--red-emergency)' : 'var(--green-normal)'};"></span>
                </div>
                <div style="font-size:0.78rem; color:var(--text-secondary); margin-top:4px;">
                    📞 ${item.phone} • 🩸 <strong>${item.bloodType}</strong><br/>
                    🌍 <strong>${currentLang === 'ar' ? item.govAr : item.govEn}</strong> • 🏥 ${item.hospital}<br/>
                    🚑 ${item.ambulance} • ⏱️ ${item.eta}m • 🕒 ${item.time}
                </div>
            </div>`).join('');
}

// --- Controls & Storage ---
function changeGovernorate() {
    currentGovKey = document.getElementById('govSelect').value;
    populateLocations(); renderAll();
    const active = getGovActiveDispatches();
    if (active.length) { activeShortestPath = active[active.length - 1].path; renderMap(); }
    else refreshRoute();
}

function populateLocations() {
    document.getElementById('locationSelect').innerHTML = getCurrentGov().nodes.filter(n => n.type === 'district')
        .map(d => `<option value="${d.id}">${getNodeLabel(d)}</option>`).join('');
}

function toggleTheme() {
    document.body.classList.toggle('light-mode');
    document.getElementById('themeIcon').textContent = document.body.classList.contains('light-mode') ? '🌙' : '☀️';
}

function toggleLanguage() {
    currentLang = currentLang === 'ar' ? 'en' : 'ar';
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.getElementById('langLabel').textContent = currentLang === 'ar' ? 'English' : 'العربية';
    document.querySelectorAll('[data-i18n]').forEach(el => { if (i18n[currentLang][el.dataset.i18n]) el.textContent = i18n[currentLang][el.dataset.i18n]; });
    populateLocations(); renderAll(); refreshRoute();
}

function switchTab(tab, btn) {
    document.querySelectorAll('.tab-section, .tab-btn').forEach(el => el.classList.remove('active'));
    document.getElementById(`tab-${tab}`).classList.add('active');
    btn.classList.add('active');
}

function toggleSimulation() {
    const btn = document.getElementById('simBtn');
    if (simInterval) { clearInterval(simInterval); simInterval = null; btn.innerHTML = `<span>⚡</span> <span>${i18n[currentLang].autoSim}</span>`; return; }
    btn.innerHTML = `<span>⏹️</span> <span>${i18n[currentLang].stopSim}</span>`;
    simInterval = setInterval(() => {
        const gov = getCurrentGov(), districts = gov.nodes.filter(n => n.type === 'district'), node = districts[Math.floor(Math.random() * districts.length)];
        caseCounter++;
        gov.queue.push({ id: `EMG-${caseCounter}`, patient: currentLang === 'ar' ? `بلاغ آلي #${caseCounter}` : `Auto Alert #${caseCounter}`, phone: `010${Math.floor(10000000 + Math.random() * 89999999)}`, bloodType: ['O+', 'A+', 'B+', 'O-', 'AB+'][caseCounter % 5], locationId: node.id, severity: Math.random() > 0.5 ? 1 : 3, seq: caseCounter });
        renderAll(); previewRouteTo(node.id);
    }, 3500);
}

const STORAGE_KEY = 'emergency_rescue_saved_state_v1';
function saveSystemState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ currentGovKey, caseCounter, linkedListHistory, orOrders: orOrders.filter(o => o.status === 'preparing'), governoratesData })); } catch { }
}

function loadSystemState() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        if (!saved) return;
        if (governoratesData[saved.currentGovKey]) { currentGovKey = saved.currentGovKey; document.getElementById('govSelect').value = currentGovKey; }
        if (typeof saved.caseCounter === 'number') caseCounter = saved.caseCounter;
        if (Array.isArray(saved.linkedListHistory) && saved.linkedListHistory.length) linkedListHistory = saved.linkedListHistory;
        if (Array.isArray(saved.orOrders)) orOrders = saved.orOrders.filter(o => o.status === 'preparing');
        if (saved.governoratesData) Object.keys(saved.governoratesData).forEach(k => { if (governoratesData[k]?.queue) governoratesData[k].queue = saved.governoratesData[k].queue; });
    } catch { }
}

async function syncRescuedCasesToJson(list) {
    try { await fetch('/api/hospitals/rescued-cases', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(list) }); } catch { }
}

async function loadRescuedCasesFromJson() {
    try {
        const res = await fetch('/api/hospitals/rescued-cases');
        const data = res.ok ? await res.json() : null;
        if (Array.isArray(data) && data.length) { linkedListHistory = data; saveSystemState(); renderAll(); }
    } catch { }
}

function renderAll() {
    const gov = getCurrentGov();
    document.getElementById('criticalCount').textContent = gov.queue.filter(c => c.severity === 1).length;
    document.getElementById('normalCount').textContent = gov.queue.filter(c => c.severity >= 2).length;
    document.getElementById('fleetCount').textContent = gov.ambulances.length + getGovActiveDispatches().length;
    document.getElementById('historyCount').textContent = linkedListHistory.length;
    renderMap(); renderPriorityQueue(); renderAmbulanceQueue(); renderOperatingRoomOrders(); renderHistory(); updateDispatchStatus(); saveSystemState();
}

loadSystemState(); populateLocations(); renderAll(); loadRescuedCasesFromJson(); refreshRoute(); To(initialTop.locationId);