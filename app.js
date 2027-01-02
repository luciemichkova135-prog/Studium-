// Verze aplikace: v36 – Cermat studijní plán na 3 měsíce.
const APP_VERSION="38";
const STUDY_SPACES={EJU:{label:"EJU",subjects:["Matematika","Fyzika","Chemie"]},MEXT:{label:"MEXT",subjects:["Matematika","Fyzika","Chemie"]},Cermat:{label:"Cermat",subjects:["Čeština","Matematika"]}};
const activeSpace=(()=>{const v=localStorage.getItem("mojeStudiumActiveSpace");if(!v){localStorage.setItem("mojeStudiumActiveSpace","Cermat");return "Cermat";}return STUDY_SPACES[v]?v:"Cermat";})();
let SUBJECTS=[...STUDY_SPACES[activeSpace].subjects];
let COLORS={Matematika:"#2863d8",Fyzika:"#159bb0",Chemie:"#7950c8",Čeština:"#b56b38"};
let ICONS={Matematika:"▦",Fyzika:"⚛",Chemie:"⚗",Čeština:"文"};
const workspaceKey=key=>`mojeStudiumSpace:${activeSpace}:${key}`;
function getWorkspaceItem(key){let value=localStorage.getItem(workspaceKey(key));if(value===null&&activeSpace==="EJU"){const legacy=localStorage.getItem(key);if(legacy!==null){localStorage.setItem(workspaceKey(key),legacy);value=legacy;}}return value;}
function setWorkspaceItem(key,value){localStorage.setItem(workspaceKey(key),value);}
function removeWorkspaceItem(key){localStorage.removeItem(workspaceKey(key));if(activeSpace==="EJU")localStorage.removeItem(key);}

const semesterPlan=[
["1. ročník · 1. pololetí","M1–M2","F1–F2","CH1–CH3"],
["1. ročník · 2. pololetí","M3, M4, M6","F3–F6","CH4–CH6"],
["2. ročník · 1. pololetí","M5, M7–M8","F7–F10","CH7–CH9"],
["2. ročník · 2. pololetí","M9–M11","F11–F14","CH10–CH12"],
["3. ročník · 1. pololetí","M12–M15","F15–F17","CH13–CH15"],
["3. ročník · 2. pololetí","M16–M18 + začátek M19","F18–F20","CH16–CH18"],
["4. ročník · 1. pololetí","Dokončení M19–M20","F21 + opakování","CH19 + opakování"],
["4. ročník · 2. pololetí","Opakování a zkoušky","Opakování a zkoušky","Opakování a zkoušky"]
];
const descriptions={1:"Výborně – téma ovládáš samostatně a jistě.",2:"Velmi dobře – látce rozumíš, jen občas potřebuješ drobnou nápovědu.",3:"Dobře – zvládáš základní a běžné úlohy.",4:"Dostatečně – znáš základy, ale potřebuješ ještě procvičovat.",5:"Nedostatečně – téma zatím neumíš a potřebuješ se ho znovu naučit."};
let curriculum, currentSubject="Matematika", currentChapter=null, currentTopic=null, activeTab="overview", studyLog=[];
let calendarMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1), selectedCalendarDate=null;
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const clone=x=>JSON.parse(JSON.stringify(x));
function load(){try{const raw=getWorkspaceItem("mojeStudiumData");if(raw){const saved=JSON.parse(raw);curriculum=saved.curriculum||null;studyLog=Array.isArray(saved.studyLog)?saved.studyLog:[];}}catch(e){curriculum=null;studyLog=[];}}
function save(){
 // Ukládají se pouze osobní údaje. Výukový obsah zůstává v curriculum.json.
 // Tím se zabrání překročení limitu localStorage kvůli několika MB učebního obsahu.
 const personal={};
 for(const subject of SUBJECTS){
  personal[subject]=(curriculum?.[subject]||[]).map(ch=>{
   const state={id:ch.id};
   if(activeSpace==="Cermat"){
    for(const key of ["mastery","lastTest","nextReview","note","lastStudied","history","solutionDraft"]){
     if(ch[key]!==undefined)state[key]=ch[key];
    }
   }else{
    state.topics=(ch.topics||[]).map(t=>{
     const item={title:t.title};
     for(const key of ["mastery","note","lastStudied","history"]){if(t[key]!==undefined)item[key]=t[key];}
     return item;
    });
   }
   return state;
  });
 }
 setWorkspaceItem("mojeStudiumData",JSON.stringify({curriculum:personal,studyLog}));
}
async function init(){const r=await fetch("curriculum.json");const base=await r.json();const fresh=activeSpace==="Cermat"?base.Cermat:{Matematika:base.Matematika,Fyzika:base.Fyzika,Chemie:base.Chemie};load();if(!curriculum)curriculum=clone(fresh);else curriculum=mergeCurriculum(clone(fresh),curriculum);
 // Nová klasifikace používá české známky 1–5.
 // Cermat pracuje přímo s kapitolami, nikoli s jejich podtématy.
 for(const subject of SUBJECTS)for(const chapter of curriculum[subject]){
  if(activeSpace==="Cermat"){
   if(!Number.isInteger(chapter.mastery)||chapter.mastery<1||chapter.mastery>5)
    chapter.mastery=Number(chapter.lastTest?.suggestedGrade)||5;
  }else{
   for(const topic of chapter.topics||[]){
    if(!Number.isInteger(topic.mastery)||topic.mastery<1||topic.mastery>5)topic.mastery=5;
   }
  }
 }
 save();renderHome();renderPlan();applyTheme(localStorage.getItem("mojeStudiumTheme")||"light");refreshNetworkStatus();persistNetworkMode(currentNetworkMode());if("serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js").then(reg=>reg.update()).catch(()=>{});}
