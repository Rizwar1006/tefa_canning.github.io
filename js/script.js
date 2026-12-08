/* Navigasi antar halaman */
const V=['home','organisasi','eduwisata','kemitraan','formulir-permintaan','kontak'];
let selectedVisitDate='';
const hero=document.getElementById('hero');
const compactHome=new URLSearchParams(location.search).get('compact')==='1';
if(compactHome) document.body.classList.add('compact-home');
let heroHasCollapsed=compactHome;
let heroResetPending=false;
function updateHero(){
  if(!hero) return;
  if(heroResetPending){
    if(window.scrollY<=80) heroResetPending=false;
  }else if(window.scrollY>80){
    heroHasCollapsed=true;
  }
  hero.classList.toggle('page-banner',heroHasCollapsed);
}
addEventListener('scroll',updateHero,{passive:true});
updateHero();
document.querySelectorAll('nav a[href="index.html"], nav a[href="index.html#hero"]').forEach(link=>{
  link.addEventListener('click',()=>{
    heroHasCollapsed=false;
    heroResetPending=window.scrollY>80;
    if(hero){
      hero.classList.remove('page-banner');
    }
  });
});

const revealScope=document.querySelector('#home, #eduwisata, #kemitraan, #organisasi, formulir-permintaan');
if(revealScope){
  const revealItems=[
    ...revealScope.querySelectorAll('h1,h2,h3,p,.lb,img'),
    ...document.querySelectorAll('.hero h1,.hero .lb,.hero p,.hero .scroll-cue,.rw')
  ];
  const sectionDelays=new Map();
  revealItems.forEach(item=>{
    const section=item.closest('.hb, .sec, .edu-facts, .partnership-areas, .org')||revealScope;
    const index=sectionDelays.get(section)||0;
    sectionDelays.set(section,index+1);
    item.classList.add('reveal-item');
    item.style.setProperty('--reveal-delay',`${Math.min(index*0.2,0.5)}s`);
  });
  document.body.classList.add('motion-ready');
  if('IntersectionObserver' in window){
    const revealObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },{threshold:0.12});
    revealItems.forEach(item=>revealObserver.observe(item));
  }else{
    revealItems.forEach(item=>item.classList.add('is-visible'));
  }
}

function go(){
  const page=V.includes(document.body.dataset.page)?document.body.dataset.page:'home';
  document.querySelectorAll('[data-v]').forEach(a=>a.classList.toggle('on',a.dataset.v===page));
  if(location.hash==='#kalender-eduwisata'){
    const calendar=document.getElementById('kalender-eduwisata');
    if(calendar) calendar.scrollIntoView();
  }
  if(page==='formulir-permintaan'){
    const query=new URLSearchParams(location.search);
    const topic=query.get('topik');
    topicSelect.value=['edu-wisata','kemitraan-produk','lainnya'].includes(topic)?topic:'';
    const date=query.get('tanggal');
    selectedVisitDate=date&&date>=toDateValue(today)?date:'';
    visitDate.value=selectedVisitDate;
    if(selectedVisitDate){
      const [year,month]=selectedVisitDate.split('-').map(Number);
      calendarMonth=new Date(year,month-1,1);
    }
    updateTopicFields();
    renderCalendar();
  }
}
addEventListener('hashchange',go);
const menuToggle=document.getElementById('menu-toggle');
const siteNav=document.querySelector('nav');
function setMenuOpen(open){
  if(!menuToggle||!siteNav) return;
  menuToggle.setAttribute('aria-expanded',String(open));
  menuToggle.setAttribute('aria-label',open?'Tutup menu':'Buka menu');
  siteNav.classList.toggle('menu-open',open);
}
if(menuToggle&&siteNav){
  menuToggle.addEventListener('click',()=>setMenuOpen(menuToggle.getAttribute('aria-expanded')!=='true'));
  siteNav.querySelectorAll('.nav-menu a').forEach(link=>link.addEventListener('click',()=>setMenuOpen(false)));
  addEventListener('resize',()=>{if(innerWidth>820)setMenuOpen(false)});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&menuToggle.getAttribute('aria-expanded')==='true'){
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
}

/* Jejaring mitra: filter tahun dan urutan nama */
/* Isi M dengan data mitra resmi, format: ["Nama mitra","Bidang kerja sama",tahun].
   Selama M kosong, bagian "Jejaring kolaborasi" otomatis disembunyikan. */
const M=[  
  ["Nama Mitra A (contoh)","Bidang kerja sama (data contoh)",2022],
  ["Nama Mitra B (contoh)","Bidang kerja sama (data contoh)",2023],
  ["Nama Mitra C (contoh)","Bidang kerja sama (data contoh)",2023],
  ["Nama Mitra D (contoh)","Bidang kerja sama (data contoh)",2024]
];
const mitraSection=document.getElementById('jejaring-mitra');
if(mitraSection) mitraSection.hidden=!M.length;
const mb=document.getElementById('mitra');
const sortMitra=document.getElementById('sort-mitra');
let mitraYear='Semua';
function showM(){
  if(!mb) return;
  const direction=sortMitra&&sortMitra.value==='desc'?-1:1;
  const partners=M.filter(m=>mitraYear==='Semua'||m[2]===Number(mitraYear))
    .sort((a,b)=>direction*a[0].localeCompare(b[0],'id'));
  mb.innerHTML=partners.length?partners.map(m=>`<article class="card"><div class="ph" style="height:90px"></div><h3 style="font-size:17px">${m[0]}</h3><p style="font-size:13px;color:var(--g)">${m[1]}<br>Tahun ${m[2]}</p></article>`).join(''):'<p class="empty-state">Belum ada data mitra untuk tahun ini.</p>';
}
document.querySelectorAll('.pl button[data-year]').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('.pl button[data-year]').forEach(item=>item.classList.remove('on'));
  button.classList.add('on');
  mitraYear=button.dataset.year;
  showM();
}));
if(sortMitra) sortMitra.addEventListener('change',showM);
showM();

