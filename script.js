(function(){
  "use strict";

  /* =====================================================
     HELPERS
  ===================================================== */
  function escapeHTML(str){
    return String(str ?? "")
      .replace(/&/g,"&amp;")
      .replace(/</g,"&lt;")
      .replace(/>/g,"&gt;")
      .replace(/"/g,"&quot;")
      .replace(/'/g,"&#39;");
  }

  function getInitials(name){
    return name.replace(/^Dr\.\s*/i,"").trim().split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase();
  }

  /* =====================================================
     DATA
  ===================================================== */
  const ICONS = {
    general: '<path d="M6 20v-3a4 4 0 014-4h4a4 4 0 014 4v3M12 4a4 4 0 100 8 4 4 0 000-8Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    heart: '<path d="M12 20s-7-4.35-9.3-8.9C1.2 7.8 3 4.5 6.4 4.2c1.9-.2 3.6.9 4.6 2.5 1-1.6 2.7-2.7 4.6-2.5 3.4.3 5.2 3.6 3.7 6.9C19 15.65 12 20 12 20Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    skin: '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.7"/><path d="M9 12h.01M12 9.5h.01M15 12h.01M10.5 15h3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    bone: '<path d="M7 17 17 7M6.2 6.2a1.8 1.8 0 112.6 2.6L7.6 10a1.8 1.8 0 11-2.6-2.6l1.2-1.2ZM15.2 15.2a1.8 1.8 0 112.6 2.6l-1.2 1.2a1.8 1.8 0 11-2.6-2.6l1.2-1.2Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    child: '<circle cx="12" cy="7" r="3" stroke="currentColor" stroke-width="1.7"/><path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    tooth: '<path d="M12 3c-2.5 0-4.5 1.4-4.5 3.7 0 1-.3 1.7-.6 2.6-.4 1.2-.9 2.7-.5 5.4.3 2 1 4.3 2.1 4.3.9 0 1-1.7 1.2-3 .2-1.1.5-2 1.3-2s1.1.9 1.3 2c.2 1.3.3 3 1.2 3 1.1 0 1.8-2.3 2.1-4.3.4-2.7-.1-4.2-.5-5.4-.3-.9-.6-1.6-.6-2.6C16.5 4.4 14.5 3 12 3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>'
  };

  const DEPARTMENTS = [
    { id:"general", name:"General Medicine", blurb:"Everyday health concerns, check-ups and referrals.", icon:ICONS.general,
      doctors:[
        {id:"d-kapoor", name:"Dr. Meera Kapoor", title:"Family Medicine · 12 yrs exp", tone:"tone-1"},
        {id:"d-ford", name:"Dr. Alan Ford", title:"Internal Medicine · 9 yrs exp", tone:"tone-3"}
      ]},
    { id:"cardiology", name:"Cardiology", blurb:"Heart health, blood pressure and cardiac screening.", icon:ICONS.heart,
      doctors:[
        {id:"d-nair", name:"Dr. Priya Nair", title:"Cardiologist · 14 yrs exp", tone:"tone-2"},
        {id:"d-reyes", name:"Dr. Thomas Reyes", title:"Interventional Cardiology · 11 yrs exp", tone:"tone-1"}
      ]},
    { id:"dermatology", name:"Dermatology", blurb:"Skin, hair and nail conditions.", icon:ICONS.skin,
      doctors:[
        {id:"d-iqbal", name:"Dr. Sana Iqbal", title:"Dermatologist · 8 yrs exp", tone:"tone-4"}
      ]},
    { id:"orthopedics", name:"Orthopedics", blurb:"Bones, joints and sports injuries.", icon:ICONS.bone,
      doctors:[
        {id:"d-osei", name:"Dr. Kevin Osei", title:"Orthopedic Surgeon · 15 yrs exp", tone:"tone-3"},
        {id:"d-hartmann", name:"Dr. Lena Hartmann", title:"Sports Medicine · 10 yrs exp", tone:"tone-2"}
      ]},
    { id:"pediatrics", name:"Pediatrics", blurb:"Care for infants, children and teens.", icon:ICONS.child,
      doctors:[
        {id:"d-sharma", name:"Dr. Ravi Sharma", title:"Pediatrician · 13 yrs exp", tone:"tone-1"}
      ]},
    { id:"dental", name:"Dental Care", blurb:"Check-ups, cleaning and orthodontics.", icon:ICONS.tooth,
      doctors:[
        {id:"d-chen", name:"Dr. Wei Chen", title:"Dentist · 9 yrs exp", tone:"tone-4"},
        {id:"d-bello", name:"Dr. Aisha Bello", title:"Orthodontist · 11 yrs exp", tone:"tone-2"}
      ]}
  ];

  const REASON_SUGGESTIONS = [
    "Routine check-up",
    "Follow-up visit",
    "New symptoms",
    "Prescription review"
  ];

  const DEPT_BY_ID = Object.fromEntries(DEPARTMENTS.map(d=>[d.id,d]));
  function findDoctor(id){
    for(const dept of DEPARTMENTS){
      const doc = dept.doctors.find(d=>d.id===id);
      if(doc) return {doctor:doc, dept};
    }
    return null;
  }

  const WORK_START = 9, WORK_END = 17;
  const LUNCH_START = 13, LUNCH_END = 14;
  const SLOT_MIN = 30;

  /* =====================================================
     DATE HELPERS
  ===================================================== */
  const DAY_NAMES = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  function toDateStr(d){
    return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  }
  function fromDateStr(s){
    const [y,m,d] = s.split("-").map(Number);
    return new Date(y, m-1, d);
  }
  function isWeekend(d){ const day = d.getDay(); return day===0 || day===6; }

  function nextAvailableDates(count){
    const out = [];
    let d = new Date();
    d.setDate(d.getDate()+1);
    while(out.length < count){
      if(!isWeekend(d)) out.push(new Date(d));
      d.setDate(d.getDate()+1);
    }
    return out;
  }

  function generateTimes(){
    const times = [];
    for(let h=WORK_START; h<WORK_END; h++){
      if(h>=LUNCH_START && h<LUNCH_END) continue;
      for(let m=0; m<60; m+=SLOT_MIN){
        times.push(String(h).padStart(2,"0")+":"+String(m).padStart(2,"0"));
      }
    }
    return times;
  }
  const ALL_TIMES = generateTimes();

  function formatTime(t){
    const [h,m] = t.split(":").map(Number);
    const period = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return h12+":"+String(m).padStart(2,"0")+" "+period;
  }
  function formatDateLong(d){
    return DAY_NAMES[d.getDay()]+", "+MONTH_NAMES[d.getMonth()]+" "+d.getDate();
  }

  function hash(str){
    let h = 0;
    for(let i=0;i<str.length;i++){ h = (h<<5)-h+str.charCodeAt(i); h|=0; }
    return Math.abs(h);
  }
  function isSeedBusy(doctorId, dateStr, time){
    return hash(doctorId+dateStr+time) % 5 === 0;
  }

  /* =====================================================
     STORAGE
  ===================================================== */
  const LS_APPTS = "wm_appointments";
  const LS_TAKEN = "wm_taken_slots";
  const LS_THEME = "wm_theme";

  function loadAppointments(){
    try{ return JSON.parse(localStorage.getItem(LS_APPTS)) || []; }
    catch(e){ return []; }
  }
  function saveAppointments(list){
    try{ localStorage.setItem(LS_APPTS, JSON.stringify(list)); }catch(e){}
  }
  function loadTaken(){
    try{ return new Set(JSON.parse(localStorage.getItem(LS_TAKEN)) || []); }
    catch(e){ return new Set(); }
  }
  function saveTaken(set){
    try{ localStorage.setItem(LS_TAKEN, JSON.stringify([...set])); }catch(e){}
  }

  function slotKey(doctorId, dateStr, time){ return doctorId+"|"+dateStr+"|"+time; }

  function isSlotTaken(doctorId, dateStr, time){
    const key = slotKey(doctorId, dateStr, time);
    if(state.takenSlots.has(key)) return true;
    return isSeedBusy(doctorId, dateStr, time);
  }

  function countOpenSlots(doctorId, dateStr){
    let open = 0;
    for(const t of ALL_TIMES){
      if(!isSlotTaken(doctorId, dateStr, t)) open++;
    }
    return open;
  }

  /* =====================================================
     STATE
  ===================================================== */
  const state = {
    step: 1,
    maxReached: 1,
    deptId: null,
    doctorId: null,
    dateStr: null,
    time: null,
    patient: { name:"", phone:"", email:"", age:"", reason:"", consent:false },
    takenSlots: loadTaken(),
    appointments: loadAppointments(),
    activeTab: "book",
    apptFilter: "all",
    bookingComplete: false,
    lastBooked: null
  };

  /* =====================================================
     THEME TOGGLE
  ===================================================== */
  function initTheme(){
    let saved = null;
    try{ saved = localStorage.getItem(LS_THEME); }catch(e){}
    if(saved==="light" || saved==="dark"){
      document.documentElement.setAttribute("data-theme", saved);
    }
  }
  function toggleTheme(){
    const currentAttr = document.documentElement.getAttribute("data-theme");
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = currentAttr ? currentAttr==="dark" : prefersDark;
    const next = isDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try{ localStorage.setItem(LS_THEME, next); }catch(e){}
    showToast(next==="dark" ? "Dark mode enabled" : "Light mode enabled");
  }
  initTheme();
  document.getElementById("themeToggle").addEventListener("click", toggleTheme);

  /* =====================================================
     TOAST
  ===================================================== */
  let toastTimer = null;
  function showToast(msg){
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(()=>el.classList.remove("show"), 2600);
  }

  /* =====================================================
     UPCOMING BADGE & TABS
  ===================================================== */
  function cutoffPassed(appt){
    const d = fromDateStr(appt.dateStr);
    const [h,m] = appt.time.split(":").map(Number);
    d.setHours(h,m,0,0);
    return d.getTime() < Date.now();
  }

  function updateUpcomingBadge(){
    const count = state.appointments.filter(a=>a.status==="upcoming" && !cutoffPassed(a)).length;
    const badge = document.getElementById("upcomingBadge");
    if(count > 0){
      badge.textContent = String(count);
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }
  }

  function setTab(tab){
    state.activeTab = tab;
    document.querySelectorAll(".tab").forEach(b=>{
      const on = b.dataset.tab===tab;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true":"false");
    });
    document.getElementById("panel-book").classList.toggle("active", tab==="book");
    document.getElementById("panel-appointments").classList.toggle("active", tab==="appointments");
    if(tab==="appointments") renderAppointments();
  }
  document.querySelectorAll(".tab").forEach(b=>{
    b.addEventListener("click", ()=>setTab(b.dataset.tab));
  });
  document.getElementById("brandHome").addEventListener("click", (e)=>{
    e.preventDefault();
    setTab("book");
    if(state.bookingComplete) resetBookingFlow();
  });

  /* =====================================================
     STEPPER & NAVIGATION
  ===================================================== */
  function renderStepper(){
    const wrap = document.getElementById("stepperWrap");
    wrap.classList.toggle("hidden", state.bookingComplete);
    document.querySelectorAll(".step").forEach(btn=>{
      const n = Number(btn.dataset.step);
      btn.classList.toggle("current", n===state.step);
      btn.classList.toggle("done", n<state.step);
      btn.classList.toggle("reachable", n<=state.maxReached && n!==state.step);
    });
  }

  function goToStep(n){
    if(n < 1 || n > 4) return;
    if(n > state.step && !canAdvanceFrom(state.step)){
      if(state.step===3) applyPatientErrors();
      return;
    }
    state.step = n;
    if(n > state.maxReached) state.maxReached = n;
    renderStep();
    document.querySelector(".booking-main").scrollIntoView({ behavior:"smooth", block:"nearest" });
  }

  document.getElementById("stepper").addEventListener("click", (e)=>{
    const btn = e.target.closest(".step");
    if(!btn) return;
    const n = Number(btn.dataset.step);
    if(n<=state.maxReached) goToStep(n);
  });

  /* =====================================================
     VALIDATION per step
  ===================================================== */
  function getPatientErrors(){
    const p = state.patient;
    const errors = {};
    if(!p.name.trim()) errors.name = "Enter the patient's full name.";
    if(!/^[0-9+\-\s()]{7,}$/.test(p.phone.trim())) errors.phone = "Enter a valid phone number.";
    if(p.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim())) errors.email = "Enter a valid email, or leave it blank.";
    if(!p.age || Number(p.age) <= 0 || Number(p.age) > 120) errors.age = "Enter a valid age.";
    if(!p.reason.trim()) errors.reason = "Tell us the reason for the visit.";
    if(!p.consent) errors.consent = "Please confirm the details are correct.";
    return errors;
  }

  function canAdvanceFrom(step){
    if(step===1) return !!state.doctorId;
    if(step===2) return !!(state.dateStr && state.time);
    if(step===3) return Object.keys(getPatientErrors()).length === 0;
    return true;
  }

  function applyPatientErrors(){
    const errors = getPatientErrors();
    ["name","phone","email","age","reason","consent"].forEach(f=>{
      const errEl = document.querySelector(`[data-error-for="${f}"]`);
      if(errEl) errEl.textContent = errors[f] || "";
      const inputEl = document.getElementById(`f-${f}`);
      const fieldWrap = inputEl ? inputEl.closest(".field") : null;
      if(fieldWrap) fieldWrap.classList.toggle("has-error", !!errors[f]);
    });
    return Object.keys(errors).length === 0;
  }

  /* =====================================================
     LIVE ASIDE PREVIEW
  ===================================================== */
  function renderAside(){
    const aside = document.getElementById("bookingAside");
    const layout = document.getElementById("bookingLayout");
    const hero = document.getElementById("heroBanner");

    if(state.bookingComplete){
      aside.classList.add("hidden");
      layout.classList.add("full-width");
      hero.classList.add("compact");
      return;
    }

    aside.classList.remove("hidden");
    layout.classList.remove("full-width");
    hero.classList.toggle("compact", state.step > 1);

    const dept = state.deptId ? DEPT_BY_ID[state.deptId] : null;
    const docInfo = state.doctorId ? findDoctor(state.doctorId) : null;
    const dateVal = state.dateStr ? formatDateLong(fromDateStr(state.dateStr)) : null;
    const timeVal = state.time ? formatTime(state.time) : null;
    const patientName = state.patient.name.trim();

    aside.innerHTML = `
      <div class="aside-eyebrow">Live preview</div>
      <h3 class="aside-title">Your visit summary</h3>
      <div class="aside-items">
        <div class="aside-item ${dept?'filled':''}">
          <div class="aside-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 21V7a2 2 0 012-2h12a2 2 0 012 2v14M9 12h6M12 9v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </div>
          <div>
            <div class="aside-k">Department</div>
            <div class="aside-v">${dept ? escapeHTML(dept.name) : "Not selected yet"}</div>
          </div>
        </div>

        <div class="aside-item ${docInfo?'filled':''}">
          <div class="aside-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M5 20a7 7 0 0114 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </div>
          <div>
            <div class="aside-k">Clinician</div>
            <div class="aside-v">${docInfo ? escapeHTML(docInfo.doctor.name) : "Choose a clinician"}</div>
          </div>
        </div>

        <div class="aside-item ${dateVal && timeVal?'filled':''}">
          <div class="aside-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </div>
          <div>
            <div class="aside-k">Date &amp; time</div>
            <div class="aside-v">${dateVal && timeVal ? `${dateVal} · ${timeVal}` : (dateVal ? `${dateVal} · Pick a time` : "Choose a slot")}</div>
          </div>
        </div>

        <div class="aside-item ${patientName?'filled':''}">
          <div class="aside-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 13h6M9 17h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </div>
          <div>
            <div class="aside-k">Patient</div>
            <div class="aside-v">${patientName ? escapeHTML(patientName) : "Pending details"}</div>
          </div>
        </div>
      </div>
      <div class="aside-note">
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.6"/><path d="M10 6v4l2.5 1.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        <span>Free cancellation anytime from My appointments.</span>
      </div>`;
  }

  /* =====================================================
     STEP RENDERERS
  ===================================================== */
  function renderStep(){
    renderStepper();
    renderAside();
    const c = document.getElementById("stepContent");
    let inner = "";
    if(state.bookingComplete) inner = receiptHTML();
    else if(state.step===1) inner = stepDeptDoctorHTML();
    else if(state.step===2) inner = stepDateTimeHTML();
    else if(state.step===3) inner = stepDetailsHTML();
    else if(state.step===4) inner = stepConfirmHTML();
    c.innerHTML = `<div class="step-animate">${inner}</div>`;
    bindStepEvents();
    updateFooter();
  }

  function stepDeptDoctorHTML(){
    let html = `
      <h2 class="step-heading">Choose a department</h2>
      <p class="step-sub">Pick the area of care you need, then select a clinician.</p>
      <div class="dept-grid">`;
    for(const dept of DEPARTMENTS){
      const docCount = dept.doctors.length;
      html += `
        <button type="button" class="dept-card ${dept.id===state.deptId?'selected':''}" data-dept="${dept.id}">
          <div class="dept-top">
            <span class="dept-icon-wrap">
              <svg class="dept-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${dept.icon}</svg>
            </span>
            <span class="dept-count">${docCount} clinician${docCount===1?'':'s'}</span>
          </div>
          <div class="dept-name">${dept.name}</div>
          <div class="dept-blurb">${dept.blurb}</div>
        </button>`;
    }
    html += `</div>`;

    if(state.deptId){
      const dept = DEPT_BY_ID[state.deptId];
      const tomorrow = toDateStr(nextAvailableDates(1)[0]);
      html += `
        <div class="section-label">
          <span>Available clinicians &middot; ${dept.name}</span>
          <span class="sub-hint">Select one to continue</span>
        </div>
        <div class="doctor-list">`;
      for(const doc of dept.doctors){
        const initials = getInitials(doc.name);
        const openTomorrow = countOpenSlots(doc.id, tomorrow);
        const selected = doc.id===state.doctorId;
        html += `
          <button type="button" class="doctor-card ${selected?'selected':''}" data-doctor="${doc.id}">
            <div class="doctor-left">
              <span class="avatar ${doc.tone || 'tone-1'}">${initials}</span>
              <div class="doctor-info">
                <div class="doctor-name">${doc.name}</div>
                <div class="doctor-title">${doc.title}</div>
              </div>
            </div>
            <div class="doctor-meta">
              <span class="doc-tag">${openTomorrow} open tomorrow</span>
              <span class="radio-ring" aria-hidden="true">
                ${selected ? '<svg width="