function mergeCurriculum(fresh,saved){for(const s of SUBJECTS){const old=saved[s]||[];fresh[s].forEach(ch=>{const oc=old.find(x=>x.id===ch.id);if(oc){if(activeSpace==="Cermat"){for(const key of ["lastTest","nextReview","mastery","note","lastStudied","history","solutionDraft"]){if(Object.prototype.hasOwnProperty.call(oc,key))ch[key]=oc[key];}}ch.topics.forEach(t=>{const ot=oc.topics?.find(x=>x.title===t.title);if(ot){for(const key of ["mastery","note","lastStudied","history"]){if(Object.prototype.hasOwnProperty.call(ot,key))t[key]=ot[key];}}});}});}return fresh;}
function allTopics(){return SUBJECTS.flatMap(s=>curriculum[s].flatMap(c=>activeSpace==="Cermat"?[{...c,title:c.title,mastery:c.lastTest?.suggestedGrade??c.mastery??5,subject:s,chapter:c.id,chapterTitle:c.title}]:c.topics.map(t=>({...t,subject:s,chapter:c.id,chapterTitle:c.title}))));}
function pct(items){return items.length?Math.round(items.reduce((a,t)=>a+(5-t.mastery),0)/(items.length*4)*100):0;}
function mastered(items){return items.filter(t=>t.mastery<=2).length;}
function showView(id){$$(".view").forEach(v=>v.classList.toggle("active",v.id===id));$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===id));window.scrollTo({top:0,behavior:"smooth"});}
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);}
function renderHome(){const cards=$("#subjectCards");cards.innerHTML=SUBJECTS.map((s,i)=>{const items=activeSpace==="Cermat"?curriculum[s].map(c=>({mastery:c.lastTest?.suggestedGrade??c.mastery??5})):curriculum[s].flatMap(c=>c.topics);const p=pct(items);const cardClass=s==="Čeština"?"czech":s==="Fyzika"?"physics":s==="Chemie"?"chem":"math";return `<button class="subject-card ${cardClass}" data-subject="${s}"><span class="subject-icon">${ICONS[s]}</span><b>${s}</b><small>${p}% zvládnutí · ${mastered(items)}/${items.length} témat</small><div class="mini-track"><span style="width:${p}%"></span></div></button>`}).join("");$$("[data-subject]").forEach(b=>b.onclick=()=>openSubject(b.dataset.subject));
const items=allTopics(),p=pct(items);$("#totalCounts").textContent=`Celkem témat: ${items.length} · Zvládnuto: ${mastered(items)} · K procvičení: ${items.length-mastered(items)}`;$("#overallBar").style.width=p+"%";$("#overallPct").textContent=p+"%";$("#overallRing").style.setProperty("--progress",p+"%");
const candidate=items.filter(t=>t.mastery>=3).sort((a,b)=>b.mastery-a.mastery)[0];$("#nextStep").innerHTML=candidate?`<button class="topic-row" id="suggested"><span class="topic-check">${candidate.mastery<=2?"✓":""}</span><span><b>${candidate.chapter} · ${candidate.title}</b><br><small class="muted">${candidate.subject} · známka ${candidate.mastery}</small></span><span>›</span></button>`:`<p class="muted">Zatím máš všechna témata zvládnutá alespoň na známku 2. Skvělá práce!</p>`;if(candidate)$("#suggested").onclick=()=>activeSpace==="Cermat"?startChapterQuiz(candidate.subject,candidate.chapter):openTopic(candidate.subject,candidate.chapter,candidate.title);
}
function openSubject(s){document.body.classList.remove("cermat-quiz");currentSubject=s;$("#subjectTitle").textContent=s;const items=activeSpace==="Cermat"?curriculum[s].map(c=>({mastery:c.lastTest?.suggestedGrade??c.mastery??5})):curriculum[s].flatMap(c=>c.topics);$("#subjectSummary").textContent=activeSpace==="Cermat"?`${curriculum[s].length} kapitol · ${curriculum[s].filter(c=>c.lastTest).length} otestováno`:`${pct(items)} % pokroku · ${mastered(items)} z ${items.length} témat zvládnuto`;renderChapters();showView("subjectView");}
function renderChapters(){const host=$("#chapterList");if(activeSpace==="Cermat"&&curriculum[currentSubject]?.length){host.innerHTML=curriculum[currentSubject].map(c=>`<article class="chapter cermat-chapter"><button type="button" class="chapter-head cermat-open-topic" data-cermat-open="${c.id}"><span class="chapter-id">${c.id}</span><span class="chapter-title">${escapeHtml(c.title)}</span><span class="chapter-progress">${c.lastTest?.suggestedGrade??c.mastery??5}/5</span><span class="chevron">›</span></button><div class="cermat-chapter-foot"><span class="muted small">${c.lastTest?`Test: ${c.lastTest.score}/10`:`Zatím neotestováno`}${c.note?" · máš poznámku":""}</span><button class="primary" data-cermat-test="${c.id}">${c.lastTest?"Zopakovat test":"Spustit test"}</button></div></article>`).join("");$$("[data-cermat-test]").forEach(b=>b.onclick=()=>startChapterQuiz(currentSubject,b.dataset.cermatTest));$$("[data-cermat-open]").forEach(b=>b.onclick=()=>openTopic(currentSubject,b.dataset.cermatOpen,b.querySelector(".chapter-title").textContent));return;}if(!curriculum[currentSubject]?.length){host.innerHTML='<div class="panel"><h2>Prázdná složka předmětu</h2><p class="muted">V tomto prostoru zatím nejsou přidané žádné kapitoly ani podtémata. Složka je připravená na doplnění učiva.</p></div>';return;}host.innerHTML=curriculum[currentSubject].map((c,i)=>{const p=pct(c.topics);return `<article class="chapter"><button class="chapter-head" data-chapter="${c.id}"><span class="chapter-id">${c.id}</span><span class="chapter-title">${c.title}</span><span class="chapter-progress">${p}%</span><span class="chevron">⌄</span></button><div class="topic-list" id="list-${c.id}" style="display:none">${c.topics.map(t=>`<button class="topic-row" data-topic="${encodeURIComponent(t.title)}"><span class="topic-check ${t.mastery<=2?"done":""}">${t.mastery<=2?"✓":""}</span><span>${t.title}</span><span class="topic-level">${t.mastery}</span></button>`).join("")}</div></article>`}).join("");$$(".chapter-head").forEach(b=>b.onclick=()=>{const el=$("#list-"+b.dataset.chapter);el.style.display=el.style.display==="none"?"grid":"none";b.querySelector(".chevron").textContent=el.style.display==="none"?"⌄":"⌃";});$$("[data-topic]").forEach(b=>b.onclick=()=>openTopic(currentSubject,b.closest(".chapter").querySelector(".chapter-id").textContent,decodeURIComponent(b.dataset.topic)));}
function getTopic(s,cid,title){const c=curriculum[s].find(x=>x.id===cid);return activeSpace==="Cermat"?c:c?.topics.find(t=>t.title===title);}
function openTopic(s,cid,title){currentSubject=s;currentChapter=cid;currentTopic=getTopic(s,cid,title);if(!currentTopic)return;if(activeSpace==="Cermat"&&!Number.isInteger(currentTopic.mastery))currentTopic.mastery=currentTopic.lastTest?.suggestedGrade||5;$("#topicCrumb").textContent=`${s.toUpperCase()}  /  ${cid}`;$("#topicTitle").textContent=title;$("#masterySlider").value=currentTopic.mastery;updateMasteryUI();activeTab="overview";$$("[data-tab]").forEach(b=>b.classList.toggle("selected",b.dataset.tab===activeTab));renderTab();showView("topicView");}
function updateMasteryUI(){const n=Number(currentTopic.mastery||5);$("#masteryLabel").textContent=`Můj odhad: ${n} / 5`;$("#masteryNumber").textContent=n;$("#masteryDescription").textContent=descriptions[n];}
function escapeHtml(value){return String(value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\"/g,"&quot;").replace(/'/g,"&#39;");}
function topicFacts(topic){
 const raw=[topic.theory||"",topic.examples||""] .join(" ");
 return [...new Set(raw.replace(/\s+/g," ").split(/(?<=[.!?])\s+|;\s+/).map(x=>x.trim()).filter(x=>x.length>=28&&x.length<=300))];
}
function questionPrompts(topic,idx,chapterMode=false){
 const stems=[
  `Aplikační úloha (${topic.title}): který závěr je odborně správný?`,
  `Při řešení nové úlohy z tématu „${topic.title}“ musíš použít který poznatek?`,
  `Které tvrzení obstojí při pečlivé kontrole podmínek a souvislostí tématu „${topic.title}“?`,
  `Která možnost správně propojuje pravidlo s jeho důsledkem v tématu „${topic.title}“?`,
  `Který postup nebo závěr bys zvolila v náročnější úloze z tématu „${topic.title}“?`,
  `Které tvrzení je přesné i po dosazení do konkrétní situace z tématu „${topic.title}“?`,
  `Který z uvedených závěrů neporušuje definice ani podmínky tématu „${topic.title}“?`,
  `Kterou znalost musíš správně využít, abys vyřešila neznámou úlohu z tématu „${topic.title}“?`,
  `Která možnost představuje správnou interpretaci výsledku v tématu „${topic.title}“?`,
  `Které tvrzení je nejlépe obhajitelné na základě teorie a příkladů k tématu „${topic.title}“?`
 ];
 return stems[idx%stems.length];
}
function stableShuffle(arr,seed){
 const out=arr.slice();let x=(seed+1)*2654435761>>>0;
 for(let i=out.length-1;i>0;i--){x=(x*1664525+1013904223)>>>0;const j=x%(i+1);[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
function buildQuestion(topic,idx,scopeTopics,seed){
 const facts=topicFacts(topic);
 const exampleFacts=(topic.examples||"").replace(/\s+/g," ").split(/(?<=[.!?])\s+|;\s+/).map(x=>x.trim()).filter(x=>x.length>=25&&x.length<=300);
 const source=[...new Set([...exampleFacts,...facts])];
 const correct=source.length?source[idx%source.length]:`U tématu ${topic.title} je nutné správně použít jeho definice, podmínky a související vztahy.`;
 const distractors=scopeTopics.filter(t=>t!==topic).flatMap(t=>topicFacts(t)).filter(x=>x!==correct&&x.length>=25&&x.length<=300);
 let wrong=stableShuffle(distractors,seed+idx).slice(0,3);
 while(wrong.length<3)wrong.push(`Tento postup nelze bez další podmínky použít pro téma ${topic.title}.`);
 const opts=stableShuffle([correct,...wrong],seed+idx+97);
 return {topic:topic.title,prompt:questionPrompts(topic,idx),options:opts,answer:opts.indexOf(correct),explanation:`Vztah k tématu ${topic.title}: ${correct}`};
}
function buildQuiz(topic){
 const authored=Array.isArray(topic.questions)&&topic.questions.length?topic.questions:null;
 if(authored){return stableShuffle(authored,hashText(currentSubject+currentChapter+topic.title)).slice(0,authored.length);}
 const scope=curriculum[currentSubject].find(c=>c.id===currentChapter)?.topics||[topic];
 return Array.from({length:10},(_,i)=>buildQuestion(topic,i,scope,hashText(currentSubject+currentChapter+topic.title)));
}
function hashText(str){let h=2166136261;for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619);return h>>>0;}
function buildChapterQuiz(subject,chapterId){
 const chapter=curriculum[subject].find(c=>c.id===chapterId);if(!chapter)return [];
 const topics=chapter.topics||[];
 const authored=Array.isArray(chapter.chapterTests)&&chapter.chapterTests.length?chapter.chapterTests:topics.flatMap(t=>(t.questions||[]).map(q=>({...q,topic:t.title})));
 if(authored.length){return activeSpace==="Cermat"?authored:stableShuffle(authored,hashText(subject+chapterId)).slice(0,Math.min(30,authored.length));}
 const count=Math.max(20,Math.min(30,Math.max(1,topics.length)*3));
 const questions=[];for(let i=0;i<count;i++){const topic=topics[i%topics.length];questions.push(buildQuestion(topic,Math.floor(i/topics.length),topics,hashText(subject+chapterId)+i*31));}
 return questions;
}
let activeQuiz=null, quizAnswers=[], activeQuizKind="topic", activeQuizChapter=null;
function startTopicQuiz(){activeQuiz=buildQuiz(currentTopic);quizAnswers=Array(activeQuiz.length).fill(null);activeQuizKind="topic";activeQuizChapter=null;activeTab="quiz";$$('[data-tab]').forEach(b=>b.classList.toggle("selected",b.dataset.tab==="quiz"));renderTab();}
function startChapterQuiz(subject,chapterId){
 const chapter=curriculum[subject].find(c=>c.id===chapterId);if(!chapter)return;
 activeQuiz=buildChapterQuiz(subject,chapterId);quizAnswers=Array(activeQuiz.length).fill(null);activeQuizKind="chapter";activeQuizChapter={subject,id:chapterId,title:chapter.title};
 currentSubject=subject;currentChapter=chapterId;currentTopic=activeSpace==="Cermat"?chapter:chapter.topics[chapter.topics.length-1];
 $("#topicCrumb").textContent=`${subject.toUpperCase()} / ${chapterId}`;$("#topicTitle").textContent=`${chapterId} · ${chapter.title}`;
 document.body.classList.toggle("cermat-quiz",activeSpace==="Cermat");if(activeSpace!=="Cermat"){$("#masterySlider").value=currentTopic.mastery;updateMasteryUI();}activeTab="quiz";$$('[data-tab]').forEach(b=>b.classList.toggle("selected",b.dataset.tab==="quiz"));renderTab();showView("topicView");
}
function renderQuiz(){
 if(!activeQuiz)activeQuiz=activeQuizKind==="chapter"?buildChapterQuiz(activeQuizChapter.subject,activeQuizChapter.id):buildQuiz(currentTopic);
 const host=$("#tabContent"),isChapter=activeQuizKind==="chapter",total=activeQuiz.length;
 const heading=isChapter?`Souhrnný test ${activeQuizChapter.id}`:`Test: ${currentTopic.title}`;
 const intro=isChapter?`${total} náročnějších otázek ze všech ${curriculum[activeQuizChapter.subject].find(c=>c.id===activeQuizChapter.id).topics.length} podtémat kapitoly. Výsledek ověří kapitolu jako celek.`:`${total} konkrétní úlohy k podtématu. Otázky kladou důraz na výpočty, aplikaci pravidel a přesné porozumění.`;
 if(isChapter&&activeSpace==="Cermat"){
  const chapter=curriculum[activeQuizChapter.subject].find(c=>c.id===activeQuizChapter.id);
  host.innerHTML=`<div class="quiz-head"><p class="eyebrow">CERMAT · TEST KAPITOLY</p><h2>${escapeHtml(heading)}</h2><p class="muted small">10 původních úloh z dodaného zadání. Napiš odpovědi a po dokončení si u každé otevři řešení s vysvětlením.</p>${chapter.context?`<div class="cermat-context">${escapeHtml(chapter.context)}</div>`:""}${chapter.pageImage?`<img class="cermat-page-image" src="${chapter.pageImage}" alt="Schéma a zadání ke kapitole ${escapeHtml(chapter.id)}">`:""}</div><div id="quizQuestions">${activeQuiz.map((q,i)=>`<article class="quiz-question cermat-question"><b>${i+1}. ${escapeHtml(q.prompt)}</b><textarea class="note-area cermat-answer" rows="2" placeholder="Tvoje odpověď…" aria-label="Odpověď k úloze ${i+1}"></textarea><details class="cermat-solution"><summary>Zobrazit správné řešení</summary><p><b>${escapeHtml(q.answerText||"")}</b></p>${q.explanation&&q.explanation!==q.answerText?`<p class="muted small">${escapeHtml(q.explanation)}</p>`:""}</details></article>`).join("")}</div><div class="panel cermat-score"><label for="cermatScore"><b>Kolik úloh jsi vyřešila správně?</b></label><p class="muted small">Porovnej odpovědi s klíčem a zapiš vlastní skóre od 0 do 10.</p><input id="cermatScore" type="number" min="0" max="10" step="1" value="${chapter.lastTest?.score??""}" placeholder="0–10"><button class="primary" id="saveCermatScore">Uložit výsledek</button><div id="quizResult"></div></div>`;
  $("#saveCermatScore").onclick=()=>{
   const rawScore=$("#cermatScore").value.trim(),score=Number(rawScore);
   if(rawScore===""||!Number.isInteger(score)||score<0||score>10){toast("Zadej celé skóre od 0 do 10.");return;}
   const grade=score>=9?1:score>=8?2:score>=7?3:score>=5?4:5;
   const savedAt=new Date().toISOString();
   chapter.lastTest={date:savedAt,score,total:10,suggestedGrade:grade,answers:[...document.querySelectorAll(".cermat-answer")].map(x=>x.value)};chapter.mastery=grade;
   chapter.nextReview=new Date(Date.now()+({1:30,2:14,3:7,4:3,5:1}[grade])*86400000).toISOString();
   try{
    save();
    const stored=JSON.parse(getWorkspaceItem("mojeStudiumData")||"null");
    const storedChapter=stored?.curriculum?.[activeQuizChapter.subject]?.find(c=>c.id===activeQuizChapter.id);
    if(!storedChapter?.lastTest||storedChapter.lastTest.date!==savedAt||storedChapter.lastTest.score!==score)throw new Error("Výsledek se nepodařilo ověřit v úložišti.");
    $("#quizResult").innerHTML=`<div class="quiz-result" role="status" aria-live="polite"><h3>✓ Výsledek testu byl úspěšně uložen.</h3><p>Uložené skóre: <b>${score}/10</b> · Orientační známka: <b>${grade}</b>.</p><p class="muted small">Výsledek najdeš také v přehledu kapitoly. Uložení bylo ověřeno v tomto zařízení.</p><button class="secondary" id="retryCermat">Zopakovat test</button></div>`;
    toast("Výsledek testu byl úspěšně uložen.");
    $("#retryCermat").onclick=()=>startChapterQuiz(activeQuizChapter.subject,activeQuizChapter.id);
   }catch(error){
    $("#quizResult").innerHTML=`<div class="quiz-result" role="alert"><h3>Výsledek se nepodařilo uložit.</h3><p>Zkontroluj volné místo v úložišti prohlížeče a zkus to znovu.</p></div>`;
    toast("Uložení výsledku se nezdařilo.");
   }
  };return;
 }
 host.innerHTML=`<div class="quiz-head"><p class="eyebrow">${isChapter?"ZÁVĚREČNÉ OPAKOVÁNÍ KAPITOLY":"OVĚŘENÍ ZNALOSTÍ"}</p><h2>${escapeHtml(heading)}</h2><p class="muted small">${escapeHtml(intro)}</p></div><div id="quizQuestions">${activeQuiz.map((q,i)=>`<article class="quiz-question"><b>${i+1}. ${escapeHtml(q.prompt)}</b><div class="quiz-options">${q.options.map((o,j)=>`<label class="quiz-option"><input type="radio" name="quiz${i}" value="${j}" ${quizAnswers[i]===j?"checked":""}><span>${escapeHtml(o)}</span></label>`).join("")}</div></article>`).join("")}</div><button class="primary" id="submitQuiz">Vyhodnotit test</button><div id="quizResult"></div>`;
 activeQuiz.forEach((q,i)=>$$(`input[name="quiz${i}"]`).forEach(el=>el.onchange=()=>quizAnswers[i]=Number(el.value)));
 $("#submitQuiz").onclick=()=>{
  const missing=quizAnswers.filter(x=>x===null).length;if(missing){toast(`Ještě zodpověz ${missing} ${missing===1?"otázku":missing<5?"otázky":"otázek"}.`);return;}
  const score=quizAnswers.reduce((n,a,i)=>n+(a===activeQuiz[i].answer?1:0),0),percent=Math.round(score/total*100);
  const grade=percent>=90?1:percent>=80?2:percent>=65?3:percent>=50?4:5;
  if(isChapter){const ch=curriculum[activeQuizChapter.subject].find(c=>c.id===activeQuizChapter.id);ch.lastTest={date:new Date().toISOString(),score,total,suggestedGrade:grade};ch.nextReview=new Date(Date.now()+({1:30,2:14,3:7,4:3,5:1}[grade])*86400000).toISOString();save();}
  else{currentTopic.lastTest={date:new Date().toISOString(),score,total,suggestedGrade:grade};currentTopic.nextReview=new Date(Date.now()+({1:30,2:14,3:7,4:3,5:1}[grade])*86400000).toISOString();save();}
  const gradeText=isChapter?`Orientační známka za kapitolu: <b>${grade}</b>. Známky jednotlivých podtémat zůstávají beze změny.`:`Doporučená známka podle výsledku: <b>${grade}</b>.`;
  $("#quizResult").innerHTML=`<div class="quiz-result"><h3>Výsledek: ${score}/${total} (${percent} %)</h3><p>${gradeText}</p><div class="quiz-review">${activeQuiz.map((q,i)=>`<p><b>${i+1}. ${quizAnswers[i]===q.answer?"✓ Správně":"✗ Nesprávně"}</b><br><span>${escapeHtml(q.explanation)}</span></p>`).join("")}</div>${!isChapter?`<button class="secondary" id="applyQuizGrade">Nastavit známku ${grade}</button>`:""} <button class="text-button" id="retryQuiz">Zopakovat test</button></div>`;
  const apply=$("#applyQuizGrade");if(apply)apply.onclick=()=>{currentTopic.mastery=grade;$("#masterySlider").value=grade;updateMasteryUI();save();renderTab();toast(`Nastavena známka ${grade}.`);checkChapterCompletion(currentSubject,currentChapter);};
  $("#retryQuiz").onclick=()=>isChapter?startChapterQuiz(activeQuizChapter.subject,activeQuizChapter.id):startTopicQuiz();
 };
}
function checkChapterCompletion(subject,chapterId){
 const ch=curriculum[subject]?.find(c=>c.id===chapterId);if(!ch||!ch.topics.length)return false;
 if(ch.topics.every(t=>Number(t.mastery)===1)&&!ch.lastTest){startChapterQuiz(subject,chapterId);return true;}
 return false;
}
function renderTab(){const host=$("#tabContent");if(activeSpace==="Cermat"&&activeTab==="theory"){host.innerHTML=`<h2>Vysvětlení učiva</h2><div class="cermat-context cermat-rich-text">${escapeHtml(currentTopic.theory||"Vysvětlení zatím není k dispozici.").replace(/\n/g,"<br><br>").replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>")}</div>`;}else if(activeSpace==="Cermat"&&activeTab==="examples"){host.innerHTML=`<h2>Ukázkové úlohy</h2><p class="muted small">Vybrané úlohy z testu kapitoly.</p>${(currentTopic.chapterTests||[]).slice(0,3).map((q,i)=>`<article class="quiz-question cermat-question"><b>${i+1}. ${escapeHtml(q.prompt)}</b><details class="cermat-solution"><summary>Zobrazit řešení</summary><p>${escapeHtml(q.answerText||q.explanation||"")}</p></details></article>`).join("")}`;}else if(activeTab==="theory"){host.innerHTML=currentTopic.theory?`<h2>Vysvětlení</h2><p>${escapeHtml(currentTopic.theory)}</p>`:`<h2>Vysvětlení</h2><p class="muted">Výklad tohoto podtématu připravujeme. Zatím si můžeš zapsat vlastní poznámky.</p>`;}
else if(activeTab==="examples"){host.innerHTML=currentTopic.examples?`<h2>Ukázkový příklad</h2><p>${escapeHtml(currentTopic.examples)}</p>`:`<h2>Ukázkové příklady</h2><p class="muted">Příklady s postupem řešení pro toto podtéma budou doplněny v další obsahové aktualizaci.</p>`;}
else if(activeTab==="quiz"){renderQuiz();}
else if(activeTab==="note"){host.innerHTML=`<h2>Moje poznámka</h2><p class="muted small">Zapiš si vlastní vysvětlení, vzorce, otázky nebo připomínky. Ukládá se automaticky.</p><textarea id="noteArea" class="note-area" placeholder="Sem napiš svoji poznámku…"></textarea><p class="save-hint" id="saveHint">Poznámka se ukládá automaticky.</p>`;$("#noteArea").value=currentTopic.note||"";$("#noteArea").addEventListener("input",e=>{currentTopic.note=e.target.value;save();$("#saveHint").textContent="✓ Uloženo v tomto zařízení";});}
else if(activeTab==="overview"){host.innerHTML=activeSpace==="Cermat"?`<h2>Přehled tématu</h2><div class="cermat-context cermat-rich-text">${escapeHtml(currentTopic.overview||currentTopic.context||"Přehled zatím není k dispozici.").replace(/\n/g,"<br><br>")}</div><div class="status-line" style="margin-top:14px">Vlastní známka: ${currentTopic.mastery||5}/5 · ${descriptions[currentTopic.mastery||5]}</div><p class="muted small">Poslední test: ${currentTopic.lastTest?`${currentTopic.lastTest.score}/10`:"zatím nevyplněn"}.</p>`:`<h2>Co se naučit</h2><p class="muted">Toto podtéma patří do kapitoly <b>${currentChapter}</b>. Postupně si doplň vlastní teorii, vzorce a příklady do poznámek.</p><div class="status-line" style="margin-top:14px">Známka: ${currentTopic.mastery}/5 · ${descriptions[currentTopic.mastery]}</div><p class="muted small" style="margin-top:12px">Označení a přesný soulad s oficiálními osnovami EJU/MEXT je potřeba ověřit podle konkrétní univerzity a aktuálních požadavků.</p>`;}
else if(activeTab==="practice"&&activeSpace==="Cermat"){host.innerHTML=`<h2>Test kapitoly</h2><p class="muted">Ověř si znalosti v deseti otevřených úlohách. Řešení si můžeš zobrazit u každé úlohy.</p><button class="primary" id="startCermatTopicTest">${currentTopic.lastTest?"Zopakovat test":"Spustit test (10 úloh)"}</button>${currentTopic.lastTest?`<p class="muted small">Poslední výsledek: ${currentTopic.lastTest.score}/10 · ${new Date(currentTopic.lastTest.date).toLocaleDateString("cs-CZ")}</p>`:""}`;$("#startCermatTopicTest").onclick=()=>startChapterQuiz(currentSubject,currentChapter);}else if(activeTab==="practice"){const ch=curriculum[currentSubject].find(c=>c.id===currentChapter);const complete=ch&&ch.topics.every(t=>Number(t.mastery)===1);const questionCount=Array.isArray(currentTopic.questions)&&currentTopic.questions.length?currentTopic.questions.length:10;host.innerHTML=`<h2>Test z podtématu</h2><p class="muted">Ověř si znalosti ${questionCount} konkrétními úlohami z tohoto podtématu.</p><button class="primary" id="startQuiz">Spustit test (${questionCount} ${questionCount===1?"otázka":questionCount<5?"otázky":"otázek"})</button>${currentTopic.lastTest?`<p class="muted small">Poslední výsledek: ${currentTopic.lastTest.score}/${currentTopic.lastTest.total||10} · ${new Date(currentTopic.lastTest.date).toLocaleDateString("cs-CZ")}</p>`:""}${complete?`<div class="status-line" style="margin-top:16px"><b>Kapitola ${currentChapter} je dokončena.</b><p class="muted small">Všechna podtémata mají známku 1. Můžeš spustit souhrnný test kapitoly.</p><button class="secondary" id="startChapterQuiz">Spustit souhrnný test (18 otázek)</button></div>`:""}`;$("#startQuiz").onclick=startTopicQuiz;const cb=$("#startChapterQuiz");if(cb)cb.onclick=()=>startChapterQuiz(currentSubject,currentChapter);}
else{host.innerHTML=`<h2>Přehled</h2>`;}}
function recordStudy(){const now=new Date();currentTopic.lastStudied=now.toISOString();currentTopic.history=currentTopic.history||[];currentTopic.history.push({date:now.toISOString(),mastery:currentTopic.mastery});studyLog.push({date:now.toISOString(),subject:currentSubject,chapter:currentChapter,topic:currentTopic.title});save();toast("Studium zaznamenáno");}
function renderStats(){const items=allTopics(),p=pct(items);$("#statsRing").style.setProperty("--progress",p+"%");$("#statsPct").textContent=p+"%";$("#statsDone").textContent=`${mastered(items)} z ${items.length} témat zvládnuto`;$("#subjectStats").innerHTML=SUBJECTS.map(s=>{const a=activeSpace==="Cermat"?curriculum[s].map(c=>({mastery:c.lastTest?.suggestedGrade??c.mastery??5})):curriculum[s].flatMap(c=>c.topics),v=pct(a);return `<div class="stat-line"><span>${ICONS[s]} ${s}</span><div class="stat-track"><span style="width:${v}%;background:${COLORS[s]}"></span></div><b>${v}%</b></div>`}).join("");
$("#levelStats").innerHTML=[1,2,3,4,5].map(n=>{const count=items.filter(t=>t.mastery===n).length;return `<div class="level-row"><b>${n} / 5</b><div class="stat-track"><span style="width:${items.length?count/items.length*100:0}%"></span></div><span>${count}</span></div>`}).join("");
renderStudyCalendar();renderYearChart();
const weak=items.filter(t=>t.mastery>=3).sort((a,b)=>b.mastery-a.mastery).slice(0,5);$("#weakTopics").innerHTML=weak.length?weak.map(t=>`<div class="weak-item"><span>${t.chapter} · ${t.title}<br><small class="muted">${t.subject}</small></span><b>${t.mastery}</b></div>`).join(""):`<p class="muted">Zatím žádná témata k doporučenému zlepšení.</p>`;}
function dateKey(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function activitiesForDate(d){const key=dateKey(d);return studyLog.filter(x=>{const dt=new Date(x.date);return !Number.isNaN(dt.getTime())&&dateKey(dt)===key;});}
function renderStudyCalendar(){const year=calendarMonth.getFullYear(),month=calendarMonth.getMonth();
 const names=["Leden","Únor","Březen","Duben","Květen","Červen","Červenec","Srpen","Září","Říjen","Listopad","Prosinec"];
 $("#calendarMonth").textContent=`${names[month]} ${year}`;
 const first=new Date(year,month,1),offset=(first.getDay()+6)%7,total=new Date(year,month+1,0).getDate();
 if(!selectedCalendarDate||!selectedCalendarDate.startsWith(`${year}-${String(month+1).padStart(2,"0")}`)){const today=new Date();selectedCalendarDate=dateKey(today.getFullYear()===year&&today.getMonth()===month?today:first);}
 const headers=["Po","Út","St","Čt","Pá","So","Ne"];
 let html=headers.map(x=>`<div class="calendar-weekday">${x}</div>`).join("");
 for(let i=0;i<offset;i++)html+='<div class="calendar-empty"></div>';
 for(let day=1;day<=total;day++){const d=new Date(year,month,day),acts=activitiesForDate(d),key=dateKey(d),selected=selectedCalendarDate===key;html+=`<button class="calendar-day ${acts.length?'has-activity':''} ${selected?'selected':''}" data-date="${key}"><span>${day}</span>${acts.length?`<i>${acts.length}</i>`:''}</button>`;}
 $("#studyCalendar").innerHTML=html;
 $$("[data-date]").forEach(b=>b.onclick=()=>{selectedCalendarDate=b.dataset.date;renderStudyCalendar();renderCalendarDetail(new Date(`${selectedCalendarDate}T12:00:00`));});
 const next=new Date(year,month+1,1),now=new Date();$("#calendarNext").disabled=next>new Date(now.getFullYear(),now.getMonth(),1);
 renderCalendarDetail(new Date(`${selectedCalendarDate}T12:00:00`));
}
function renderCalendarDetail(date){const acts=activitiesForDate(date),fmt=new Intl.DateTimeFormat("cs-CZ",{day:"numeric",month:"long",year:"numeric"}),key=dateKey(date);
 $("#calendarDetail").innerHTML=`<b>${fmt.format(date)}</b>`+(acts.length?`<p class="muted small">${acts.length} zaznamenaných aktivit</p><div class="calendar-activity-list">${acts.map(a=>`<div><b>${escapeHtml(a.subject||"Studium")}</b><span>${escapeHtml(a.chapter||"")} · ${escapeHtml(a.topic||"")}</span></div>`).join("")}</div><button class="text-button danger" id="deleteSelectedDay">Smazat aktivity tohoto dne</button>`:`<p class="muted small">V tento den nemáš zaznamenanou žádnou studijní aktivitu.</p>`);
 const del=$("#deleteSelectedDay");if(del)del.onclick=()=>deleteHistoryRange(key,key,`den ${fmt.format(date)}`);
}
function deleteHistoryRange(from,to,label){
 if(!from||!to){toast("Vyber počáteční i koncové datum.");return;}
 if(from>to){toast("Počáteční datum musí být před koncovým.");return;}
 const matches=studyLog.filter(x=>{const d=new Date(x.date);return !Number.isNaN(d.getTime())&&dateKey(d)>=from&&dateKey(d)<=to;});
 if(!matches.length){toast("Ve vybraném období nejsou žádné aktivity.");return;}
 if(!confirm(`Opravdu chceš smazat ${matches.length} aktivit (${label})? Tuto změnu nelze vrátit.`))return;
 const ids=new Map();for(const a of matches){const k=[a.subject,a.chapter,a.topic,dateKey(new Date(a.date))].join("|");ids.set(k,(ids.get(k)||0)+1);}
 studyLog=studyLog.filter(x=>{const d=new Date(x.date);return Number.isNaN(d.getTime())||dateKey(d)<from||dateKey(d)>to;});
 // Odstraň také odpovídající záznamy v historii jednotlivých témat.
 for(const subject of SUBJECTS)for(const chapter of curriculum[subject]||[])for(const topic of chapter.topics||[]){
  if(!Array.isArray(topic.history))continue;
  topic.history=topic.history.filter(h=>{const d=new Date(h.date);return Number.isNaN(d.getTime())||dateKey(d)<from||dateKey(d)>to;});
  const latest=topic.history[topic.history.length-1];topic.lastStudied=latest?.date||null;
 }
 save();renderStats();toast(`Smazáno ${matches.length} aktivit.`);
}
function renderYearChart(){const now=new Date(),months=[];for(let i=11;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1),count=studyLog.filter(x=>{const a=new Date(x.date);return !Number.isNaN(a.getTime())&&a.getFullYear()===d.getFullYear()&&a.getMonth()===d.getMonth();}).length;months.push({label:new Intl.DateTimeFormat("cs-CZ",{month:"short"}).format(d),count});}
 const max=Math.max(1,...months.map(x=>x.count));$("#yearChart").innerHTML=months.map(m=>`<div class="year-col"><div class="year-value">${m.count||""}</div><div class="year-bar" style="height:${Math.max(3,m.count/max*90)}px"></div><small>${m.label}</small></div>`).join("");
}
$("#calendarPrev").onclick=()=>{calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()-1,1);selectedCalendarDate=null;renderStudyCalendar();};
$("#calendarNext").onclick=()=>{calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+1,1);selectedCalendarDate=null;renderStudyCalendar();};
$("#deleteRange").onclick=()=>deleteHistoryRange($("#historyFrom").value,$("#historyTo").value,"vybrané období");
$("#deleteAllHistory").onclick=()=>{if(!studyLog.length){toast("Historie je už prázdná.");return;}if(!confirm(`Opravdu chceš smazat celou historii (${studyLog.length} aktivit)? Poznámky a úrovně znalostí zůstanou zachované.`))return;studyLog=[];for(const subject of SUBJECTS)for(const chapter of curriculum[subject]||[])for(const topic of chapter.topics||[]){topic.history=[];topic.lastStudied=null;}save();renderStats();toast("Celá historie byla smazána.");};
function planChapterWeights(text,subject){
 const prefix={Matematika:"M",Fyzika:"F",Chemie:"CH"}[subject];
 const weights={};
 if(!prefix)return weights;
 // The eighth semester is dedicated to cumulative revision of all topics.
 if(text.includes("Opakování a zkoušky")){
  for(const ch of curriculum[subject])weights[ch.id]=1;
  return weights;
 }
 const re=new RegExp(prefix+"(\\d+)(?:\\s*[–-]\\s*"+prefix+"?(\\d+))?","g");
 let m;
 while((m=re.exec(text))!==null){
  const a=Number(m[1]),b=m[2]?Number(m[2]):a;
  for(let n=a;n<=b;n++)weights[prefix+n]=1;
 }
 // M19 is intentionally split across the second half of year 3 and first half of year 4.
 if(subject==="Matematika"&&text.includes("začátek M19"))weights.M19=0.5;
 if(subject==="Matematika"&&text.includes("Dokončení M19"))weights.M19=0.5;
 return weights;
}
function planProgress(subject,text){
 if(activeSpace==="Cermat"){
  const prefix=subject==="Čeština"?"C":subject==="Matematika"?"M":null;
  if(!prefix)return {percent:0,parts:[],total:0};
  const match=text.match(new RegExp("^"+prefix+"(\\d+)(?:\\s*[–-]\\s*"+prefix+"?(\\d+))?$"));
  if(!match)return {percent:0,parts:[],total:0};
  const first=Number(match[1]),last=Number(match[2]||match[1]);
  const chapters=(curriculum[subject]||[]).filter(ch=>{const n=Number(String(ch.id).replace(prefix,""));return n>=first&&n<=last;});
  const done=chapters.filter(ch=>Number(ch.lastTest?.suggestedGrade??ch.mastery)===1).length;
  return {percent:chapters.length?Math.round(done/chapters.length*100):0,parts:chapters,total:chapters.length};
 }
 const weights=planChapterWeights(text,subject);let total=0,done=0,parts=[];
 for(const [id,weight] of Object.entries(weights)){
  const chapter=curriculum[subject].find(c=>c.id===id);if(!chapter)continue;
  const topics=chapter.topics||[];total+=topics.length*weight;
  done+=topics.filter(t=>Number(t.mastery)===1).length*weight;
  parts.push({id,weight,percent:topics.length?Math.round(topics.filter(t=>Number(t.mastery)===1).length/topics.length*100):0});
 }
 return {percent:total?Math.round(done/total*100):0,parts,total};
}
function renderPlan(){
 const subjectKeys=SUBJECTS;
 const subjectClass={Matematika:"math",Fyzika:"physics",Chemie:"chem",Čeština:"czech"};
 const subjectColors={Matematika:"#2863d8",Fyzika:"#159bb0",Chemie:"#7950c8",Čeština:"#b56b38"};
 const plans=activeSpace==="Cermat"?[
  ["1. měsíc","C01–C07","M01–M09"],
  ["2. měsíc","C08–C15","M10–M18"],
  ["3. měsíc · dokončení a opakování","C16–C22","M19–M26"]
 ]:semesterPlan;
 const heading=$("#planView .page-heading .muted");
 if(heading)heading.textContent=activeSpace==="Cermat"?"Celý plán Cermat je rozvržený do tří měsíců. V posledním měsíci dokončíš zbývající kapitoly a zopakuješ probrané učivo.":"Orientační rozvržení učiva do osmi pololetí. Pořadí si můžeš upravit vlastním tempem.";
 $("#semesterList").innerHTML=plans.map((semester,i)=>{
  const rows=subjectKeys.map((subject,j)=>{
   const progress=planProgress(subject,semester[j+1]);
   const label=semester[j+1];
   return `<div class="plan-subject ${subjectClass[subject]}"><div class="plan-subject-head"><b>${subject}</b><span>${progress.percent}%</span></div><div class="plan-track" role="progressbar" aria-label="Pokrok ${subject}, ${semester[0]}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.percent}"><span style="width:${progress.percent}%;background:${subjectColors[subject]}"></span></div><div class="plan-subject-detail">${escapeHtml(label)} · ${progress.total} kapitol</div></div>`;
  }).join("");
  return `<details class="semester" ${i===0?"open":""}><summary>${semester[0]}</summary><div class="semester-content plan-content">${rows}</div></details>`;
 }).join("");
}
function applyTheme(t){if(!["light","dark","soft"].includes(t))t="light";document.body.classList.remove("dark","soft");if(t==="dark")document.body.classList.add("dark");if(t==="soft")document.body.classList.add("soft");localStorage.setItem("mojeStudiumTheme",t);$$("[data-theme]").forEach(b=>b.classList.toggle("active",b.dataset.theme===t));}
$$(".nav-item").forEach(b=>b.onclick=()=>{const id=b.dataset.view;if(id==="statsView")renderStats();if(id==="homeView")renderHome();showView(id);});
// V44: delegated navigation fallback, independent of tools rendering.
document.addEventListener('click',function(event){
 const button=event.target&&event.target.closest?event.target.closest('.nav-item[data-view]'):null;
 if(!button)return;
 const id=button.dataset.view;
 if(id==='statsView')renderStats();
 if(id==='homeView')renderHome();
 if(id==='planView')renderPlan();
 showView(id);
},true);

$$("[data-back='home']").forEach(b=>b.onclick=()=>{renderHome();showView("homeView");});
$("#topicBack").onclick=$("#topicBack2").onclick=()=>{openSubject(currentSubject);};
$$("[data-tab]").forEach(b=>b.onclick=()=>{activeTab=b.dataset.tab;$$("[data-tab]").forEach(x=>x.classList.toggle("selected",x===b));renderTab();});
function handleMasteryChange(e){
 const previous=Number(currentTopic.mastery||5);
 currentTopic.mastery=Number(e.target.value);
 updateMasteryUI();
 try{save();}catch(err){toast("Známka se zatím nepodařila uložit. Zkontroluj úložiště prohlížeče.");}
 if(currentTopic.mastery===1&&previous!==1){
  if(activeSpace==="Cermat"){
   const go=confirm("Nastavila jsi této kapitole známku 1 (výborně). Chceš nyní spustit test této kapitoly?");
   if(go)startChapterQuiz(currentSubject,currentChapter);
   return;
  }
  const chapter=curriculum[currentSubject].find(c=>c.id===currentChapter);
  const complete=chapter&&chapter.topics.every(t=>Number(t.mastery)===1);
  if(complete){checkChapterCompletion(currentSubject,currentChapter);return;}
  const go=confirm("Označila jsi toto téma známkou 1 (výborně). Chceš si znalosti ověřit krátkým testem se třemi úlohami?");
  if(go)startTopicQuiz();
 }
}
$("#masterySlider").oninput=handleMasteryChange;
$("#studyDone").onclick=()=>{recordStudy();renderHome();};
$("#brandHome").onclick=()=>{renderHome();showView("homeView");};
$$("[data-theme]").forEach(b=>b.onclick=()=>applyTheme(b.dataset.theme));
$("#exportData").onclick=()=>{const blob=new Blob([JSON.stringify({curriculum,studyLog,exportedAt:new Date().toISOString()},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="moje-studium-zaloha.json";a.click();URL.revokeObjectURL(a.href);toast("Záloha připravena");};
$("#importData").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!d.curriculum)throw Error();curriculum=d.curriculum;studyLog=d.studyLog||[];save();renderHome();renderStats();toast("Záloha obnovena");}catch(err){toast("Soubor se nepodařilo načíst");}e.target.value="";};
$("#resetData").onclick=()=>{if(confirm("Opravdu chceš smazat všechna osobní data v tomto studijním prostoru? Ostatní prostory zůstanou beze změny.")){["mojeStudiumData","mojeStudiumTimer","mojeStudiumLanguage","mojeStudiumQuestionBank","mojeStudiumMistakes","mojeStudiumBookmarks","mojeStudiumWeeklyGoal","mojeStudiumExamNotes"].forEach(removeWorkspaceItem);location.reload();}};

const NETWORK_SETTINGS_CACHE="moje-studium-settings";
const NETWORK_MODE_KEY="mojeStudiumNetworkMode";
function currentNetworkMode(){const v=localStorage.getItem(NETWORK_MODE_KEY)||"auto";return ["auto","online","offline"].includes(v)?v:"auto";}
async function persistNetworkMode(mode){localStorage.setItem(NETWORK_MODE_KEY,mode);try{if("caches" in window){const cache=await caches.open(NETWORK_SETTINGS_CACHE);await cache.put(new URL("__network_mode__",location.href).href,new Response(mode,{headers:{"Content-Type":"text/plain"}}));}}catch(e){}}
function refreshNetworkStatus(){const mode=currentNetworkMode(),connected=navigator.onLine;const labels={auto:"Automaticky",online:"Online",offline:"Offline"};const badge=$("#offlineBadge");if(badge)badge.textContent=(connected?"● Online · ":"● Bez internetu · ")+labels[mode];$$("[data-network-mode]").forEach(b=>b.classList.toggle("active",b.dataset.networkMode===mode));const help=$("#networkModeHelp");if(help)help.textContent=mode==="offline"?"Offline režim: aplikace používá uložené soubory a nezkouší stahovat nové. Pro aktualizace přepni na Online.":mode==="online"?"Online režim: aplikace upřednostní aktuální soubory z internetu; při výpadku použije uloženou kopii.":"Automaticky: aplikace zkusí načíst aktuální soubory a při výpadku internetu použije uloženou kopii.";}
$$("[data-network-mode]").forEach(b=>b.addEventListener("click",async()=>{await persistNetworkMode(b.dataset.networkMode);refreshNetworkStatus();toast("Režim změněn. Nastavení se použije při dalším načtení aplikace.");}));
window.addEventListener("online",refreshNetworkStatus);window.addEventListener("offline",refreshNetworkStatus);


// === Rozšíření: denní plán, časovač, milníky, opakování, mapa znalostí a jazyky ===
let timerInterval=null;
let activeTimer=(()=>{try{return JSON.parse(getWorkspaceItem("mojeStudiumTimer")||"null")}catch(e){return null}})();
let languageMode=getWorkspaceItem("mojeStudiumLanguage")||"cs";
const TERM_GLOSSARY={
 "Přirozená, celá a racionální čísla":["natural numbers — přirozená čísla — 自然数","integers — celá čísla — 整数","rational numbers — racionální čísla — 有理数"],
 "Reálná a komplexní čísla":["real numbers — reálná čísla — 実数","complex numbers — komplexní čísla — 複素数","imaginary unit — imaginární jednotka — 虚数単位"],
 "Lineární rovnice a nerovnice":["linear equation — lineární rovnice — 一次方程式","inequality — nerovnice — 不等式","solution set — množina řešení — 解集合"],
 "Kvadratické rovnice a funkce":["quadratic equation — kvadratická rovnice — 二次方程式","parabola — parabola — 放物線","discriminant — diskriminant — 判別式"],
 "Funkce a jejich vlastnosti":["function — funkce — 関数","domain — definiční obor — 定義域","range — obor hodnot — 値域"],
 "Goniometrie":["trigonometry — goniometrie — 三角法","sine — sinus — 正弦","cosine — kosinus — 余弦","tangent — tangens — 正接"],
 "Derivace":["derivative — derivace — 導関数","instantaneous rate of change — okamžitá rychlost změny — 瞬間変化率","tangent line — tečna — 接線"],
 "Integrály":["integral — integrál — 積分","antiderivative — primitivní funkce — 原始関数","definite integral — určitý integrál — 定積分"],
 "Vektory":["vector — vektor — ベクトル","scalar product — skalární součin — 内積","magnitude — velikost — 大きさ"],
 "Kinematika":["kinematics — kinematika — 運動学","velocity — rychlost — 速度","acceleration — zrychlení — 加速度","displacement — posunutí — 変位"],
 "Dynamika":["dynamics — dynamika — 動力学","force — síla — 力","momentum — hybnost — 運動量","Newton's laws — Newtonovy zákony — ニュートンの法則"],
 "Práce, energie a výkon":["work — práce — 仕事","energy — energie — エネルギー","power — výkon — 仕事率","conservation of energy — zákon zachování energie — エネルギー保存則"],
 "Elektrostatika":["electrostatics — elektrostatika — 静電気学","electric charge — elektrický náboj — 電荷","electric field — elektrické pole — 電場","potential — potenciál — 電位"],
 "Elektrický proud":["electric current — elektrický proud — 電流","voltage — napětí — 電圧","resistance — odpor — 抵抗","Ohm's law — Ohmův zákon — オームの法則"],
 "Atomy a atomová struktura":["atom — atom — 原子","proton — proton — 陽子","neutron — neutron — 中性子","electron — elektron — 電子","atomic number — protonové číslo — 原子番号"],
 "Periodická soustava prvků":["periodic table — periodická tabulka — 周期表","group — skupina — 族","period — perioda — 周期","electronegativity — elektronegativita — 電気陰性度"],
 "Chemická vazba":["chemical bond — chemická vazba — 化学結合","ionic bond — iontová vazba — イオン結合","covalent bond — kovalentní vazba — 共有結合","bond polarity — polarita vazby — 結合の極性"],
 "Chemické reakce a rovnice":["chemical reaction — chemická reakce — 化学反応","reactant — reaktant — 反応物","product — produkt — 生成物","reaction equation — chemická rovnice — 化学反応式"],
 "Kyseliny a zásady":["acid — kyselina — 酸","base — zásada — 塩基","pH — pH — pH","neutralization — neutralizace — 中和"],
 "Termochemie":["thermochemistry — termochemie — 熱化学","enthalpy — entalpie — エンタルピー","exothermic — exotermický — 発熱性","endothermic — endotermický — 吸熱性"]
};
function topicReviewDate(t){if(t.nextReview)return new Date(t.nextReview);if(t.lastStudied){const d=new Date(t.lastStudied);d.setDate(d.getDate()+({1:30,2:14,3:7,4:3,5:1}[Number(t.mastery)]||7));return d;}return null;}
function dueTopics(){const now=new Date();return allTopics().filter(t=>{const d=topicReviewDate(t);return d&&d<=now;}).sort((a,b)=>{const da=topicReviewDate(a),db=topicReviewDate(b);return da-db||b.mastery-a.mastery;});}
function recommendedTopics(){const all=allTopics(),due=dueTopics(),seen=new Set();const result=[];for(const t of [...due,...all.filter(x=>x.mastery>=3).sort((a,b)=>b.mastery-a.mastery),...all.filter(x=>!x.lastStudied)]){const k=t.subject+'|'+t.chapter+'|'+t.title;if(!seen.has(k)){seen.add(k);result.push(t);}if(result.length>=3)break;}return result;}
function renderDailyPlan(){const host=$("#dailyPlan");if(!host)return;const tasks=recommendedTopics();host.innerHTML=tasks.length?tasks.map((t,i)=>{const due=topicReviewDate(t);const reason=due&&due<=new Date()?"Čas na opakování":t.mastery>=3?`Procvičit · známka ${t.mastery}`:"Nové téma";return `<div class="daily-task"><span><b>${i+1}. ${escapeHtml(t.chapter)} · ${escapeHtml(t.title)}</b><small>${escapeHtml(t.subject)} · ${reason}</small></span><button data-daily="${encodeURIComponent(t.subject+'|'+t.chapter+'|'+t.title)}">Otevřít</button></div>`}).join(""):'<p class="daily-empty">Zatím nemáš žádné doporučené úkoly. Přidej si první studijní aktivitu.</p>';
 $$('[data-daily]').forEach(b=>b.onclick=()=>{const [s,c,title]=decodeURIComponent(b.dataset.daily).split('|');openTopic(s,c,title);});}
function totalStudySeconds(){return studyLog.reduce((n,x)=>n+(Number(x.durationSeconds)||0),0);}
function renderMilestones(){const host=$("#milestones");if(!host)return;const topics=allTopics(),done=topics.filter(t=>t.mastery===1).length,tests=topics.filter(t=>t.lastTest).length+SUBJECTS.reduce((n,s)=>n+curriculum[s].reduce((a,c)=>a+(c.lastTest?1:0),0),0),chapters=SUBJECTS.reduce((n,s)=>n+curriculum[s].filter(c=>activeSpace==="Cermat"?Boolean(c.lastTest&&c.lastTest.suggestedGrade<=2):c.topics.every(t=>t.mastery===1)).length,0),hours=totalStudySeconds()/3600,days=new Set(studyLog.map(x=>new Date(x.date).toDateString())).size;
 const items=[['🌱','První krok','Zaznamenala jsi první studijní aktivitu.',studyLog.length>0],['📘','10 jedniček',`${done}/10 podtémat se známkou 1.`,done>=10],['🏅','50 jedniček',`${done}/50 podtémat se známkou 1.`,done>=50],['🧠','První kapitola',`${chapters}/1 kompletně zvládnutá kapitola.`,chapters>=1],['📝','10 testů',`${tests}/10 dokončených testů.`,tests>=10],['⏱️','První hodina',`${hours.toFixed(1)}/1 hodina soustředěného studia.`,hours>=1],['🔥','Studijní týden',`${days}/7 různých studijních dnů.`,days>=7],['🎓','Všechna témata',`${done}/${topics.length} podtémat se známkou 1.`,done===topics.length]];
 host.innerHTML=items.map(x=>`<div class="milestone ${x[3]?'':'locked'}"><div class="medal">${x[0]}</div><b>${x[1]} ${x[3]?'✓':'🔒'}</b><small>${x[2]}</small></div>`).join("");}
function formatClock(seconds){const h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),s=Math.floor(seconds%60);return [h,m,s].map(x=>String(x).padStart(2,'0')).join(':');}
function timerElapsed(){if(!activeTimer)return 0;return Math.max(0,Number(activeTimer.elapsedSeconds)||0)+(activeTimer.startedAt?Math.max(0,Math.floor((Date.now()-activeTimer.startedAt)/1000)):0);}
function timerTotals(subject,chapter,topic){
 const rows=studyLog.filter(x=>x.type==='time'&&x.subject===subject&&(!chapter||x.chapter===chapter)&&(!topic||x.topic===topic));
 return rows.reduce((n,x)=>n+(Number(x.durationSeconds)||0),0);
}
function refreshTimerUI(){
 const display=$("#timerDisplay");
 const belongs=activeTimer&&activeTimer.subject===currentSubject&&activeTimer.chapter===currentChapter&&activeTimer.topic===(currentTopic?.title||"");
 if(display)display.textContent=belongs?formatClock(timerElapsed()):'00:00:00';
 const start=$("#timerStart"),pause=$("#timerPause"),stop=$("#timerStop");
 if(start){start.disabled=!!activeTimer&&!activeTimer.paused;start.textContent=activeTimer&&activeTimer.paused&&belongs?'▶ Pokračovat':'▶ Spustit';}
 if(pause)pause.disabled=!belongs||!!activeTimer?.paused;
 if(stop)stop.disabled=!belongs;
 const status=$("#timerStatus");
 if(status)status.textContent=!activeTimer?'Čas můžeš spustit, pozastavit a později v něm pokračovat.':!belongs?`Právě měříš: ${activeTimer.subject} · ${activeTimer.chapter} · ${activeTimer.topic}`:activeTimer.paused?'Časovač je pozastavený. Můžeš v něm pokračovat nebo měření ukončit.':`Běží časovač: ${activeTimer.subject} · ${activeTimer.chapter} · ${activeTimer.topic}`;
 const topicTotal=timerTotals(currentSubject,currentChapter,currentTopic?.title||"")+(belongs?timerElapsed():0);
 const subjectTotal=timerTotals(currentSubject,null,null)+(activeTimer&&activeTimer.subject===currentSubject?timerElapsed():0);
 const totals=$("#timerTotals");
 if(totals)totals.innerHTML=`<div><span>Celkem toto téma</span><b>${formatClock(topicTotal)}</b></div><div><span>Celkem předmět ${escapeHtml(currentSubject)}</span><b>${formatClock(subjectTotal)}</b></div>`;
}
function persistActiveTimer(){if(activeTimer)setWorkspaceItem('mojeStudiumTimer',JSON.stringify(activeTimer));else removeWorkspaceItem('mojeStudiumTimer');}
function startStudyTimer(){
 if(activeTimer){
  if(activeTimer.subject!==currentSubject||activeTimer.chapter!==currentChapter||activeTimer.topic!==currentTopic?.title){toast('Nejdřív dokonči nebo pozastav aktuální měření.');return;}
  if(!activeTimer.paused){toast('Časovač už běží.');return;}
  activeTimer.paused=false;activeTimer.startedAt=Date.now();persistActiveTimer();
 }else{
  if(!currentTopic)return;
  activeTimer={startedAt:Date.now(),elapsedSeconds:0,paused:false,subject:currentSubject,chapter:currentChapter,topic:currentTopic.title};
  persistActiveTimer();
 }
 if(!timerInterval)timerInterval=setInterval(refreshTimerUI,1000);
 refreshTimerUI();toast(activeTimer.elapsedSeconds?'Měření pokračuje.':'Časovač spuštěn.');
}
function pauseStudyTimer(){
 if(!activeTimer||activeTimer.paused)return;
 activeTimer.elapsedSeconds=timerElapsed();activeTimer.startedAt=null;activeTimer.paused=true;persistActiveTimer();refreshTimerUI();toast('Časovač pozastaven. Čas zůstává uložený.');
}
function stopStudyTimer(){
 if(!activeTimer)return;
 const elapsed=timerElapsed();
 if(elapsed>0)studyLog.push({date:new Date().toISOString(),subject:activeTimer.subject,chapter:activeTimer.chapter,topic:activeTimer.topic,durationSeconds:elapsed,type:'time'});
 activeTimer=null;persistActiveTimer();save();refreshTimerUI();renderMilestones();renderDailyPlan();if($('#statsView').classList.contains('active'))renderStats();toast(`Uloženo ${formatClock(elapsed)} studia.`);
}
function renderTopicTimer(){
 // Backward compatibility with a timer saved by V38.
 if(activeTimer&&activeTimer.elapsedSeconds===undefined){activeTimer.elapsedSeconds=0;activeTimer.paused=false;}
 refreshTimerUI();
 const start=$("#timerStart"),pause=$("#timerPause"),stop=$("#timerStop");
 if(start)start.onclick=startStudyTimer;
 if(pause)pause.onclick=pauseStudyTimer;
 if(stop)stop.onclick=stopStudyTimer;
}
function languageTermsFor(topic){return TERM_GLOSSARY[topic.title]||[];}
function renderTopicLanguage(){const host=$("#topicLanguage");if(!host||!currentTopic)return;const labels={cs:'Čeština',en:'English',ja:'日本語'},terms=languageTermsFor(currentTopic);let html=`<p class="muted small">Aktuální režim: <b>${labels[languageMode]}</b></p>`;
 if(languageMode==='cs')html+='<p class="language-note">Přepni na angličtinu nebo japonštinu pro zobrazení odborných ekvivalentů.</p>';
 else if(terms.length){html+='<div class="language-terms">'+terms.map(line=>{const parts=line.split(' — ');const value=languageMode==='en'?parts[0]:parts[2];return `<div class="language-term"><b>${escapeHtml(parts[1]||'Termín')}</b><span>${escapeHtml(value||parts[0])}</span></div>`}).join('')+'</div>';}
 else html+=`<p class="language-note">Pro toto konkrétní podtéma zatím není v offline slovníčku ověřený překlad. Český název: <b>${escapeHtml(currentTopic.title)}</b>. Nechci zobrazit nepřesný automatický překlad.</p>`;
 host.innerHTML=html;}
function setLanguage(mode){languageMode=mode;setWorkspaceItem('mojeStudiumLanguage',mode);$$('.language-choice').forEach(b=>b.classList.toggle('active',b.dataset.language===mode));renderTopicLanguage();}
function renderKnowledgeMap(){const host=$("#knowledgeMap");if(!host)return;const palette={1:'#2863d8',2:'#5b8de5',3:'#159bb0',4:'#d4a044',5:'#c8ceda'};host.innerHTML=SUBJECTS.map(s=>`<div class="knowledge-subject"><h3>${ICONS[s]} ${s}</h3>${curriculum[s].map(ch=>`<div class="knowledge-chapter"><p class="muted small"><b>${escapeHtml(ch.id)}</b> · ${escapeHtml(ch.title)}</p><div class="knowledge-chapters">${ch.topics.map(t=>`<button class="knowledge-cell" title="${escapeHtml(ch.id+' · '+t.title+' · známka '+t.mastery)}" aria-label="${escapeHtml(t.title)} známka ${t.mastery}" data-map="${encodeURIComponent(s+'|'+ch.id+'|'+t.title)}" data-grade="${t.mastery}" style="background:${palette[t.mastery]}"></button>`).join('')}</div></div>`).join('')}</div>`).join('')+`<div class="knowledge-legend">${[1,2,3,4,5].map(n=>`<span><i style="background:${palette[n]}"></i>${n}</span>`).join('')}</div>`;
 $$('[data-map]').forEach(b=>b.onclick=()=>{const [s,c,t]=decodeURIComponent(b.dataset.map).split('|');openTopic(s,c,t);});}
function renderTimeStats(){const host=$("#timeStats");if(!host)return;const total=totalStudySeconds();host.innerHTML=SUBJECTS.map(s=>{const sec=studyLog.filter(x=>x.subject===s).reduce((n,x)=>n+(Number(x.durationSeconds)||0),0);return `<div class="time-stat-row"><span>${ICONS[s]} ${s}</span><b>${(sec/3600).toFixed(1)} h</b></div>`}).join('')+`<div class="time-stat-row"><b>Celkem naměřeno</b><b>${(total/3600).toFixed(1)} h</b></div><p class="language-note">Započítává se pouze čas změřený časovačem, nikoli odhadovaná délka studia.</p>`;}
// Rozšíření původních render funkcí bez změny existujících obrazovek.
const _renderHomeFeatures=renderHome;renderHome=function(){_renderHomeFeatures();renderDailyPlan();renderMilestones();};
const _renderStatsFeatures=renderStats;renderStats=function(){_renderStatsFeatures();renderKnowledgeMap();renderTimeStats();};
const _openTopicFeatures=openTopic;openTopic=function(s,c,t){_openTopicFeatures(s,c,t);renderTopicTimer();renderEvidenceStatus();renderRelatedTopics();};
const _recordStudyFeatures=recordStudy;recordStudy=function(){_recordStudyFeatures();const delay={1:30,2:14,3:7,4:3,5:1}[Number(currentTopic.mastery)]||7;const d=new Date();d.setDate(d.getDate()+delay);currentTopic.nextReview=d.toISOString();save();renderDailyPlan();};
// Rozšíření stávajících událostí a zálohování.
$$('.language-choice').forEach(b=>b.onclick=()=>setLanguage(b.dataset.language));
setLanguage(languageMode);
if(activeTimer){timerInterval=setInterval(refreshTimerUI,1000);}
const _initFeatures=init;init=async function(){await _initFeatures();renderDailyPlan();renderMilestones();renderTopicTimer();};
const _exportFeatures=$("#exportData").onclick;$("#exportData").onclick=()=>{const blob=new Blob([JSON.stringify({curriculum,studyLog,exportedAt:new Date().toISOString(),languageMode},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='moje-studium-zaloha.json';a.click();URL.revokeObjectURL(a.href);toast('Záloha připravena');};


// === Rozšíření 2. fáze: sebehodnocení vs. ověření, adaptivní testy, souvislosti, úlohy, chyby, predikce, zálohy ===
let questionBank=JSON.parse(getWorkspaceItem('mojeStudiumQuestionBank')||'[]');
let mistakeJournal=JSON.parse(getWorkspaceItem('mojeStudiumMistakes')||'[]');
function saveExtra(){setWorkspaceItem('mojeStudiumQuestionBank',JSON.stringify(questionBank));setWorkspaceItem('mojeStudiumMistakes',JSON.stringify(mistakeJournal));}
function renderEvidenceStatus(){const host=$('#provenStatus');if(!host||!currentTopic)return;const t=currentTopic,attempt=t.lastTest;const self=Number(t.mastery||5);const proven=attempt?attempt.suggestedGrade:null;let msg=attempt?`Poslední test: ${attempt.score}/${attempt.total} (${Math.round(attempt.score/attempt.total*100)} %), orientační známka ${proven}.`:'Zatím nemáš výsledek testu pro toto téma.';let gap='';if(proven!==null&&proven!==undefined){const delta=Math.abs(self-proven);gap=delta===0?'Tvůj odhad odpovídá výsledku testu.':self<proven?'Myslíš si, že téma umíš lépe, než zatím ukázal test.':'Test dopadl lépe, než odhaduješ – možná své znalosti podceňuješ.';}host.innerHTML=`<div class="evidence-grid"><div><small>Vlastní odhad</small><b>${self}/5</b></div><div><small>Prokázáno v testu</small><b>${proven??'—'}/5</b></div></div><p>${escapeHtml(msg)}</p>${gap?`<p class="evidence-gap">${escapeHtml(gap)}</p>`:''}<p class="muted tiny">Známka z testu je orientační a vlastní odhad automaticky nepřepisuje.</p>`;}
function topicTokens(title){return title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(w=>w.length>3&&!['jejich','vlastnosti','zaklady','uvod','prehled','vybrane','metody'].includes(w));}
function relatedTopicsFor(t){const base=new Set(topicTokens(t.title));const sameChapter=curriculum[t.subject].find(c=>c.id===t.chapter)?.topics||[];const candidates=allTopics().filter(x=>!(x.subject===t.subject&&x.chapter===t.chapter&&x.title===t.title));return candidates.map(x=>{const toks=topicTokens(x.title);const overlap=toks.filter(k=>base.has(k)).length;const same=x.subject===t.subject&&x.chapter===t.chapter;return {x,score:overlap*3+(same?1:0)};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,5).map(x=>x.x).concat(sameChapter.filter(x=>x.title!==t.title).slice(0,2));}
function renderRelatedTopics(){const host=$('#relatedTopics');if(!host||!currentTopic)return;const related=relatedTopicsFor({...currentTopic,subject:currentSubject,chapter:currentChapter});const unique=[...new Map(related.map(t=>[t.subject+'|'+t.chapter+'|'+t.title,t])).values()].slice(0,6);host.innerHTML=unique.length?`<p class="muted tiny">Automaticky navržené souvislosti podle názvů a zařazení témat; nejde o ověřené povinné předpoklady.</p>${unique.map(t=>`<button class="related-link" data-related="${encodeURIComponent(t.subject+'|'+t.chapter+'|'+t.title)}"><b>${escapeHtml(t.chapter)} · ${escapeHtml(t.title)}</b><small>${escapeHtml(t.subject)} · známka ${t.mastery}</small></button>`).join('')}`:'<p class="muted small">Zatím nebyla nalezena vhodná související témata.</p>';host.querySelectorAll('[data-related]').forEach(b=>b.onclick=()=>{const [s,c,title]=decodeURIComponent(b.dataset.related).split('|');openTopic(s,c,title);});}
function adaptiveLevel(topic){const p=topic?.lastTest?topic.lastTest.score/topic.lastTest.total:0;return !topic?.lastTest?'základní diagnostika':p>=.85?'výzva':p>=.6?'pokročilá':'upevnění základů';}
const _buildQuestionAdaptive=buildQuestion;
buildQuestion=function(topic,idx,scopeTopics,seed){const q=_buildQuestionAdaptive(topic,idx,scopeTopics,seed);const level=adaptiveLevel(topic);q.level=level;const prefix=level==='výzva'?'Výzva – pečlivě zvaž podmínky a souvislosti. ':level==='pokročilá'?'Pokročilá úroveň – uvažuj nad použitím poznatku. ':level==='upevnění základů'?'Upevnění základů – soustřeď se na přesné porozumění. ':'';q.prompt=prefix+q.prompt;return q;};
// Add a persistent answer workspace to practice tab.
const _renderTabAdvanced=renderTab;
renderTab=function(){_renderTabAdvanced();if(activeTab==='practice'){const host=$('#tabContent');if(host&&!$('#writtenSolution')){const saved=currentTopic.solutionDraft||'';host.insertAdjacentHTML('beforeend',`<div class="solution-workspace"><h3>Moje vlastní řešení</h3><p class="muted small">Zapiš celý postup, mezikroky, vzorce a zdůvodnění. Ukládá se pouze v tomto zařízení; aplikace ho sama matematicky nevyhodnocuje.</p><textarea id="writtenSolution" class="note-area" placeholder="Zde napiš postup řešení…">${escapeHtml(saved)}</textarea><p class="save-hint" id="solutionSaveHint">Automaticky ukládáno.</p></div><div class="related-panel"><h3>Související témata</h3><div id="relatedTopics"></div></div>`);$('#writtenSolution').addEventListener('input',e=>{currentTopic.solutionDraft=e.target.value;save();$('#solutionSaveHint').textContent='✓ Uloženo v tomto zařízení';});renderRelatedTopics();}}};
// Save every wrong answer into the mistake journal and expose question-bank actions in test review.
const _renderQuizAdvanced=renderQuiz;
renderQuiz=function(){_renderQuizAdvanced();const host=$('#quizResult');const submit=$('#submitQuiz');if(!submit||submit.dataset.advancedBound)return;submit.dataset.advancedBound='1';const prior=submit.onclick;submit.onclick=()=>{prior();const result=$('#quizResult');if(!result||!activeQuiz)return;const isChapter=activeQuizKind==='chapter';const subject=isChapter?activeQuizChapter.subject:currentSubject;const chapter=isChapter?activeQuizChapter.id:currentChapter;const topicName=isChapter?activeQuizChapter.title:currentTopic.title;const now=new Date().toISOString();activeQuiz.forEach((q,i)=>{if(quizAnswers[i]!==q.answer){const key=[subject,chapter,q.topic,q.prompt,now].join('|');if(!mistakeJournal.some(m=>m.key===key))mistakeJournal.unshift({key,date:now,subject,chapter,topic:q.topic,prompt:q.prompt,chosen:q.options[quizAnswers[i]],correct:q.options[q.answer],explanation:q.explanation});}});saveExtra();renderMistakeJournal();const actions=activeQuiz.map((q,i)=>`<button class="tiny-button" data-save-question="${i}">Uložit otázku do banky</button>`).join('');const review=result.querySelector('.quiz-review');if(review)review.innerHTML=activeQuiz.map((q,i)=>`<div class="review-item"><p><b>${i+1}. ${quizAnswers[i]===q.answer?'✓ Správně':'✗ Nesprávně'}</b><br>${escapeHtml(q.explanation)}</p><button class="tiny-button" data-save-question="${i}">＋ Uložit do banky úloh</button></div>`).join('');result.querySelectorAll('[data-save-question]').forEach(b=>b.onclick=()=>{const q=activeQuiz[Number(b.dataset.saveQuestion)];const key=[subject,chapter,q.topic,q.prompt].join('|');if(questionBank.some(x=>x.key===key)){toast('Tato otázka už v bance je.');return;}questionBank.unshift({key,subject,chapter,topic:q.topic,prompt:q.prompt,options:q.options,answer:q.answer,explanation:q.explanation,savedAt:new Date().toISOString()});saveExtra();renderQuestionBank();toast('Otázka uložena do banky.');});};};
function renderQuestionBank(){const host=$('#questionBank');if(!host)return;host.innerHTML=questionBank.length?questionBank.map((q,i)=>`<article class="saved-question"><small>${escapeHtml(q.subject)} · ${escapeHtml(q.chapter)} · ${escapeHtml(q.topic)}</small><b>${escapeHtml(q.prompt)}</b><details><summary>Zobrazit řešení</summary><p>${escapeHtml(q.custom?'Vlastní zadání':(q.options?.[q.answer]||''))}</p><p class="muted small">${escapeHtml(q.explanation||'Řešení zatím nebylo doplněno.')}</p></details><button class="text-button danger" data-remove-bank="${i}">Odebrat</button></article>`).join(''):'<p class="muted small">Banka je zatím prázdná. Po dokončení testu si můžeš uložit otázky, ke kterým se chceš vrátit.</p>';host.querySelectorAll('[data-remove-bank]').forEach(b=>b.onclick=()=>{questionBank.splice(Number(b.dataset.removeBank),1);saveExtra();renderQuestionBank();});}
function renderMistakeJournal(){const host=$('#mistakeJournal');if(!host)return;host.innerHTML=mistakeJournal.length?mistakeJournal.slice(0,100).map((m,i)=>`<article class="saved-question"><small>${new Date(m.date).toLocaleDateString('cs-CZ')} · ${escapeHtml(m.subject)} · ${escapeHtml(m.chapter)}</small><b>${escapeHtml(m.topic)}: ${escapeHtml(m.prompt)}</b><p class="muted small">Tvoje odpověď: ${escapeHtml(m.chosen||'Bez odpovědi')}</p><p><b>Správně:</b> ${escapeHtml(m.correct||'')}</p><p class="muted small">${escapeHtml(m.explanation||'')}</p><button class="text-button danger" data-remove-mistake="${i}">Odebrat z deníku</button></article>`).join(''):'<p class="muted small">Zatím tu nejsou žádné chyby. Nesprávné odpovědi z testů se sem ukládají automaticky.</p>';host.querySelectorAll('[data-remove-mistake]').forEach(b=>b.onclick=()=>{mistakeJournal.splice(Number(b.dataset.removeMistake),1);saveExtra();renderMistakeJournal();});}
function renderCompletionForecast(){const host=$('#completionForecast');if(!host)return;const topics=allTopics(),remaining=topics.filter(t=>t.mastery!==1).length;const since=Date.now()-30*86400000;const active=new Set(studyLog.filter(x=>new Date(x.date).getTime()>=since).map(x=>[x.subject,x.chapter,x.topic].join('|')));const rate=active.size/30;let text='Zatím není dost údajů pro smysluplný odhad. Zaznamenávej studium alespoň několik týdnů.';if(active.size>=3){const days=Math.ceil(remaining/rate);const date=new Date(Date.now()+days*86400000);text=`Při tempu ${active.size} různých témat za posledních 30 dní by zbývající část mohla trvat přibližně ${days} dní (orientačně do ${date.toLocaleDateString('cs-CZ')}).`; }host.innerHTML=`<p>${escapeHtml(text)}</p><p class="muted tiny">Odhad vychází z počtu různých témat, kterým ses věnovala v posledních 30 dnech. Nezaručuje termín dokončení a neznamená, že je téma zvládnuté.</p>`;}
function renderDictionary(){const host=$('#dictionaryList');if(!host)return;const q=($('#dictionarySearch')?.value||'').toLocaleLowerCase();const rows=[];for(const [topic,lines] of Object.entries(TERM_GLOSSARY)){for(const line of lines){const p=line.split(' — ');const row={topic,cs:p[1]||'',en:p[0]||'',ja:p[2]||''};if(!q||[topic,row.cs,row.en,row.ja].join(' ').toLocaleLowerCase().includes(q))rows.push(row);}}const label={cs:'Čeština',en:'English',ja:'日本語'}[languageMode];host.innerHTML=rows.length?rows.map(r=>`<div class="dictionary-row"><small>${escapeHtml(r.topic)}</small><b>${escapeHtml(r[languageMode])}</b><span>${escapeHtml(label==='Čeština'?r.en: r.cs)} · ${escapeHtml(r.ja)}</span></div>`).join(''):'<p class="muted small">Pro toto hledání není ve slovníčku záznam.</p>';}
function openTools(){renderQuestionBank();renderMistakeJournal();showView('toolsView');}
function openDictionary(){renderDictionary();showView('dictionaryView');}
function exportCompleteBackup(){const data={curriculum,studyLog,questionBank,mistakeJournal,languageMode,exportedAt:new Date().toISOString(),formatVersion:2};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='moje-studium-uplna-zaloha.json';a.click();URL.revokeObjectURL(a.href);toast('Úplná záloha připravena.');}
$('#saveCustomQuestion')?.addEventListener('click',()=>{const title=$('#customQuestionTitle').value.trim(),prompt=$('#customQuestionPrompt').value.trim(),solution=$('#customQuestionSolution').value.trim();if(!prompt){toast('Nejdřív napiš zadání úlohy.');return;}const key='custom|'+Date.now()+'|'+prompt;questionBank.unshift({key,subject:'Vlastní úloha',chapter:'Vlastní banka',topic:title||'Náročná úloha',prompt,options:[],answer:null,explanation:solution,savedAt:new Date().toISOString(),custom:true});saveExtra();$('#customQuestionTitle').value='';$('#customQuestionPrompt').value='';$('#customQuestionSolution').value='';renderQuestionBank();toast('Vlastní úloha uložena.');});
$('#openTools')?.addEventListener('click',openTools);$('#openDictionary')?.addEventListener('click',openDictionary);// Exportní tlačítko se naváže níže na kompletní aktuální zálohu.$('#dictionarySearch')?.addEventListener('input',renderDictionary);$$('.language-choice').forEach(b=>b.onclick=()=>{setLanguage(b.dataset.language);renderDictionary();});
// Include the new data in the standard backup/import workflow.
const _exportClickOld=$('#exportData').onclick;$('#exportData').onclick=exportCompleteBackup;
const _importOld=$('#importData').onchange;$('#importData').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!d.curriculum)throw Error();curriculum=d.curriculum;studyLog=d.studyLog||[];questionBank=d.questionBank||[];mistakeJournal=d.mistakeJournal||[];languageMode=d.languageMode||'cs';save();saveExtra();renderHome();renderStats();renderQuestionBank();renderMistakeJournal();toast('Úplná záloha obnovena');}catch(err){toast('Soubor se nepodařilo načíst');}e.target.value='';};
const _renderStatsFinal=renderStats;renderStats=function(){_renderStatsFinal();renderCompletionForecast();};
const _openTopicFinal=openTopic;openTopic=function(s,c,t){_openTopicFinal(s,c,t);renderEvidenceStatus();};
const _initFinal=init;init=async function(){await _initFinal();renderQuestionBank();renderMistakeJournal();renderDictionary();};

// Inicializace se spouští až na konci souboru, po navázání všech rozšíření.

// === Správa úložiště: přehled velikosti a selektivní mazání dat ===
function formatBytes(bytes){if(!Number.isFinite(bytes)||bytes<=0)return '0 B';const units=['B','KB','MB','GB'];let n=bytes,i=0;while(n>=1024&&i<units.length-1){n/=1024;i++;}return `${n.toLocaleString('cs-CZ',{maximumFractionDigits:i?1:0})} ${units[i]}`;}
function byteSize(value){try{return new Blob([typeof value==='string'?value:JSON.stringify(value)]).size;}catch(e){return 0;}}
async function estimateCacheBytes(){let total=0,files=0;try{if(!('caches'in window))return {total,files};for(const name of await caches.keys()){const cache=await caches.open(name);for(const request of await cache.keys()){try{const response=await cache.match(request);if(response){const len=Number(response.headers.get('content-length'));total+=Number.isFinite(len)&&len>0?len:(await response.clone().arrayBuffer()).byteLength;files++;}}catch(e){}}}}catch(e){}return {total,files};}
function estimateUserDataParts(){const topics=allTopics();const notes=topics.reduce((n,t)=>n+byteSize(t.note||'')+byteSize(t.solutionDraft||''),0);const tests=topics.reduce((n,t)=>n+byteSize(t.lastTest||null)+byteSize(t.nextReview||null),0)+SUBJECTS.reduce((n,s)=>n+curriculum[s].reduce((a,c)=>a+byteSize(c.lastTest||null),0),0);const mastery=topics.reduce((n,t)=>n+byteSize({mastery:t.mastery,history:undefined,lastStudied:undefined}),0);const history=byteSize(studyLog)+topics.reduce((n,t)=>n+byteSize(t.history||[]),0);return {notes,tests,mastery,history,bank:byteSize(questionBank||[]),mistakes:byteSize(mistakeJournal||[])};}
async function renderStorageInfo(){const usedEl=$('#storageUsed'),quotaEl=$('#storageQuota'),breakdown=$('#storageBreakdown'),fill=$('#storageMeterFill');if(!usedEl||!breakdown)return;usedEl.textContent='Zjišťuji…';breakdown.innerHTML='<p class="muted small">Načítám rozdělení dat…</p>';let estimate=null;try{if(navigator.storage?.estimate)estimate=await navigator.storage.estimate();}catch(e){}const cache=await estimateCacheBytes();const parts=estimateUserDataParts();const local=Object.keys(localStorage).reduce((n,k)=>n+byteSize(k)+byteSize(localStorage.getItem(k)||''),0);const rows=[['Osnova a známky',parts.mastery],['Poznámky a vlastní řešení',parts.notes],['Výsledky testů a opakování',parts.tests],['Historie a naměřený čas',parts.history],['Banka vlastních úloh',parts.bank],['Deník chyb',parts.mistakes],['Ostatní lokální nastavení',Math.max(0,local-Object.keys(localStorage).filter(k=>['mojeStudiumData','mojeStudiumQuestionBank','mojeStudiumMistakes'].includes(k)).reduce((n,k)=>n+byteSize(k)+byteSize(localStorage.getItem(k)||''),0))],['Offline soubory (Cache Storage)',cache.total]];const quota=Number(estimate?.quota)||0,usage=Number(estimate?.usage)||0;usedEl.textContent=estimate?formatBytes(usage):formatBytes(local+cache.total);quotaEl.textContent=estimate?`Z kvóty ${formatBytes(quota)} · volné přibližně ${formatBytes(Math.max(0,quota-usage))}`:'Přesnou kvótu tento prohlížeč neposkytl; zobrazen je odhad známých dat.';fill.style.width=quota?`${Math.min(100,usage/quota*100)}%`:'0%';breakdown.innerHTML=rows.map(([name,size])=>`<div><span>${escapeHtml(name)}<small>${name==='Offline soubory (Cache Storage)'?`${cache.files} souborů v offline cache`:'Přibližná velikost'}</small></span><b>${formatBytes(size)}</b></div>`).join('');}
function confirmClear(message){return confirm(`${message}\n\nTuto změnu nelze vrátit. Pokud si chceš data ponechat, nejdřív si stáhni zálohu.`);}
$('#refreshStorage')?.addEventListener('click',renderStorageInfo);
$('#storageManager')?.addEventListener('toggle',e=>{if(e.target.open)renderStorageInfo();});
$('#clearActivityData')?.addEventListener('click',()=>{if(!confirmClear('Smazat historii aktivit a všechny záznamy naměřeného času?'))return;studyLog=[];for(const s of SUBJECTS)for(const ch of curriculum[s]||[])for(const t of ch.topics||[]){t.history=[];t.lastStudied=null;}if(activeTimer){activeTimer=null;removeWorkspaceItem('mojeStudiumTimer');refreshTimerUI();}save();renderStats();renderMilestones();renderStorageInfo();toast('Historie a naměřený čas byly smazány.');});
$('#clearTestData')?.addEventListener('click',()=>{if(!confirmClear('Smazat výsledky všech testů a termíny opakování? Známky vlastního odhadu zůstanou zachované.'))return;for(const s of SUBJECTS)for(const ch of curriculum[s]||[]){delete ch.lastTest;delete ch.nextReview;for(const t of ch.topics||[]){delete t.lastTest;delete t.nextReview;}}save();renderHome();renderStorageInfo();toast('Výsledky testů byly smazány.');});
$('#clearMistakes')?.addEventListener('click',()=>{if(!mistakeJournal.length){toast('Deník chyb je už prázdný.');return;}if(!confirmClear(`Smazat všech ${mistakeJournal.length} záznamů v deníku chyb?`))return;mistakeJournal=[];saveExtra();renderMistakeJournal();renderStorageInfo();toast('Deník chyb byl vymazán.');});
$('#clearQuestionBank')?.addEventListener('click',()=>{if(!questionBank.length){toast('Banka úloh je už prázdná.');return;}if(!confirmClear(`Smazat všech ${questionBank.length} uložených úloh?`))return;questionBank=[];saveExtra();renderQuestionBank();renderStorageInfo();toast('Banka úloh byla vymazána.');});
$('#clearNotesSolutions')?.addEventListener('click',()=>{const count=allTopics().filter(t=>t.note||t.solutionDraft).length;if(!count){toast('Žádné vlastní poznámky ani řešení nejsou uložené.');return;}if(!confirmClear(`Smazat poznámky a vlastní řešení u ${count} podtémat? Známky a výsledky testů zůstanou.`))return;for(const s of SUBJECTS)for(const ch of curriculum[s]||[])for(const t of ch.topics||[]){delete t.note;delete t.solutionDraft;}save();renderStorageInfo();toast('Poznámky a vlastní řešení byly smazány.');});
$('#clearAppCache')?.addEventListener('click',async()=>{if(!confirmClear('Vymazat stažené offline soubory aplikace? Aplikace se bude muset při dalším online otevření znovu načíst.'))return;try{if('caches'in window){const names=await caches.keys();await Promise.all(names.filter(n=>n.startsWith('moje-studium')).map(n=>caches.delete(n)));}renderStorageInfo();toast('Offline cache byla vymazána. Při dalším připojení se obnoví.');}catch(e){toast('Cache se nepodařilo vymazat.');}});

// === Studijní centrum: kartičky, cíle, záložky, vyhledávání, vzorce, příprava SAT/EJU ===
const readJSON=(key,fallback)=>{try{return JSON.parse(getWorkspaceItem(key))??fallback}catch(e){return fallback}};
let bookmarks=readJSON('mojeStudiumBookmarks',[]),weeklyGoal=readJSON('mojeStudiumWeeklyGoal',8),examNotes=readJSON('mojeStudiumExamNotes',{sat:'',eju:''}),flashState=null;
function saveLearningData(){setWorkspaceItem('mojeStudiumBookmarks',JSON.stringify(bookmarks));setWorkspaceItem('mojeStudiumWeeklyGoal',JSON.stringify(weeklyGoal));setWorkspaceItem('mojeStudiumExamNotes',JSON.stringify(examNotes));}
function topicKey(t){return [t.subject,t.chapter,t.title].join('|');}
function isBookmarked(s,c,t){return bookmarks.includes([s,c,t].join('|'));}
function updateBookmarkButton(){const b=$('#toggleTopicBookmark');if(!b||!currentTopic)return;b.textContent=isBookmarked(currentSubject,currentChapter,currentTopic.title)?'★ Odebrat z oblíbených':'☆ Přidat do oblíbených';}
$('#toggleTopicBookmark')?.addEventListener('click',()=>{if(!currentTopic)return;const k=topicKey({...currentTopic,subject:currentSubject,chapter:currentChapter});bookmarks=bookmarks.includes(k)?bookmarks.filter(x=>x!==k):[...bookmarks,k];saveLearningData();updateBookmarkButton();renderBookmarks();});
const _openTopicBookmark=openTopic;openTopic=function(s,c,t){_openTopicBookmark(s,c,t);updateBookmarkButton();};
function renderBookmarks(){const h=$('#bookmarksList');if(!h)return;h.innerHTML=bookmarks.length?bookmarks.map(k=>{const [s,c,t]=k.split('|');return `<button class="related-link" data-bookmark="${encodeURIComponent(k)}">★ ${escapeHtml(c)} · ${escapeHtml(t)}<small>${escapeHtml(s)}</small></button>`}).join(''):'<p class="muted tiny">Zatím nemáš žádná oblíbená témata.</p>';h.querySelectorAll('[data-bookmark]').forEach(b=>b.onclick=()=>{const [s,c,t]=decodeURIComponent(b.dataset.bookmark).split('|');openTopic(s,c,t);});}
const formulaData=[
['Matematika','Pythagorova věta','a² + b² = c²','Pravoúhlý trojúhelník; c je přepona.'],['Matematika','Kvadratická rovnice','x = (−b ± √(b² − 4ac)) / 2a','Pro ax² + bx + c = 0, a ≠ 0.'],['Matematika','Diskriminant','D = b² − 4ac','Určuje počet reálných kořenů kvadratické rovnice.'],['Matematika','Sklon přímky','k = (y₂ − y₁)/(x₂ − x₁)','Pro x₂ ≠ x₁.'],['Matematika','Obsah kruhu','S = πr²','r je poloměr.'],['Matematika','Obvod kruhu','o = 2πr','r je poloměr.'],['Matematika','Aritmetická posloupnost','aₙ = a₁ + (n−1)d','d je diference.'],['Matematika','Geometrická posloupnost','aₙ = a₁ · qⁿ⁻¹','q je kvocient.'],['Fyzika','Rovnoměrný pohyb','v = s/t','Stálá rychlost.'],['Fyzika','Zrychlení','a = Δv/Δt','Změna rychlosti za čas.'],['Fyzika','Newtonův zákon','F = m·a','Výsledná síla, hmotnost a zrychlení.'],['Fyzika','Práce','W = F·s·cos α','Konstantní síla a posunutí.'],['Fyzika','Výkon','P = W/t','Práce za čas.'],['Fyzika','Kinetická energie','Eₖ = ½mv²','m je hmotnost, v rychlost.'],['Fyzika','Potenciální energie','Eₚ = mgh','Vzhledem ke zvolené nulové hladině.'],['Fyzika','Hustota','ρ = m/V','Hmotnost na jednotku objemu.'],['Fyzika','Ohmův zákon','U = R·I','Pro ohmický vodič za daných podmínek.'],['Fyzika','Elektrický výkon','P = U·I','Elektrický příkon/výkon.'],['Chemie','Látkové množství','n = m/M','m hmotnost, M molární hmotnost.'],['Chemie','Koncentrace','c = n/V','Objem roztoku v litrech pro mol/l.'],['Chemie','Počet částic','N = n·Nₐ','Nₐ je Avogadrova konstanta.'],['Chemie','Hustota','ρ = m/V','Hmotnost dělená objemem.'],['Chemie','pH','pH = −log₁₀[H₃O⁺]','Zjednodušený vztah pro zředěné vodné roztoky.'],['Chemie','Výtěžek reakce','η = (skutečný výtěžek / teoretický výtěžek)·100 %','V procentech.']
];
function renderFormulas(){const h=$('#formulaList');if(!h)return;const q=($('#formulaSearch')?.value||'').toLocaleLowerCase();const rows=formulaData.filter(x=>SUBJECTS.includes(x[0])&&x.join(' ').toLocaleLowerCase().includes(q));h.innerHTML=rows.map(x=>`<article class="saved-question"><small>${escapeHtml(x[0])}</small><b>${escapeHtml(x[1])}</b><p><strong>${escapeHtml(x[2])}</strong></p><p class="muted tiny">${escapeHtml(x[3])}</p></article>`).join('')||'<p class="muted tiny">Žádný vzorec neodpovídá hledání.</p>';}
function renderGlobalSearch(q,host){if(!host)return;const query=(q||'').trim().toLocaleLowerCase();if(query.length<2){host.innerHTML='<p class="muted tiny">Zadej alespoň dva znaky.</p>';return;}const rows=[];for(const t of allTopics()){const blob=[t.subject,t.chapter,t.chapterTitle,t.title,t.theory,t.examples,t.note,t.solutionDraft].join(' ').toLocaleLowerCase();if(blob.includes(query))rows.push(t);}host.innerHTML=rows.slice(0,40).map(t=>`<button class="related-link" data-search-topic="${encodeURIComponent(topicKey(t))}"><b>${escapeHtml(t.chapter)} · ${escapeHtml(t.title)}</b><small>${escapeHtml(t.subject)} · známka ${t.mastery}${t.note?' · obsahuje poznámku':''}</small></button>`).join('')||'<p class="muted tiny">Nic jsem nenašla.</p>';host.querySelectorAll('[data-search-topic]').forEach(b=>b.onclick=()=>{const [s,c,t]=decodeURIComponent(b.dataset.searchTopic).split('|');openTopic(s,c,t);});}
$('#globalSearchInput')?.addEventListener('input',e=>renderGlobalSearch(e.target.value,$('#globalSearchResults')));$('#globalSearchInputMain')?.addEventListener('input',e=>renderGlobalSearch(e.target.value,$('#globalSearchResultsMain')));
function openGlobalSearch(){showView('searchView');$('#globalSearchInputMain')?.focus();}
$('#openGlobalSearch')?.addEventListener('click',openGlobalSearch);
$('#openLearningCenter')?.addEventListener('click',()=>{showView('toolsView');renderLearningCenter();});
function buildFlashcards(){const cards=[];for(const t of allTopics()){const facts=topicFacts(t);if(facts.length){cards.push({front:`Vysvětli vlastními slovy: ${t.title}`,back:facts[0],subject:t.subject,chapter:t.chapter,topic:t.title});}else if(t.theory){cards.push({front:`Co víš o tématu ${t.title}?`,back:t.theory.slice(0,500),subject:t.subject,chapter:t.chapter,topic:t.title});}}
 for(const [topic,lines] of Object.entries(TERM_GLOSSARY)){for(const line of lines){const p=line.split(' — ');cards.push({front:`Jak se anglicky/japonsky řekne: ${p[1]||topic}?`,back:`English: ${p[0]||''}\n日本語: ${p[2]||'—'}`,subject:'Slovníček',chapter:'Terminologie',topic});}}
 return cards;}
function showFlashcard(){const h=$('#flashcardArea');if(!h||!flashState)return;const c=flashState.cards[flashState.index];if(!c){h.innerHTML='<p class="status-line">Kartičky pro tuto relaci jsou hotové. Výborně!</p>';flashState=null;return;}h.innerHTML=`<article class="saved-question"><small>${escapeHtml(c.subject)} · ${escapeHtml(c.chapter)}</small><h3>${escapeHtml(c.front)}</h3>${flashState.revealed?`<p>${escapeHtml(c.back)}</p><div class="action-row"><button class="secondary" id="flashAgain">Ještě procvičit</button><button class="primary" id="flashKnown">Věděla jsem</button></div>`:`<button class="primary" id="revealFlash">Zobrazit odpověď</button>`}</article><p class="muted tiny">Kartička ${flashState.index+1} z ${flashState.cards.length}</p>`;$('#revealFlash')?.addEventListener('click',()=>{flashState.revealed=true;showFlashcard();});$('#flashKnown')?.addEventListener('click',()=>nextFlashcard());$('#flashAgain')?.addEventListener('click',()=>{const c=flashState.cards.splice(flashState.index,1)[0];flashState.cards.push(c);nextFlashcard(false);});}
function nextFlashcard(advance=true){if(!flashState)return;if(advance)flashState.index++;flashState.revealed=false;showFlashcard();}
$('#startFlashcards')?.addEventListener('click',()=>{const cards=buildFlashcards();flashState={cards:cards.sort(()=>Math.random()-.5).slice(0,20),index:0,revealed:false};showFlashcard();});
function weeklySeconds(){const since=Date.now()-7*86400000;return studyLog.filter(x=>new Date(x.date).getTime()>=since).reduce((n,x)=>n+(Number(x.durationSeconds)||0),0);}
function renderWeeklyGoal(){const h=$('#weeklyGoalProgress');if(!h)return;const seconds=weeklySeconds(),target=Number(weeklyGoal)||8,percent=Math.min(100,seconds/(target*3600)*100);h.innerHTML=`<p><b>${(seconds/3600).toFixed(1)} / ${target} hodin</b> za posledních 7 dní</p><div class="progress-track"><span style="width:${percent}%"></span></div><p class="muted tiny">Počítá se pouze čas zaznamenaný časovačem, nikoli ručně označené studijní aktivity.</p>`;$('#weeklyGoalHours').value=target;}
$('#saveWeeklyGoal')?.addEventListener('click',()=>{const v=Number($('#weeklyGoalHours').value);if(!Number.isFinite(v)||v<1||v>80){toast('Zadej cíl od 1 do 80 hodin.');return;}weeklyGoal=v;saveLearningData();renderWeeklyGoal();toast('Týdenní cíl uložen.');});
$('#saveSatNotes')?.addEventListener('click',()=>{examNotes.sat=$('#satNotes').value;saveLearningData();$('#examSavedStatus').textContent='Poznámky k SAT Math byly uloženy v tomto zařízení.';});$('#saveEjuNotes')?.addEventListener('click',()=>{examNotes.eju=$('#ejuNotes').value;saveLearningData();$('#examSavedStatus').textContent='Poznámky k EJU byly uloženy v tomto zařízení.';});
function renderPrerequisites(){const h=$('#prerequisiteMap');if(!h)return;const t=currentTopic;if(!t){h.innerHTML='<p class="muted tiny">Otevři téma a zde uvidíš orientační předpoklady.</p>';return;}const chapters=curriculum[currentSubject],ci=chapters.findIndex(c=>c.id===currentChapter),ch=chapters[ci],ti=ch.topics.findIndex(x=>x.title===currentTopic.title);let prior=ch.topics.slice(0,ti).slice(-3).map(x=>({...x,chapter:ch.id}));if(prior.length<2&&ci>0){const prev=chapters[ci-1];prior=[...prev.topics.slice(-Math.max(1,3-prior.length)).map(x=>({...x,chapter:prev.id})),...prior];}h.innerHTML=`<p class="muted tiny">Možné předpoklady před tématem <b>${escapeHtml(t.title)}</b> (odvozeno z pořadí osnovy, nikoli ověřeno).</p>`+(prior.length?prior.map(x=>`<button class="related-link" data-prereq="${encodeURIComponent(x.chapter+'|'+x.title)}"><b>${escapeHtml(x.chapter)} · ${escapeHtml(x.title)}</b><small>Aktuální vlastní známka: ${x.mastery}/5</small></button>`).join(''):'<p class="muted tiny">Toto je první téma v osnově.</p>');h.querySelectorAll('[data-prereq]').forEach(b=>b.onclick=()=>{const [c,t]=decodeURIComponent(b.dataset.prereq).split('|');openTopic(currentSubject,c,t);});}
function renderLearningCenter(){
 renderBookmarks();renderFormulas();renderWeeklyGoal();
 const sat=document.getElementById('satNotes');if(sat)sat.value=examNotes.sat||'';
 const eju=document.getElementById('ejuNotes');if(eju)eju.value=examNotes.eju||'';
 renderPrerequisites();
}
$('#formulaSearch')?.addEventListener('input',renderFormulas);
$('#importQuestions')?.addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;try{const data=JSON.parse(await f.text()),arr=Array.isArray(data)?data:data.questions;if(!Array.isArray(arr))throw Error('missing array');let added=0;for(const q of arr){if(typeof q.prompt!=='string'||!q.prompt.trim())continue;questionBank.unshift({key:'import|'+Date.now()+'|'+added,prompt:q.prompt.trim(),topic:String(q.topic||'Vlastní úloha'),subject:String(q.subject||'Vlastní úloha'),chapter:'Import',options:[],answer:null,explanation:String(q.solution||q.explanation||''),level:['basic','advanced','challenge'].includes(q.level)?q.level:'advanced',custom:true,source:'import'});added++;}saveExtra();renderQuestionBank();$('#questionImportStatus').textContent=`Přidáno ${added} vlastních úloh. Před použitím si ověř správnost řešení.`;}catch(err){$('#questionImportStatus').textContent='Soubor nemá očekávaný JSON formát.';}e.target.value='';});
$('#exportSubjectData')?.addEventListener('click',()=>{const s=$('#exportSubjectSelect').value,chapters=curriculum[s]||[],data={subject:s,curriculum:{[s]:chapters},studyLog:studyLog.filter(x=>x.subject===s),exportedAt:new Date().toISOString(),formatVersion:3};const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.href=url;a.download='moje-studium-'+s.toLocaleLowerCase('cs-CZ')+'.json';a.click();URL.revokeObjectURL(url);toast('Export předmětu připraven.');});
// Rozšíření zálohy: zachovej všechny nové lokální preference a nástroje.
const _backupAllNew=exportCompleteBackup;exportCompleteBackup=function(){const data={curriculum,studyLog,questionBank,mistakeJournal,languageMode,bookmarks,weeklyGoal,examNotes,exportedAt:new Date().toISOString(),formatVersion:3};const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.href=url;a.download='moje-studium-uplna-zaloha.json';a.click();URL.revokeObjectURL(url);toast('Úplná záloha včetně studijního centra připravena.');};
const _renderQuestionBankNew=renderQuestionBank;renderQuestionBank=function(){_renderQuestionBankNew();const h=$('#questionBank');if(h){h.querySelectorAll('.saved-question').forEach((el,i)=>{const q=questionBank[i];if(q?.level){const b=document.createElement('small');b.textContent='Úroveň: '+({basic:'základní',advanced:'pokročilá',challenge:'náročná'}[q.level]||q.level);el.insertBefore(b,el.children[1]||null);}});}};
const _renderMistakeJournalNew=renderMistakeJournal;renderMistakeJournal=function(){_renderMistakeJournalNew();const h=$('#mistakeJournal');if(!h)return;h.querySelectorAll('.saved-question').forEach((el,i)=>{const m=mistakeJournal[i];if(!m)return;const sel=document.createElement('select');sel.className='search-input';sel.innerHTML='<option value="">Příčina chyby – neoznačeno</option><option value="theory">Neznalost teorie</option><option value="calculation">Početní chyba</option><option value="reading">Špatné pochopení zadání</option><option value="approach">Nevěděla jsem, jak začít</option><option value="careless">Nepozornost</option>';sel.value=m.cause||'';sel.addEventListener('change',()=>{m.cause=sel.value;saveExtra();});el.appendChild(sel);});};
const _renderStatsChartNew=renderStats;renderStats=function(){_renderStatsChartNew();const host=$('#statsView');if(host&&!$('#knowledgeTrend')){const panel=document.createElement('div');panel.className='panel';panel.innerHTML='<h2>Vývoj doložených znalostí</h2><p class="muted tiny">Průběh vychází z historie vlastních známek uložených při zaznamenání studia; není to nezávislé měření znalostí.</p><div id="knowledgeTrend"></div>';host.insertBefore(panel,$('#timeStats')?.parentElement||null);}const h=$('#knowledgeTrend');if(h){const data=[];for(let i=11;i>=0;i--){const d=new Date();d.setMonth(d.getMonth()-i);const entries=allTopics().flatMap(t=>(t.history||[]).filter(x=>{const xdate=new Date(x.date);return xdate.getFullYear()===d.getFullYear()&&xdate.getMonth()===d.getMonth();}).map(x=>x.mastery));data.push({label:d.toLocaleDateString('cs-CZ',{month:'short'}),value:entries.length?Math.round((6-entries.reduce((a,b)=>a+b,0)/entries.length)*20):null});}h.innerHTML=data.map(x=>`<div class="stat-line"><span>${x.label}</span><div class="stat-track"><span style="width:${x.value||0}%"></span></div><b>${x.value===null?'—':x.value+'%'}</b></div>`).join('');}};
const _renderHomeNew=renderHome;renderHome=function(){_renderHomeNew();renderLearningCenter();};
const _recordStudyGoal=recordStudy;recordStudy=function(){_recordStudyGoal();renderWeeklyGoal();};
const _stopTimerGoal=stopStudyTimer;stopStudyTimer=function(){_stopTimerGoal();renderWeeklyGoal();};
const _initStudyCenter=init;init=async function(){await _initStudyCenter();renderLearningCenter();renderBookmarks();renderFormulas();};
// Obtížnost vlastních úloh a její filtr.
const _saveCustomQuestionLevel=$('#saveCustomQuestion');if(_saveCustomQuestionLevel){_saveCustomQuestionLevel.addEventListener('click',()=>{const last=questionBank[0];if(last&&last.savedAt&&Date.now()-new Date(last.savedAt).getTime()<2500&&last.custom&&!last.level){last.level=$('#customQuestionLevel')?.value||'advanced';saveExtra();renderQuestionBank();}});}
$('#questionLevelFilter')?.addEventListener('change',()=>{const f=$('#questionLevelFilter').value,h=$('#questionBank');if(!h)return;h.querySelectorAll('.saved-question').forEach((el,i)=>{const q=questionBank[i];el.style.display=f==='all'||(q?.level||'advanced')===f?'':'none';});});
// Import zálohy obnoví také nová nastavení, pokud je záloha obsahuje.
const importControl=$('#importData');if(importControl){const oldImportHandler=importControl.onchange;importControl.onchange=async e=>{await oldImportHandler(e);try{const f=e.target.files?.[0];if(!f)return;const d=JSON.parse(await f.text());if(d.bookmarks)bookmarks=d.bookmarks;if(d.weeklyGoal)weeklyGoal=d.weeklyGoal;if(d.examNotes)examNotes=d.examNotes;saveLearningData();renderLearningCenter();}catch(err){}};}
// Kompletní obnova kompatibilní se staršími zálohami i novými poli.
if($('#importData'))$('#importData').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!d.curriculum)throw Error('missing curriculum');const base=await (await fetch('curriculum.json')).json();const fresh=activeSpace==='Cermat'?base.Cermat:{Matematika:base.Matematika,Fyzika:base.Fyzika,Chemie:base.Chemie};curriculum=mergeCurriculum(fresh,d.curriculum);studyLog=Array.isArray(d.studyLog)?d.studyLog:[];questionBank=Array.isArray(d.questionBank)?d.questionBank:[];mistakeJournal=Array.isArray(d.mistakeJournal)?d.mistakeJournal:[];languageMode=d.languageMode||'cs';bookmarks=Array.isArray(d.bookmarks)?d.bookmarks:[];weeklyGoal=Number(d.weeklyGoal)||8;examNotes=d.examNotes||{sat:'',eju:''};save();saveExtra();saveLearningData();renderHome();renderPlan();renderStats();renderQuestionBank();renderMistakeJournal();renderLearningCenter();toast('Záloha obnovena.');}catch(err){toast('Soubor se nepodařilo načíst.');}e.target.value='';};
// Metriky připravenosti na SAT/EJU – osobní evidence, nikoli oficiální skórovací predikce.
examNotes.satTarget=examNotes.satTarget??750;examNotes.satLatest=examNotes.satLatest??'';examNotes.ejuMath=examNotes.ejuMath??5;examNotes.ejuPhysics=examNotes.ejuPhysics??5;examNotes.ejuChem=examNotes.ejuChem??5;
$('#saveSatNotes')?.addEventListener('click',()=>{examNotes.satTarget=Number($('#satTarget').value)||750;examNotes.satLatest=$('#satLatest').value;examNotes.sat=$('#satNotes').value;saveLearningData();$('#examSavedStatus').textContent='SAT Math: cíl a poznámky uloženy.';});
$('#saveEjuNotes')?.addEventListener('click',()=>{examNotes.ejuMath=Number($('#ejuMathLevel').value)||5;examNotes.ejuPhysics=Number($('#ejuPhysicsLevel').value)||5;examNotes.ejuChem=Number($('#ejuChemLevel').value)||5;examNotes.eju=$('#ejuNotes').value;saveLearningData();$('#examSavedStatus').textContent='EJU: vlastní připravenost a poznámky uloženy.';});
const _renderLearningCenterMetrics=renderLearningCenter;renderLearningCenter=function(){
 _renderLearningCenterMetrics();
 const fields={satTarget:examNotes.satTarget??750,satLatest:examNotes.satLatest??'',ejuMathLevel:examNotes.ejuMath??5,ejuPhysicsLevel:examNotes.ejuPhysics??5,ejuChemLevel:examNotes.ejuChem??5};
 Object.entries(fields).forEach(([id,value])=>{const el=document.getElementById(id);if(el)el.value=value;});
};
function renderEvidenceMastery(){const h=$('#evidenceMastery');if(!h)return;const topics=allTopics();let total=0,tested=0;const rows=SUBJECTS.map(s=>{const a=topics.filter(t=>t.subject===s);const values=a.map(t=>{const self=Number(t.mastery)||5;const test=t.lastTest&&t.lastTest.total?Number(t.lastTest.suggestedGrade):null;if(test!==null&&Number.isFinite(test)){tested++;return (self+test)/2;}return self;});const score=values.length?Math.round(values.reduce((n,x)=>n+(6-x)*20,0)/values.length):0;total+=score;return `<div class="stat-line"><span>${escapeHtml(s)}</span><div class="stat-track"><span style="width:${score}%"></span></div><b>${score}%</b></div>`;});h.innerHTML=rows.join('')+`<p class="muted tiny">Poslední test je započten u ${tested} z ${topics.length} podtémat. U ostatních se vychází pouze z vlastního hodnocení.</p>`;}
const _statsWithEvidence=renderStats;renderStats=function(){_statsWithEvidence();renderEvidenceMastery();};
$('#exportFullBackup')?.addEventListener('click',()=>exportCompleteBackup());
if($('#exportData'))$('#exportData').onclick=()=>exportCompleteBackup();


