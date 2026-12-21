(function(){
  var mb=document.querySelector('.menu-btn'),nav=document.getElementById('menu');
  mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);});
  nav.addEventListener('click',function(e){if(e.target.tagName==='A'){nav.classList.remove('open');mb.setAttribute('aria-expanded','false');}});
  document.getElementById('yr').textContent=new Date().getFullYear();

  var NOMOR='6285814358753',f=document.getElementById('spmb-form'),st=document.getElementById('status');
  function tgl(v){if(!v)return '';var p=v.split('-');var b=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];return +p[2]+' '+b[+p[1]-1]+' '+p[0];}
  function teks(){
    var d=new FormData(f),g=function(k){return String(d.get(k)||'').trim()||'-'};
    return ['Assalamu\u2019alaikum, saya mendaftar SPMB SMK IT Al-Kasyaf Boarding School TP 2027/2028.','',
      'DATA CALON MURID',
      'Nama: '+g('nama'),'Jenis kelamin: '+g('jk'),'NISN: '+g('nisn'),
      'Tempat, tanggal lahir: '+g('tmplahir')+', '+(tgl(d.get('tgllahir'))||'-'),
      'Agama: '+g('agama'),'Anak ke-: '+g('anak'),'Alamat: '+g('alamat'),
      'WhatsApp: '+g('hp'),'Surel: '+g('email'),'',
      'SEKOLAH ASAL','Sekolah: '+g('asal'),'Tahun lulus: '+g('lulus'),'',
      'ORANG TUA / WALI','Ayah: '+g('ayah'),'Ibu: '+g('ibu'),'Pekerjaan: '+g('kerja'),'WhatsApp wali: '+g('hpwali'),'',
      'PILIHAN','Gelombang: '+g('gel'),'Konsentrasi: '+g('kk'),'Tinggal: '+g('tinggal'),'Info dari: '+g('info')].join('\n');
  }
  function wa(){window.open('https://wa.me/'+NOMOR+'?text='+encodeURIComponent(teks()),'_blank','noopener');}
  function cek(){if(f.checkValidity())return true;f.reportValidity();st.textContent='Ada isian wajib yang belum lengkap atau belum sesuai format. Periksa kolom yang ditandai.';return false;}
  // Turnstile (aktif bila data-sitekey diisi)
  var ts=document.getElementById('ts'),tsId=null;
  if(ts.dataset.sitekey){
    var sc=document.createElement('script');sc.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';sc.async=true;
    sc.onload=function(){tsId=window.turnstile.render(ts,{sitekey:ts.dataset.sitekey})};document.head.appendChild(sc);
  }
  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(!cek())return;
    var btn=document.getElementById('kirim');btn.disabled=true;st.textContent='Mengirim…';
    var o={};new FormData(f).forEach(function(v,k){o[k]=v});
    if(tsId!==null)o.token=window.turnstile.getResponse(tsId);
    fetch('/api/daftar',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)}).then(function(r){
      var ct=r.headers.get('content-type')||'';
      if(!ct.includes('json'))throw new Error('tidak-ada-server');
      return r.json().then(function(d){return {s:r.status,d:d}});
    }).then(function(x){
      if(x.d.ok){f.reset();if(tsId!==null)window.turnstile.reset(tsId);st.textContent='Pendaftaran terkirim. Panitia akan menghubungi nomor WhatsApp yang Anda isi. Anda juga bisa menekan Kirim lewat WhatsApp untuk mempercepat konfirmasi.';}
      else{st.textContent=x.d.pesan||'Pendaftaran gagal dikirim.';if(tsId!==null)window.turnstile.reset(tsId);}
    }).catch(function(){
      wa();st.textContent='Server pendaftaran belum dapat dihubungi, jadi WhatsApp dibuka dengan data Anda. Tekan kirim di WhatsApp untuk menyelesaikan.';
    }).then(function(){btn.disabled=false});
  });
  document.getElementById('wa').addEventListener('click',function(){if(cek()){wa();st.textContent='WhatsApp dibuka dengan data Anda. Tekan kirim di WhatsApp untuk menyelesaikan.';}});
  document.getElementById('salin').addEventListener('click',function(){
    if(!f.checkValidity()){f.reportValidity();st.textContent='Lengkapi dulu isian wajib sebelum menyalin data.';return;}
    var t=teks();
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){st.textContent='Data disalin. Tempel ke WhatsApp panitia: 0858 1435 8753.';},function(){
      var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');st.textContent='Data disalin. Tempel ke WhatsApp panitia: 0858 1435 8753.';}catch(x){st.textContent='Gagal menyalin. Gunakan tombol Kirim lewat WhatsApp.';}a.remove();
    });
  });
})();
