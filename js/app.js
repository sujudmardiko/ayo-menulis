(() => {
  window.appSoundEnabled=true;
  const grid=document.getElementById('letterGrid');
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  let current='M';
  function choose(letter){
    current=letter;
    document.querySelectorAll('.letter-choice').forEach(b=>b.classList.toggle('active',b.dataset.letter===letter));
    window.Tracing.load(letter);
  }
  alphabet.forEach(letter=>{
    const button=document.createElement('button');
    button.type='button';button.className='letter-choice'+(letter==='M'?' active':'');
    button.textContent=letter;button.dataset.letter=letter;
    button.setAttribute('aria-label','Belajar huruf '+letter);
    button.addEventListener('click',()=>choose(letter));
    grid.appendChild(button);
  });
  document.getElementById('resetButton').addEventListener('click',()=>window.Tracing.reset());
  document.getElementById('soundButton').addEventListener('click',e=>{
    window.appSoundEnabled=!window.appSoundEnabled;
    e.currentTarget.textContent=window.appSoundEnabled?'🔊 Suara aktif':'🔇 Suara mati';
    if(!window.appSoundEnabled&&'speechSynthesis'in window)speechSynthesis.cancel();
  });
  function next(){const i=alphabet.indexOf(current);choose(alphabet[(i+1)%alphabet.length]);}
  document.getElementById('nextButton').addEventListener('click',next);
  document.getElementById('tryAgainButton').addEventListener('click',()=>window.Tracing.reset());
  document.getElementById('nextLetterButton').addEventListener('click',next);
})();
