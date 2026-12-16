// Isi nombor WhatsApp tuan rumah (format antarabangsa, tanpa +), contoh: "60123456789"
var WA_NUMBER = "";
var GOOGLE_SHEETS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwO4K4XGtKDml-uXeGrEblHnVoMat2VmQPoPVScognZfD3ik1oTovMWQKyqHd3DPrYP/exec";
var DEADLINE = new Date("2027-01-31T23:59:59+08:00");
var $ = function(i){return document.getElementById(i)};
Array.prototype.forEach.call($("floaters").children,function(star){
  star.style.left=(4+Math.random()*86)+"%";
  star.style.top=(3+Math.random()*90)+"%";
});
function val(){return {name:$("n").value.trim(),count:Number($("c").value),status:document.querySelector("input[name=s]:checked").value}}
function say(t){$("status").textContent=t}
if (new Date() > DEADLINE){$("send").disabled=true;say("Tarikh akhir pengesahan telah tamat.")}

var audioPlayer=$("audioPlayer");
audioPlayer.src="songs/ssstik.io_1797317016883.mp3";
var musicToggle=$("musicToggle");
var musicLabel=$("musicLabel");
function setMusicState(isPlaying){
  musicLabel.textContent=isPlaying?"Stop":"Main";
  musicToggle.setAttribute("aria-label",isPlaying?"Hentikan muzik":"Mainkan muzik");
  musicToggle.setAttribute("aria-pressed",String(isPlaying));
}
audioPlayer.play().then(function(){
  setMusicState(true);
}).catch(function(){
  setMusicState(false);
});
musicToggle.onclick=function(){
  if(audioPlayer.paused){
    audioPlayer.play().then(function(){
      setMusicState(true);
    }).catch(function(error){
      console.warn("Muzik tidak dapat dimainkan.",error);
      setMusicState(false);
    });
  }else{
    audioPlayer.pause();
    setMusicState(false);
  }
};
var photo=$("eidrees-photo");
var photoPlaceholder=$("photo-placeholder");
photo.onload=function(){photoPlaceholder.hidden=true};
photo.onerror=function(){this.hidden=true;photoPlaceholder.hidden=false};
if(photo.complete){
  if(photo.naturalWidth>0){photoPlaceholder.hidden=true}else{photo.hidden=true;photoPlaceholder.hidden=false}
}

var whatsappButton=$("wa");
if(whatsappButton)whatsappButton.onclick=function(){
  var v=val(); if(!v.name){say("Sila isi nama tetamu.");return}
  var t="Salam, saya "+v.name+". RSVP Majlis Hari Jadi Muhamad Eidrees (6 Feb 2027): "+v.status+(v.status==="Hadir"?", "+v.count+" orang":"")+"."; 
  window.open("https://wa.me/"+WA_NUMBER+"?text="+encodeURIComponent(t),"_blank");
};

$("f").onsubmit=async function(e){
  e.preventDefault();
  var v=val(); if(!v.name){say("Sila isi nama tetamu.");return}
  if(!GOOGLE_SHEETS_WEB_APP_URL){say("Simpanan Google Sheets belum disediakan. Sila hubungi tuan rumah.");return}
  $("send").disabled=true;
  try{
    await fetch(GOOGLE_SHEETS_WEB_APP_URL,{
      method:"POST",
      mode:"no-cors",
      headers:{"Content-Type":"text/plain;charset=utf-8"},
      body:JSON.stringify({name:v.name,count:v.status==="Hadir"?v.count:0,status:v.status})
    });
    say("Terima kasih, "+v.name+"! RSVP anda telah dihantar.");
    $("f").reset();
  }catch(err){say("Maaf, RSVP gagal dihantar. Sila cuba lagi atau hubungi tuan rumah.")}
  $("send").disabled=false;
};
