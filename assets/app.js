const $=s=>document.querySelector(s), show=id=>$('#'+id).showModal();
$('#menu').onclick=()=>$('nav').classList.toggle('open');
document.addEventListener('click',e=>{
  if(e.target.tagName==='DIALOG'&&e.target.id!=='disclaimer') return e.target.close();
  const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.open) show(b.dataset.open);
  if('close' in b.dataset) b.closest('dialog').close();
  if(b.dataset.service){const d=$('#service');d.querySelector('h2').textContent=b.dataset.service;d.querySelector('p').textContent=b.dataset.info;d.showModal();}
  if(b.id==='enquire'){const d=$('#service');d.close();$('#consult select').value=d.querySelector('h2').textContent;show('consult');}
  if(b.dataset.pick){$('#enquiry select').value=b.dataset.pick;$('#enquiry').scrollIntoView();$('#enquiry input[name=name]').focus({preventScroll:true});}
});
let ok=false;try{ok=localStorage.getItem('agreed')}catch(e){}
if(!ok){show('disclaimer');$('#disclaimer').addEventListener('cancel',e=>e.preventDefault());}
$('#agree').onclick=()=>{try{localStorage.setItem('agreed','1')}catch(e){}$('#disclaimer').close();};