/* Kalender edu wisata dan formulir terpadu */
const calendarTitle=document.getElementById('calendar-title');
const calendarDays=document.getElementById('calendar-days');
const visitDate=document.getElementById('visit-date');
const topicSelect=document.getElementById('request-topic');
const eduFields=document.getElementById('edu-fields');
const partnershipFields=document.getElementById('partnership-fields');
const otherFields=document.getElementById('other-fields');
const form=document.getElementById('request-form');
const eduFormLink=document.getElementById('edu-form-link');
const today=new Date();
today.setHours(0,0,0,0);
let calendarMonth=new Date(today.getFullYear(),today.getMonth(),1);

const calendarWarning=document.getElementById('calendar-warning');

if(eduFormLink) eduFormLink.addEventListener('click',event=>{
  if(!selectedVisitDate){
    event.preventDefault();
    if(calendarWarning) calendarWarning.hidden=false;
  } else if (calendarWarning) calendarWarning.hidden=true;
});

function toDateValue(date){
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}

function renderCalendar(){
  if(!calendarTitle||!calendarDays) return;
  calendarTitle.textContent=new Intl.DateTimeFormat('id-ID',{month:'long',year:'numeric'}).format(calendarMonth);
  calendarDays.replaceChildren();
  const firstDay=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),1).getDay();
  const daysInMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+1,0).getDate();
  for(let blank=0;blank<firstDay;blank++) calendarDays.append(document.createElement('span'));
  for(let day=1;day<=daysInMonth;day++){
    const date=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),day);
    const value=toDateValue(date);
    const button=document.createElement('button');
    button.type='button';
    button.className='calendar-day';
    button.textContent=day;
    button.setAttribute('aria-label',new Intl.DateTimeFormat('id-ID',{dateStyle:'full'}).format(date));
    button.disabled=date<today;
    if(value===selectedVisitDate) button.classList.add('selected');
    button.addEventListener('click',()=>{
      selectedVisitDate=value;
      if(visitDate) visitDate.value=value;
      renderCalendar();
    });
    calendarDays.append(button);
  }
  updateCalendarSummary();
}

function updateCalendarSummary(){
  const label=document.getElementById('selected-date-label');
  const status=document.getElementById('selected-date-status');
  const link=document.getElementById('edu-form-link');
  if(!label||!status||!link) return;
  if(selectedVisitDate){
    const [year,month,day]=selectedVisitDate.split('-').map(Number);
    const selected=new Date(year,month-1,day);
    label.textContent=new Intl.DateTimeFormat('id-ID',{dateStyle:'full'}).format(selected);
    status.textContent='Tanggal dipilih · menunggu pengajuan';
    link.href=`formulir-permintaan.html?topik=edu-wisata&tanggal=${selectedVisitDate}`;
  }else{
    label.textContent='Pilih tanggal yang diinginkan';
    status.textContent='Tanggal pilihan akan ditampilkan di sini.';
    link.href='formulir-permintaan.html?topik=edu-wisata';
  }
}

function updateTopicFields(){
  if(!topicSelect) return;
  const sections=[
    [eduFields,topicSelect.value==='edu-wisata'],
    [partnershipFields,topicSelect.value==='kemitraan-produk'],
    [otherFields,topicSelect.value==='lainnya']
  ];
  sections.forEach(([section,visible])=>{
    section.hidden=!visible;
    section.querySelectorAll('[data-topic-required]').forEach(field=>{field.required=visible});
  });
}

if(visitDate){
  visitDate.min=toDateValue(today);
  visitDate.addEventListener('change',()=>{
    if(!visitDate.value) return;
    selectedVisitDate=visitDate.value;
    const [year,month]=visitDate.value.split('-').map(Number);
    calendarMonth=new Date(year,month-1,1);
    renderCalendar();
  });
}
if(topicSelect) topicSelect.addEventListener('change',updateTopicFields);
const previousMonth=document.getElementById('calendar-prev');
const nextMonth=document.getElementById('calendar-next');
if(previousMonth) previousMonth.addEventListener('click',()=>{
  calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()-1,1);
  renderCalendar();
});
if(nextMonth) nextMonth.addEventListener('click',()=>{
  calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+1,1);
  renderCalendar();
});
if(form) form.addEventListener('submit',event=>{
  event.preventDefault();
  const topic=topicSelect.options[topicSelect.selectedIndex].text;
  alert(`Terima kasih. Formulir ${topic} berhasil divalidasi (simulasi; belum terhubung ke layanan pengiriman).`);
  form.reset();
  selectedVisitDate='';
  updateTopicFields();
  renderCalendar();
});
updateTopicFields();
renderCalendar();
go();
