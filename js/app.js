(() => {
const cfg=window.GIFT_CONFIG, pages=[...document.querySelectorAll(".page")];
function go(id){pages.forEach(p=>p.classList.toggle("active",p.id===id));window.scrollTo({top:0,behavior:"smooth"});if(id==="final")resetFlipbook();}
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
const form=document.getElementById("dateForm"),input=document.getElementById("dateAnswer"),bear=document.getElementById("bear"),caption=document.getElementById("bearCaption"),feedback=document.getElementById("feedback"),music=document.getElementById("music");let busy=false;
// Formato automático de fecha DD/MM/AAAA
input.addEventListener("input", () => {

    // Obtener únicamente números
    let numbers = input.value.replace(/\D/g, "").slice(0, 8);

    // Agregar las barras automáticamente
    if (numbers.length > 4) {
        numbers = numbers.slice(0, 2) + "/" +
                  numbers.slice(2, 4) + "/" +
                  numbers.slice(4);
    } 
    else if (numbers.length > 2) {
        numbers = numbers.slice(0, 2) + "/" +
                  numbers.slice(2);
    }

    input.value = numbers;
});
function norm(v){let d=v.trim().replace(/\D/g,"");return d.length===8?`${d.slice(0,2)}/${d.slice(2,4)}/${d.slice(4)}`:"";}
form.addEventListener("submit",async e=>{e.preventDefault();if(busy)return;let answer=norm(input.value);if(!cfg.validDates.includes(answer)){busy=true;input.disabled=true;bear.classList.add("angry");feedback.textContent="¡Esa no era! El osito está un poquito molesto…";caption.textContent="¡Nooo! Esa fecha no es…";setTimeout(()=>{bear.classList.remove("angry");bear.classList.add("sigh");caption.textContent="Ufff… volvamos a intentarlo.";feedback.textContent="Respira, osito. Puedes intentarlo otra vez.";},1100);setTimeout(()=>{bear.classList.remove("sigh");caption.textContent="Estoy cuidando la entrada…";input.disabled=false;input.focus();busy=false;},2200);return;}
feedback.textContent="¡Lo recordaste! El osito te deja pasar…";caption.textContent="¡Bienvenida! ✨";form.querySelector("button").disabled=true;music.src=cfg.musicPath;music.volume=cfg.musicVolume;try{await music.play();}catch(err){console.info("El navegador no permitió iniciar el audio.",err);}setTimeout(()=>go("letter"),650);
});
const santa=document.getElementById("santaMessage");function showSanta(){santa.classList.add("show");}document.getElementById("santa").addEventListener("click",showSanta);document.getElementById("sack").addEventListener("click",showSanta);document.getElementById("closeSanta").addEventListener("click",()=>santa.classList.remove("show"));
const fm=document.getElementById("flakeMessage"),flake=document.getElementById("flake");
flake.addEventListener("click",()=>fm.classList.toggle("show"));document.getElementById("closeFlake").addEventListener("click",()=>fm.classList.remove("show"));
// Pequeñas partículas de nieve salen alrededor del copo sin moverlo de su sitio.
const particleLayer=flake.querySelector(".flake-particles");
for(let i=0;i<12;i++){const dot=document.createElement("i");const angle=(Math.PI*2*i)/12;dot.style.setProperty("--dx",`${Math.cos(angle)* (18+(i%3)*8)}px`);dot.style.left=`${Math.sin(angle)*8}px`;dot.style.top=`${Math.cos(angle)*5}px`;dot.style.animationDelay=`${(i%6)*.38}s`;dot.style.animationDuration=`${1.8+(i%4)*.35}s`;particleLayer.appendChild(dot);}

const stage=document.getElementById("flip"),img=document.getElementById("frame"),placeholder=document.getElementById("placeholder"),instruction=document.getElementById("instruction"),message=document.getElementById("finalMessage"),replay=document.getElementById("replay"),turningPage=document.getElementById("turningPage"),pageFront=document.getElementById("pageFront"),pageBack=document.getElementById("pageBack");
let frames=[],idx=0,turnTimer=0,running=false,ready=false;
const path=n=>`${cfg.flipbook.folder}${cfg.flipbook.prefix}${String(n).padStart(3,"0")}${cfg.flipbook.extension}`;
Promise.all(Array.from({length:cfg.flipbook.totalFrames},(_,i)=>new Promise(resolve=>{let im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=path(i+1);}))).then(a=>{frames=a.filter(Boolean);if(frames.length===cfg.flipbook.totalFrames){ready=true;img.src=frames[0].src;stage.classList.add("ready");placeholder.style.display="none";}else instruction.textContent="Añade todos los fotogramas indicados en LEEME.md y vuelve a cargar la página.";});
function stop(){running=false;if(turnTimer)clearTimeout(turnTimer);turnTimer=0;turningPage.classList.remove("turning");stage.classList.remove("is-playing");}
function turnNext(){
  if(!running)return;
  if(idx>=frames.length-1){stop();instruction.textContent="Un pequeño detalle, solo para ti.";message.classList.add("show");replay.classList.add("show");return;}
  const next=idx+1;
  // La hoja superior muestra el fotograma actual por delante y el siguiente por detrás.
  pageFront.src=frames[idx].src;
  pageBack.src=frames[next].src;
  img.src=frames[next].src; // queda visible debajo al terminar de girar la hoja
  turningPage.style.setProperty("--page-duration",`${1000/cfg.flipbook.fps}ms`);
  turningPage.classList.remove("turning");
  void turningPage.offsetWidth; // reinicia la animación CSS para el siguiente folio
  turningPage.classList.add("turning");
  idx=next;
  turnTimer=setTimeout(()=>{
    turningPage.classList.remove("turning");
    turnNext();
  },1000/cfg.flipbook.fps);
}
function play(){
  if(!ready){instruction.textContent="Primero coloca todas las imágenes del osito en la carpeta indicada.";return;}
  stop();idx=0;img.src=frames[0].src;message.classList.remove("show");replay.classList.remove("show");
  instruction.textContent="Pasa las hojitas y mira lo que este osito tiene para ti…";
  running=true;stage.classList.add("is-playing");turnNext();
}
function resetFlipbook(){
  stop();idx=0;if(ready)img.src=frames[0].src;
  message.classList.remove("show");replay.classList.remove("show");
  instruction.textContent="Pulsa el osito; es un folioscopio que hice para ti…";
}
stage.addEventListener("click",play);replay.addEventListener("click",play);window.resetFlipbook=resetFlipbook;
})();