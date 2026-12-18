/* The planner is deliberately local: no account, network requests or game telemetry. */
(() => {
  'use strict';
  const strings = {
    en: {
      nav:'My events', serverTime:'Server time (UTC)', progress:'Current phase progress',
      startsDay:'Day starts at',startsNight:'Night starts at',heading:'My events',
      description:'Save the UTC date and time from the converter above to your personal schedule.',
      changeTime:'Change event time',title:'Event name',example:'e.g. Rally, training or shield renewal',
      duration:'Duration',min:'min',add:'Save event',selected:'Selected event time:',
      privacy:'Events are saved in this browser only. Export an event to your calendar to set reminders there. No game account or tracking.',
      empty:'No events saved yet.',stored:'Event saved.',removed:'Event removed.',storageError:'Browser storage is unavailable. Changes can be lost when this page closes.',
      invalid:'Enter an event name and a valid UTC date and time.',limit:'Remove an event before saving more (100 maximum).',
      upcoming:'Upcoming',active:'In progress',past:'Ended',load:'Open in clock',calendar:'Export calendar (.ics)',remove:'Remove',
      exported:'Calendar file downloaded. Open it in your calendar app to import the event.',loaded:'Event date and UTC time loaded into the converter.'
    },
    ru: {
      nav:'Мои события',serverTime:'Время сервера (UTC)',progress:'Ход текущей фазы',
      startsDay:'День начнётся в',startsNight:'Ночь начнётся в',heading:'Мои события',
      description:'Сохраните дату и время UTC из конвертера выше в личном расписании.',
      changeTime:'Изменить время события',title:'Название события',example:'Например, сбор, тренировка или обновление щита',
      duration:'Длительность',min:'мин',add:'Сохранить событие',selected:'Выбранное время:',
      privacy:'События сохраняются только в этом браузере. Экспортируйте событие в календарь, чтобы настроить напоминания. Без аккаунта игры и отслеживания.',
      empty:'Пока нет сохранённых событий.',stored:'Событие сохранено.',removed:'Событие удалено.',storageError:'Хранилище браузера недоступно. Изменения могут пропасть после закрытия страницы.',
      invalid:'Введите название и корректные дату и время UTC.',limit:'Удалите одно событие перед добавлением нового (максимум 100).',
      upcoming:'Предстоит',active:'Идёт',past:'Завершено',load:'Открыть время',calendar:'Экспорт в календарь (.ics)',remove:'Удалить',
      exported:'Файл календаря скачан. Откройте его в приложении календаря для импорта.',loaded:'Дата и время UTC загружены в конвертер.'
    },
    ar: {
      nav:'أحداثي',serverTime:'توقيت السيرفر (UTC)',progress:'تقدم المرحلة الحالية',
      startsDay:'يبدأ النهار في',startsNight:'يبدأ الليل في',heading:'أحداثي',
      description:'احفظ تاريخ وموعد UTC من محول الوقت أعلاه في جدولك الشخصي.',
      changeTime:'تغيير موعد الحدث',title:'اسم الحدث',example:'مثلاً: رالي أو تدريب أو تجديد الدرع',
      duration:'المدة',min:'دقيقة',add:'حفظ الحدث',selected:'موعد الحدث المختار:',
      privacy:'تُحفظ الأحداث في هذا المتصفح فقط. صدّر الحدث إلى تقويمك لتضبط التذكيرات هناك. بدون حساب اللعبة أو تتبع اللاعبين.',
      empty:'لا توجد أحداث محفوظة بعد.',stored:'تم حفظ الحدث.',removed:'تم حذف الحدث.',storageError:'التخزين في المتصفح غير متاح. قد تفقد التغييرات عند إغلاق الصفحة.',
      invalid:'اكتب اسم الحدث واختر تاريخًا ووقتًا صالحين بتوقيت UTC.',limit:'احذف حدثًا قبل إضافة المزيد (الحد الأقصى 100).',
      upcoming:'قادم',active:'جارٍ الآن',past:'منتهٍ',load:'فتح الموعد في الساعة',calendar:'تصدير إلى التقويم (.ics)',remove:'حذف',
      exported:'تم تنزيل ملف التقويم. افتحه في تطبيق التقويم لاستيراد الحدث.',loaded:'تم تحميل تاريخ ووقت UTC في محول الساعة.'
    }
  };
  const KEY = '553-personal-events-v1', durations = new Set([15,30,60,120]);
  const get = id => document.getElementById(id);
  const t = key => (strings[lang] || strings.en)[key];
  const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;};
  const validEvent = e => e && typeof e.id === 'string' && /^[a-z0-9-]{1,80}$/i.test(e.id) && typeof e.title === 'string' && e.title.trim() && e.title.length <= 80 && Number.isFinite(e.start) && e.start >= 0 && e.start <= Date.UTC(9999,11,31,21,59) && durations.has(e.duration);
  let events=[],storageOK=true;
  try {
    const data=JSON.parse(localStorage.getItem(KEY) || '[]');
    if(Array.isArray(data))events=data.filter(validEvent).slice(0,100);
  } catch { storageOK=false; }
  function notice(key){get('planNotice').textContent=t(key);}
  function persist(){
    try { localStorage.setItem(KEY,JSON.stringify(events));storageOK=true;return true; }
    catch { storageOK=false;notice('storageError');return false; }
  }
  function updateDashboard(){
    const n=Date.now(),p=n%C,night=p>=D,next=n+(night?C:D)-p;
    get('cardNight').dataset.phase=night?'night':'day';
    get('phaseProgress').value=night?(p-D)/(C-D):p/D;
    get('phaseNextLabel').textContent=t(night?'startsDay':'startsNight');
    get('phaseNextUTC').textContent=fmt(next,'UTC','time')+' UTC';
    get('liveCity').textContent=name(city.value);
    const selected=eventTime();
    get('planSelected').textContent=Number.isFinite(selected)?new Date(selected).toISOString().slice(0,16).replace('T',' ')+' UTC':'—';
    for(const row of get('planList').querySelectorAll('[data-start]')){
      const start=Number(row.dataset.start),end=start+Number(row.dataset.duration)*60000;
      row.dataset.past=String(n>=end);
      row.querySelector('.plan-status').textContent=t(n<start?'upcoming':n<end?'active':'past');
    }
  }
  function button(label,handler,cls=''){
    const b=make('button','button '+cls,t(label));b.type='button';b.addEventListener('click',handler);return b;
  }
  function utcString(ts){return new Date(ts).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');}
  function escapeICS(s){return s.replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');}
  // RFC 5545 folds content lines at 75 octets, without breaking Unicode characters.
  function foldICS(s){
    const encoder=new TextEncoder();let out='',bytes=0;
    for(const char of s){const length=encoder.encode(char).length;if(bytes+length>75){out+='\r\n ';bytes=1;}out+=char;bytes+=length;}
    return out;
  }
  function exportEvent(e){
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Server 553//Community Tools//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
      'UID:'+e.id+'@server553.community','DTSTAMP:'+utcString(Date.now()),'DTSTART:'+utcString(e.start),
      'DTEND:'+utcString(e.start+e.duration*60000),'SUMMARY:'+escapeICS(e.title),'DESCRIPTION:Age of Apes - Server 553 Community Tools',
      'END:VEVENT','END:VCALENDAR'];
    const u=URL.createObjectURL(new Blob([lines.map(foldICS).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));
    const a=make('a');a.href=u;a.download='server553-event.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),10000);notice('exported');
  }
  function loadEvent(e){
    const d=new Date(e.start);
    date.value=d.toISOString().slice(0,10);hour.value=String(d.getUTCHours());minute.value=String(d.getUTCMinutes());
    get('planTitle').value=e.title;get('planDuration').value=String(e.duration);render();updateDashboard();notice('loaded');
    get('converter').scrollIntoView({block:'start'});get('date').focus({preventScroll:true});
  }
  function renderEvents(){
    const list=get('planList'),n=Date.now();list.replaceChildren();
    if(!events.length){list.append(make('p','plan-empty',t('empty')));return;}
    const sorted=[...events].sort((a,b)=>{
      const aPast=a.start+a.duration*60000<=n,bPast=b.start+b.duration*60000<=n;
      return Number(aPast)-Number(bPast)||(aPast?b.start-a.start:a.start-b.start);
    });
    for(const e of sorted){
      const card=make('article','plan-card');card.dataset.start=String(e.start);card.dataset.duration=String(e.duration);
      const info=make('div');info.append(make('h3','',e.title),
        make('p','muted digits',fmt(e.start,'UTC','date')+' · '+fmt(e.start,'UTC','time')+' UTC'),
        make('p','muted',fmt(e.start,city.value,'date')+' · '+fmt(e.start,city.value,'time')+' · '+name(city.value)+' · '+e.duration+' '+t('min')),
        make('p','plan-status'));
      const actions=make('div','actions');actions.append(button('load',()=>loadEvent(e)),button('calendar',()=>exportEvent(e)),
        button('remove',()=>{events=events.filter(x=>x.id!==e.id);if(persist())notice('removed');renderEvents();},'remove'));
      card.append(info,actions);list.append(card);
    }
    updateDashboard();
  }
  function refreshLanguage(){
    document.querySelectorAll('[data-plan]').forEach(el=>el.textContent=t(el.dataset.plan));
    document.querySelectorAll('[data-plan-label]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.planLabel)));
    document.querySelectorAll('[data-plan-placeholder]').forEach(el=>el.placeholder=t(el.dataset.planPlaceholder));
    for(const option of get('planDuration').options)option.textContent=option.value+' '+t('min');
    get('planNotice').textContent='';if(!storageOK)notice('storageError');
    renderEvents();updateDashboard();
  }
  get('planForm').addEventListener('submit',e=>{
    e.preventDefault();const title=get('planTitle').value.trim(),start=eventTime(),duration=Number(get('planDuration').value);
    if(events.length>=100){notice('limit');return;}
    const id=globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
    const item={id,title,start,duration};if(!validEvent(item)){notice('invalid');return;}
    events.push(item);if(persist())notice('stored');
    get('planTitle').value='';renderEvents();
  });
  get('lang').addEventListener('change',refreshLanguage);
  city.addEventListener('change',()=>{renderEvents();updateDashboard();});
  for(const el of [date,hour,minute])el.addEventListener('change',updateDashboard);
  get('now').addEventListener('click',updateDashboard);
  refreshLanguage();setInterval(updateDashboard,1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){renderEvents();updateDashboard();}});
})();