// Samostatné studijní prostory EJU, MEXT a Cermat. Každý má vlastní lokální data.
function refreshStudySpaceUI(){const label=$('#activeSpaceLabel');if(label)label.textContent=activeSpace;document.querySelectorAll('[data-study-space]').forEach(b=>b.classList.toggle('active',b.dataset.studySpace===activeSpace));const goal=$('#homeView .goal h2'),desc=$('#homeView .goal .muted');if(goal&&activeSpace==='Cermat'){goal.textContent='Připravit se na přijímací zkoušky na střední školu';if(desc)desc.textContent='Procvičuj češtinu a matematiku vlastním tempem.';}else if(goal){goal.textContent=activeSpace==='MEXT'?'Připravit se na MEXT a studium v Japonsku':'Připravit se na EJU a technické studium';if(desc)desc.textContent='Postupuj vlastním tempem a průběžně si ověřuj znalosti.';}}
function switchStudySpace(next){
 if(!STUDY_SPACES[next])return;
 if(next===activeSpace){toast(`Právě používáš prostor ${next}.`);return;}
 try{if(activeTimer)setWorkspaceItem('mojeStudiumTimer',JSON.stringify(activeTimer));}catch(e){}
 try{localStorage.setItem('mojeStudiumActiveSpace',next);}
 catch(e){toast('Prohlížeč nedovolil uložit změnu prostoru.');return;}
 location.reload();
}
// Přímé volání pro tlačítka a záložní zachycení kliknutí na úrovni dokumentu.
window.switchStudySpaceFromButton=function(next){switchStudySpace(next);};
document.addEventListener('click',function(event){
 const button=event.target&&event.target.closest?event.target.closest('[data-study-space]'):null;
 if(!button)return;
 event.preventDefault();
 event.stopPropagation();
 switchStudySpace(button.dataset.studySpace);
},true);
// Spusť aplikaci až po definici všech rozšíření, aby žádný inicializační hook nepřišel pozdě.
init().then(()=>{
 refreshStudySpaceUI();
 try{renderLearningCenter();}catch(err){console.error('Learning center render:',err);}
 renderBookmarks();renderFormulas();
 try{initToolsReordering();}catch(err){console.error('Tools ordering:',err);}
}).catch(err=>{console.error('App init:',err);$("#totalCounts").textContent="Nepodařilo se načíst studijní osnovu. Otevři aplikaci přes webový server.";});



