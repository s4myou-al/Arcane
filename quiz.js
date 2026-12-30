(() => {
 const questions = window.ARCANE_QUESTIONS;
 const $ = id => document.getElementById(id);
 const screens = ["welcome-screen","quiz-screen","results-screen"];
 let index=0, score=0, streak=0, locked=false;
 let audioCtx=null;
 function uiTone(kind){
   try{
     audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
     if(audioCtx.state==="suspended")audioCtx.resume();
     const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
     osc.connect(gain);gain.connect(audioCtx.destination);
     const now=audioCtx.currentTime;
     const good=kind==="good";
     osc.type=good?"sine":"triangle";
     osc.frequency.setValueAtTime(good?620:190,now);
     osc.frequency.exponentialRampToValueAtTime(good?920:125,now+.12);
     gain.gain.setValueAtTime(.0001,now);
     gain.gain.exponentialRampToValueAtTime(.045,now+.012);
     gain.gain.exponentialRampToValueAtTime(.0001,now+.19);
     osc.start(now);osc.stop(now+.2);
   }catch(e){}
 }
 const reactions = {
   correct:["EXCELENTE CORAZÓN","MUY BIENNNNN, TE ESTÁS LUCIENDO"],
   wrong:["iiiiiiiiiiiii se equivocó iiiiiiiii","IIIiiiiiiii SE CONFUNDIÓ EN ALGO FÁCIL IIIIIIIIIII"]
 };
 function show(id){screens.forEach(s=>$(s).classList.toggle("hidden",s!==id));window.scrollTo({top:0,behavior:"smooth"});}
 function updateProgress(){
   const pct=Math.round((index/questions.length)*100);
   $("question-count").textContent=`EXPEDIENTE ${String(index+1).padStart(2,"0")} / 20`;
   $("progress-percent").textContent=`${String(pct).padStart(2,"0")}%`;
   $("progress-fill").style.width=`${pct}%`;
   $("score-live").textContent=`ACIERTOS: ${score}`;
   $("streak-label").textContent=`RACHA: ${streak}`;
 }
 function renderQuestion(){
   locked=false; $("feedback").classList.add("hidden");
   const item=questions[index]; updateProgress();
   $("question-tag").textContent=`ARCHIVE ENTRY / ${String(index+1).padStart(3,"0")}`;
   $("question-text").textContent=item.q;
   const wrap=$("answers"); wrap.innerHTML="";
   item.a.forEach((answer,i)=>{
     const btn=document.createElement("button"); btn.className="answer";
     const letter=document.createElement("span"); letter.className="letter"; letter.textContent=String.fromCharCode(65+i);
     const label=document.createElement("span"); label.textContent=answer;
     btn.append(letter,label); btn.addEventListener("click",()=>choose(i,btn)); wrap.append(btn);
   });
 }
 function choose(choice, selected){
   if(locked)return; locked=true;
   const item=questions[index], correct=choice===item.c;
   if(correct){score++;streak++;uiTone("good");}else{streak=0;uiTone("wrong");}
   [...$("answers").children].forEach((btn,i)=>{btn.disabled=true;if(i===item.c)btn.classList.add("correct");if(i===choice&&!correct)btn.classList.add("wrong");});
   let message=correct?reactions.correct[0]:reactions.wrong[0];
   if(correct&&streak>=6)message="Te amo mi amor llevas una racha así bien buena te odio";
   else if(correct&&streak>=4)message="Milagro que llevas tantas buenas ey";
   else if(!correct&&index>=5&&score<Math.floor(index/2))message="JAKSJAKJSKAJKSAKSJKAK iiiiiiiii se esta equivocando asi mucho bastante iiiiii";
   $("feedback").textContent=message; $("feedback").classList.remove("hidden");
   $("score-live").textContent=`ACIERTOS: ${score}`;$("streak-label").textContent=`RACHA: ${streak}`;
   const next=document.createElement("button");next.className="answer";next.style.marginTop="12px";next.style.width="100%";
   next.innerHTML=`<span class="letter">↳</span><span>${index===questions.length-1?"VER RESULTADO":"SIGUIENTE EXPEDIENTE"}</span>`;
   next.addEventListener("click",()=>{index++;if(index<questions.length)renderQuestion();else showResults();});
   $("answers").append(next);
 }
 function showResults(){
   const rank=score<=5?["Ciudadana perdida de Zaun","Jiji muy poquitas"]:score<=10?["Turista de la Ciudad Subterránea","Siguen siendo muy poquitas."]:score<=15?["Aprendiz de Piltover","Mejoraste, pero igual."]:score<=19?["Leyenda de Zaun","AHORA SIIIII, ya aprobaste el examen te amo"]:["La verdadera Jinx","Teodiocorazonteodioteodio"];
   $("result-score").textContent=String(score).padStart(2,"0");$("result-rank").textContent=rank[0];$("result-comment").textContent=rank[1];
   const pct=Math.round(score/20*100);$("result-percent").textContent=`${pct}% DE PRECISIÓN`;
   $("result-meter-fill").style.width=`${pct}%`;
   $("consequence-box").classList.toggle("hidden",score>=15);
   const resultScreen=$("results-screen");
   resultScreen.classList.remove("rank-zaun","rank-piltover","rank-legend","rank-perfect");
   resultScreen.classList.add(score<=5?"rank-zaun":score<=10?"rank-piltover":score<=19?"rank-legend":"rank-perfect");
   $("result-flavor").textContent=score===20?"A PERFECT RECORD. IMPOSSIBLE?":score>=16?"THE UNDERCITY ACKNOWLEDGES YOU.":score>=11?"PROGRESS HAS BEEN RECORDED.": "THE ARCHIVE IS NOT IMPRESSED.";
   $("perfect-surprise").classList.toggle("hidden",score!==20);
   $("secret-text").textContent="Papita, gracias por compartir conmigo una serie que significa tanto para mí. Ahora tenemos un montón de personajes, historias y referencias que podemos compartir. Y aunque te haya molestado durante todo este examen, espero que sepas que me hace muy feliz poder compartir estas cositas contigo. Te quiero muchísimo. ♡";
   show("results-screen");
 }
 $("start-btn").addEventListener("click",()=>{index=0;score=0;streak=0;show("quiz-screen");renderQuestion();});
 $("restart-btn").addEventListener("click",()=>{index=0;score=0;streak=0;show("welcome-screen");});
})();