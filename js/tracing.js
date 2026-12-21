(() => {
  const board=document.getElementById('drawingBoard');
  const canvas=document.getElementById('drawingCanvas');
  const ctx=canvas.getContext('2d');
  const guide=document.getElementById('guideGroup');
  let strokes=[], active=false, progress=0, completed=false, lastPoint=null, currentStroke=0;
  const svgNS='http://www.w3.org/2000/svg';
  const TOTAL=100;

  function resize(){
    const rect=board.getBoundingClientRect(), dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(rect.width*dpr); canvas.height=Math.round(rect.height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=17;ctx.strokeStyle='#ff91ad';
  }
  function toScreen(p){return{x:p[0]/600*canvas.clientWidth,y:p[1]/430*canvas.clientHeight}}
  function nearest(p,strokeIndex){
    const pts=strokes[strokeIndex];let best=Infinity, bestRatio=0,total=0,along=0;
    for(let i=0;i<pts.length-1;i++){
      const a=toScreen(pts[i]),b=toScreen(pts[i+1]),dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy;
      const seg=Math.sqrt(len2),t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/len2));
      const q={x:a.x+t*dx,y:a.y+t*dy},d=Math.hypot(p.x-q.x,p.y-q.y);
      if(d<best){best=d;bestRatio=(along+t*seg)/(total+seg)}
      along+=seg;total+=seg;
    }
    return{distance:best,ratio:bestRatio};
  }
  function drawGuides(){
    guide.innerHTML='';
    strokes.forEach((pts,i)=>{
      const path=document.createElementNS(svgNS,'path');
      path.setAttribute('class','guide-line');
      path.setAttribute('d',pts.map((p,j)=>(j?'L':'M')+p[0]+' '+p[1]).join(' '));
      guide.appendChild(path);
      const start=document.createElementNS(svgNS,'circle');
      start.setAttribute('cx',pts[0][0]);start.setAttribute('cy',pts[0][1]);start.setAttribute('r','13');start.setAttribute('class','start-dot');
      guide.appendChild(start);
      const end=pts[pts.length-1],finish=document.createElementNS(svgNS,'circle');
      finish.setAttribute('cx',end[0]);finish.setAttribute('cy',end[1]);finish.setAttribute('r','12');finish.setAttribute('class','end-dot');
      guide.appendChild(finish);
      const num=document.createElementNS(svgNS,'text');
      num.setAttribute('x',pts[0][0]-9);num.setAttribute('y',pts[0][1]-20);num.setAttribute('class','guide-caption');
      num.textContent=String(i+1);guide.appendChild(num);
    });
    const caption=document.createElementNS(svgNS,'text');
    caption.setAttribute('x','300');caption.setAttribute('y','410');caption.setAttribute('text-anchor','middle');caption.setAttribute('class','guide-caption');
    caption.textContent='Ikuti titik hijau sampai titik kuning';
    guide.appendChild(caption);
  }
  function updateUI(){
    document.getElementById('progressFill').style.width=progress+'%';
  }
  function say(message){
    if(window.appSoundEnabled && 'speechSynthesis' in window){
      speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(message);
      utterance.lang='id-ID';utterance.rate=.88;speechSynthesis.speak(utterance);
    }
  }
  function load(letter){
    strokes=window.LETTER_STROKES[letter]||window.LETTER_STROKES.M;
    active=false;progress=0;completed=false;lastPoint=null;currentStroke=0;
    ctx.clearRect(0,0,canvas.width,canvas.height);drawGuides();updateUI();resize();
    document.getElementById('currentLetter').textContent=letter;
    document.getElementById('successLetter').textContent=letter;
    document.getElementById('hint').textContent='Mulai dari titik hijau 🍀';
    document.getElementById('feedback').textContent='Sentuh titik hijau untuk mulai ya! 🍀';
    document.getElementById('successOverlay').classList.remove('show');
  }
  function pos(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
  canvas.addEventListener('pointerdown',e=>{
    if(completed)return;
    const p=pos(e),start=toScreen(strokes[currentStroke][0]);
    if(Math.hypot(p.x-start.x,p.y-start.y)>Math.max(42,canvas.clientWidth*.09)){
      document.getElementById('feedback').textContent='Mulai dari titik hijau dulu, ya! 🍀';return;
    }
    active=true;lastPoint=p;canvas.setPointerCapture(e.pointerId);
    document.getElementById('feedback').textContent='Bagus! Ikuti jalurnya pelan-pelan 💗';
    say('Bagus! Ikuti jalurnya pelan-pelan');
  });
  canvas.addEventListener('pointermove',e=>{
    if(!active||completed)return;
    const p=pos(e),n=nearest(p,currentStroke);
    if(n.distance<Math.max(34,canvas.clientWidth*.075)){
      ctx.beginPath();ctx.moveTo(lastPoint.x,lastPoint.y);ctx.lineTo(p.x,p.y);ctx.stroke();
      const strokeShare=100/strokes.length;
      progress=Math.max(progress,Math.min(100,currentStroke*strokeShare+n.ratio*strokeShare));
      updateUI();lastPoint=p;
      if(n.ratio>.985){
        active=false;currentStroke++;
        if(currentStroke>=strokes.length){
          completed=true;progress=100;updateUI();
          document.getElementById('feedback').textContent='Kamu hebat! Huruf selesai! 🌟';
          say('Hebat sekali! Kamu berhasil menulis huruf '+document.getElementById('currentLetter').textContent);
          setTimeout(()=>document.getElementById('successOverlay').classList.add('show'),450);
        }else{
          document.getElementById('hint').textContent='Bagus! Lanjut goresan '+(currentStroke+1)+' ✨';
          document.getElementById('feedback').textContent='Satu goresan lagi! Cari titik hijau berikutnya.';
          say('Bagus! Lanjutkan goresan berikutnya');
        }
      }
    }
  });
  canvas.addEventListener('pointerup',()=>active=false);
  canvas.addEventListener('pointercancel',()=>active=false);
  window.addEventListener('resize',()=>{resize();});
  window.Tracing={load,reset:()=>load(document.getElementById('currentLetter').textContent)};
  window.addEventListener('DOMContentLoaded',()=>load('M'));
})();
