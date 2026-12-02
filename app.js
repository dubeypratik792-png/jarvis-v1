const mic=document.getElementById('mic'), statusEl=document.getElementById('status'), chat=document.getElementById('chat'), subtitle=document.getElementById('subtitle'), language=document.getElementById('language');
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let recognition=null,listening=false,voices=[];
function loadVoices(){voices=speechSynthesis.getVoices()}loadVoices();speechSynthesis.onvoiceschanged=loadVoices;
function addMessage(who,text){const item=document.createElement('div');item.className='message '+who;const b=document.createElement('b');b.textContent=who==='user'?'YOU':'JARVIS';const s=document.createElement('span');s.textContent=text;item.append(b,s);chat.append(item);chat.scrollTop=chat.scrollHeight}
function speak(text){if(!('speechSynthesis'in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=language.value;u.rate=.96;u.pitch=.92;const v=voices.find(x=>x.lang.toLowerCase()===language.value.toLowerCase())||voices.find(x=>x.lang.toLowerCase().startsWith(language.value.slice(0,2).toLowerCase()));if(v)u.voice=v;speechSynthesis.speak(u)}
function status(t,active=false){statusEl.textContent=t;document.body.classList.toggle('listening',active)}
const phrases={
'en-IN':{hello:'Hello. I am online and ready.',time:'The time is ',date:'Today is ',fallback:'I heard you. My full AI brain will be connected in the next update.'},
'hi-IN':{hello:'नमस्ते! मैं तैयार हूँ।',time:'अभी समय है ',date:'आज की तारीख है ',fallback:'मैंने आपकी बात सुनी। अगले अपडेट में मेरा पूरा एआई ब्रेन जोड़ा जाएगा।'},
'gu-IN':{hello:'નમસ્તે! હું તૈયાર છું.',time:'હમણાં સમય છે ',date:'આજની તારીખ છે ',fallback:'મેં તમારી વાત સાંભળી. આગળના અપડેટમાં મારું AI બ્રેન જોડાશે.'},
'mr-IN':{hello:'नमस्कार! मी तयार आहे.',time:'आत्ताची वेळ आहे ',date:'आजची तारीख आहे ',fallback:'मी तुमचे म्हणणे ऐकले. पुढील अपडेटमध्ये माझे AI ब्रेन जोडले जाईल.'},
'pa-IN':{hello:'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤਿਆਰ ਹਾਂ।',time:'ਹੁਣ ਸਮਾਂ ਹੈ ',date:'ਅੱਜ ਦੀ ਤਾਰੀਖ ਹੈ ',fallback:'ਮੈਂ ਤੁਹਾਡੀ ਗੱਲ ਸੁਣੀ।'}
};
function replyTo(raw){const q=raw.toLowerCase().trim(),lang=language.value,p=phrases[lang]||phrases['en-IN'];let answer;
if(/what can you do|help|features|क्या कर|શું કરી|ਕੀ ਕਰ/.test(q))answer='I can listen to voice commands, tell the time and date, and open supported websites. More AI abilities are coming.';
else if(/time|समय|વાગ્યા|ਵੇਲਾ/.test(q))answer=p.time+new Date().toLocaleTimeString(lang,{hour:'numeric',minute:'2-digit'})+'.';
else if(/date|today|तारीख|તારીખ|ਅੱਜ/.test(q))answer=p.date+new Date().toLocaleDateString(lang,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'.';
else if(/open youtube|યુટ્યુબ|यूट्यूब|ਯੂਟਿਊਬ/.test(q)){answer='Opening YouTube.';window.open('https://www.youtube.com/','_blank')}
else if(/open instagram|ઇન્સ્ટાગ્રામ|इंस्टाग्राम/.test(q)){answer='Opening Instagram.';window.open('https://www.instagram.com/','_blank')}
else if(/open google|गूगल|ગૂગલ/.test(q)){answer='Opening Google.';window.open('https://www.google.com/','_blank')}
else if(/hello|hi jarvis|hey jarvis|नमस्ते|નમસ્તે|ਸਤ ਸ੍ਰੀ ਅਕਾਲ/.test(q))answer=p.hello;
else answer=p.fallback;
addMessage('assistant',answer);speak(answer)}
function start(){if(!SR){addMessage('assistant','Voice recognition is unavailable in this browser. Try Chrome and allow microphone access.');return}if(listening)return;recognition=new SR();recognition.lang=language.value;recognition.interimResults=false;recognition.continuous=true;listening=true;status('LISTENING',true);subtitle.textContent='Listening in '+language.options[language.selectedIndex].text+'…';
recognition.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++){if(!e.results[i].isFinal)continue;const heard=e.results[i][0].transcript.trim();const lower=heard.toLowerCase();const hasWake=/jarvis|जार्विस|જાર્વિસ/.test(lower);if(!hasWake)continue;const command=heard.replace(/hey\s*jarvis|jarvis|जार्विस|જાર્વિસ/ig,'').trim();if(!command){const a=phrases[language.value]?.hello||phrases['en-IN'].hello;addMessage('assistant',a);speak(a)}else{addMessage('user',heard);replyTo(command)}}};
recognition.onerror=e=>{if(!['no-speech','aborted'].includes(e.error))addMessage('assistant','Voice input issue: '+e.error+'. Check microphone permission and speech services.')};
recognition.onend=()=>{if(listening){try{recognition.start()}catch(_){}}else{status('READY');subtitle.textContent='Choose your language, then say “Hey JARVIS”.'}};
try{recognition.start()}catch(_){listening=false;status('READY')}}
function stop(){listening=false;if(recognition)try{recognition.stop()}catch(_){}speechSynthesis.cancel();status('READY');subtitle.textContent='Choose your language, then say “Hey JARVIS”.'}
mic.addEventListener('click',()=>listening?stop():start());document.getElementById('stop').addEventListener('click',stop);
language.addEventListener('change',()=>{if(listening){stop();start()}});
document.querySelectorAll('[data-command]').forEach(b=>b.addEventListener('click',()=>{addMessage('user',b.dataset.command);replyTo(b.dataset.command)}));
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});