// V47: robustní obsluha navigace – navazuje až po definicích všech funkcí.
document.addEventListener('click',function(event){
 const target=event.target;
 const nav=target&&target.closest?target.closest('.bottom-nav .nav-item[data-view]'):null;
 if(nav){
  event.preventDefault();
  const id=nav.dataset.view;
  try{
   if(id==='homeView')renderHome();
   if(id==='statsView')renderStats();
   if(id==='planView')renderPlan();
   showView(id);
  }catch(error){console.error('Navigation error:',error);}
  return;
 }
 const back=target&&target.closest?target.closest('[data-back="home"]'):null;
 if(back){
  event.preventDefault();
  try{renderHome();showView('homeView');}catch(error){console.error('Home navigation error:',error);}
 }
},true);
// V48: dlouhé podržení otevře editor pořadí; položky lze přetahovat a uložit.
function initToolsReordering(){
 const root=document.getElementById('toolsView');
 if(!root)return;
 const groups=[
  {parent:root,selector:':scope > .panel',key:'toolsPanelOrder',prefix:'panel',name:'Nástroje na stránce'},
  {parent:root.querySelector('.learning-grid'),selector:':scope > div',key:'toolsCardOrder',prefix:'card',name:'Nástroje studijního centra'}
 ];
 const getTitle=(item,index)=>{
  const heading=item.querySelector(':scope > h2, :scope > h3');
  return (heading?.textContent||'Nástroj '+(index+1)).trim();
 };
 groups.forEach(group=>{
  if(!group.parent)return;
  let items=[...group.parent.querySelectorAll(group.selector)];
  items.forEach((item,index)=>{if(!item.dataset.reorderId)item.dataset.reorderId=group.prefix+'-'+index;});
  let saved=[];try{saved=JSON.parse(getWorkspaceItem(group.key)||'[]');}catch(e){saved=[];}
  if(Array.isArray(saved)&&saved.length){
   const rank=new Map(saved.map((id,i)=>[id,i]));
   items.sort((a,b)=>(rank.get(a.dataset.reorderId)??999)-(rank.get(b.dataset.reorderId)??999));
   items.forEach(item=>group.parent.appendChild(item));
  }
  group.parent.dataset.reorderGroup=group.key;
 });
 let modal=null;
 function closeModal(){if(modal){modal.remove();modal=null;}}
 function openEditor(group){
  closeModal();
  const list=[...group.parent.querySelectorAll(group.selector)];
  const overlay=document.createElement('div');overlay.className='order-editor-overlay';
  const dialog=document.createElement('div');dialog.className='order-editor';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');
  const heading=document.createElement('h2');heading.textContent='Upravit pořadí';
  const hint=document.createElement('p');hint.className='muted small';hint.textContent='Podrž položku a přetáhni ji na požadované místo.';
  const ul=document.createElement('div');ul.className='order-editor-list';
  list.forEach((item,index)=>{
   const row=document.createElement('div');row.className='order-editor-item';row.draggable=false;row.dataset.reorderId=item.dataset.reorderId;row.dataset.index=String(index);
   const grip=document.createElement('span');grip.className='order-editor-grip';grip.textContent='⠿';grip.setAttribute('aria-hidden','true');
   const name=document.createElement('span');name.className='order-editor-name';name.textContent=getTitle(item,index);
   row.append(grip,name);ul.appendChild(row);
  });
  let dragging=null;
  ul.addEventListener('pointerdown',e=>{const row=e.target.closest('.order-editor-item');if(!row)return;dragging=row;row.classList.add('is-dragging');try{row.setPointerCapture(e.pointerId);}catch(_){};});
  ul.addEventListener('pointermove',e=>{
   if(!dragging)return;
   const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('.order-editor-item');
   if(!over||over===dragging)return;
   const r=over.getBoundingClientRect();
   ul.insertBefore(dragging,e.clientY<r.top+r.height/2?over:over.nextSibling);
  });
  const stopDrag=()=>{if(dragging){dragging.classList.remove('is-dragging');dragging=null;}};
  ul.addEventListener('pointerup',stopDrag);ul.addEventListener('pointercancel',stopDrag);
  const actions=document.createElement('div');actions.className='order-editor-actions';
  const cancel=document.createElement('button');cancel.type='button';cancel.className='secondary';cancel.textContent='Zrušit';cancel.addEventListener('click',closeModal);
  const save=document.createElement('button');save.type='button';save.className='primary';save.textContent='Uložit';
  save.addEventListener('click',()=>{
   const ordered=[...ul.querySelectorAll('.order-editor-item')].map(row=>row.dataset.reorderId);
   const rank=new Map(ordered.map((id,i)=>[id,i]));
   const current=[...group.parent.querySelectorAll(group.selector)].sort((a,b)=>(rank.get(a.dataset.reorderId)??999)-(rank.get(b.dataset.reorderId)??999));
   current.forEach(item=>group.parent.appendChild(item));
   setWorkspaceItem(group.key,JSON.stringify(ordered));
   closeModal();
  });
  actions.append(cancel,save);dialog.append(heading,hint,ul,actions);overlay.appendChild(dialog);
  overlay.addEventListener('click',e=>{if(e.target===overlay)closeModal();});
  document.body.appendChild(overlay);modal=overlay;
 }
 // Long press on a panel opens the panel-order list; long press inside the study grid opens its card list.
 let pressTimer=null,pressTarget=null;
 root.addEventListener('pointerdown',e=>{
  if(e.target.closest('button,input,textarea,select,a,label,.order-editor-overlay'))return;
  const card=e.target.closest('.learning-grid > div');
  let panel=e.target.closest('.panel');
  if(panel&&panel.parentElement!==root)panel=null;
  const target=card||panel;
  if(!target)return;
  const group=groups.find(g=>g.parent&&(g.parent===target.parentElement));
  if(!group)return;
  pressTarget=target;
  pressTimer=setTimeout(()=>{pressTimer=null;openEditor(group);},650);
 });
 const cancelPress=()=>{if(pressTimer){clearTimeout(pressTimer);pressTimer=null;}pressTarget=null;};
 root.addEventListener('pointerup',cancelPress);root.addEventListener('pointercancel',cancelPress);root.addEventListener('pointermove',e=>{if(pressTimer&&pressTarget){const r=pressTarget.getBoundingClientRect();if(e.clientX<r.left-12||e.clientX>r.right+12||e.clientY<r.top-12||e.clientY>r.bottom+12)cancelPress();}});
}
// V42: příprava na přijímací zkoušky z matematiky a českého jazyka.
examNotes.entranceMathTarget=examNotes.entranceMathTarget??45;
examNotes.entranceMathLatest=examNotes.entranceMathLatest??'';
examNotes.entranceMath=examNotes.entranceMath??'';
examNotes.entranceCzechTarget=examNotes.entranceCzechTarget??45;
examNotes.entranceCzechLatest=examNotes.entranceCzechLatest??'';
examNotes.entranceCzech=examNotes.entranceCzech??'';
function renderEntranceExamPrep(){
  const fields={
    entranceMathTarget:examNotes.entranceMathTarget,
    entranceMathLatest:examNotes.entranceMathLatest,
    entranceMathNotes:examNotes.entranceMath,
    entranceCzechTarget:examNotes.entranceCzechTarget,
    entranceCzechLatest:examNotes.entranceCzechLatest,
    entranceCzechNotes:examNotes.entranceCzech
  };
  Object.entries(fields).forEach(([id,value])=>{const el=document.getElementById(id);if(el)el.value=value??'';});
}
function saveEntranceExamPrep(kind){
  const prefix=kind==='math'?'entranceMath':'entranceCzech';
  const target=document.getElementById(prefix+'Target');
  const latest=document.getElementById(prefix+'Latest');
  const notes=document.getElementById(prefix+'Notes');
  const status=document.getElementById('entranceSavedStatus');
  if(!target||!latest||!notes)return;
  const t=Number(target.value);
  const l=latest.value.trim()===''?'':Number(latest.value);
  if(!Number.isFinite(t)||t<0||t>50||(l!==''&&(!Number.isFinite(l)||l<0||l>50))){
    if(status)status.textContent='Zadej skóre v rozmezí 0 až 50 bodů.';
    return;
  }
  examNotes[prefix+'Target']=t;
  examNotes[prefix+'Latest']=l;
  examNotes[prefix]=notes.value;
  saveLearningData();
  if(status)status.textContent=(kind==='math'?'Matematika':'Český jazyk')+': cílové skóre, poslední výsledek a poznámky byly uloženy.';
}
document.getElementById('saveEntranceMath')?.addEventListener('click',()=>saveEntranceExamPrep('math'));
document.getElementById('saveEntranceCzech')?.addEventListener('click',()=>saveEntranceExamPrep('czech'));
const _renderLearningCenterV42=renderLearningCenter;
renderLearningCenter=function(){_renderLearningCenterV42();renderEntranceExamPrep();};
