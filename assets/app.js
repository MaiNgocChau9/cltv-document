(function(){
  try{
    var key='cltv-done:'+location.pathname.split('/').pop();
    var box=document.querySelector('.done');
    if(box){
      box.checked=localStorage.getItem(key)==='1';
      box.addEventListener('change',function(){
        localStorage.setItem(key,box.checked?'1':'0');
      });
    }
    var note=document.getElementById('note'), saved=document.getElementById('saved');
    if(note){
      note.value=localStorage.getItem('cltv-note')||'';
      note.addEventListener('input',function(){
        localStorage.setItem('cltv-note',note.value);
        if(saved)saved.textContent='da luu '+new Date().toLocaleTimeString();
      });
      var clr=document.getElementById('clear');
      if(clr)clr.addEventListener('click',function(){
        note.value=''; localStorage.removeItem('cltv-note');
        if(saved)saved.textContent='da xoa';
      });
    }
  }catch(e){}
})();
