/* ============ REVIEWS ============
   Shared reviews use Firebase Firestore (free plan is enough).
   1) Create a project at console.firebase.google.com and add a Web app.
   2) Create a Firestore database and paste the config below.
   3) Paste the security rules from the instructions.
   Leave the values empty to run in test mode (saved in this browser only). */
var FIREBASE_CONFIG={apiKey:"",authDomain:"",projectId:"",appId:""};

(function(){
  var $=function(id){return document.getElementById(id)};
  var list=$('rlist'),form=$('rform'),msg=$('msg'),send=$('rsend'),store=null,reviews=[];
  var useCloud=!!(FIREBASE_CONFIG.apiKey&&FIREBASE_CONFIG.projectId);

  function stars(n){return '★★★★★'.slice(0,n)+'☆☆☆☆☆'.slice(0,5-n)}
  function fmt(d){try{return new Intl.DateTimeFormat(undefined,{day:'numeric',month:'short',year:'numeric'}).format(d)}catch(e){return ''}}
  function say(t,c){msg.textContent=t;msg.className='msg '+(c||'')}

  function render(){
    list.textContent='';
    if(!reviews.length){var e=document.createElement('div');e.className='empty';e.textContent='No reviews yet. Be the first to share your opinion.';list.appendChild(e)}
    reviews.forEach(function(r){
      var a=document.createElement('article');a.className='rev';
      var h=document.createElement('header');
      var av=document.createElement('span');av.className='av';av.textContent=(r.name||'?').trim().charAt(0).toUpperCase();
      var w=document.createElement('div'),b=document.createElement('b'),t=document.createElement('time');
      b.textContent=r.name;t.textContent=fmt(r.date);w.appendChild(b);w.appendChild(t);
      var st=document.createElement('span');st.className='stars';st.textContent=stars(r.rating);st.setAttribute('aria-label',r.rating+' out of 5');
      h.appendChild(av);h.appendChild(w);h.appendChild(st);
      var p=document.createElement('p');p.textContent=r.text;
      a.appendChild(h);a.appendChild(p);list.appendChild(a);
    });
    var box=$('summary');
    if(reviews.length){
      var sum=reviews.reduce(function(x,r){return x+r.rating},0),avg=sum/reviews.length;
      $('avg').textContent=avg.toFixed(1);$('avgStars').textContent=stars(Math.round(avg));
      $('total').textContent=reviews.length+(reviews.length===1?' review':' reviews');box.hidden=false;
    }else box.hidden=true;
  }

  /* ---- storage backends ---- */
  function localBackend(){
    var KEY='formanova_reviews',mem=[];
    function read(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return mem}}
    function load(){reviews=read().map(function(r){return{name:r.name,rating:r.rating,text:r.text,date:new Date(r.t)}}).sort(function(a,b){return b.date-a.date});render()}
    return{
      start:load,
      add:function(r){
        var all=read();all.push({name:r.name,rating:r.rating,text:r.text,t:Date.now()});mem=all;
        try{localStorage.setItem(KEY,JSON.stringify(all))}catch(e){}
        load();return Promise.resolve();
      }
    };
  }
  function loadScript(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
  function cloudBackend(){
    var col=null;
    return{
      start:function(){
        var base='https://www.gstatic.com/firebasejs/10.12.2/';
        return loadScript(base+'firebase-app-compat.js').then(function(){return loadScript(base+'firebase-firestore-compat.js')}).then(function(){
          firebase.initializeApp(FIREBASE_CONFIG);
          col=firebase.firestore().collection('reviews');
          col.orderBy('createdAt','desc').limit(50).onSnapshot(function(snap){
            reviews=snap.docs.map(function(d){var x=d.data();return{name:String(x.name||''),rating:Number(x.rating)||0,text:String(x.text||''),date:x.createdAt?x.createdAt.toDate():new Date()}});
            render();
          },function(){list.textContent='';var e=document.createElement('div');e.className='empty';e.textContent='Reviews cannot be loaded right now. Please try again later.';list.appendChild(e)});
        });
      },
      add:function(r){return col.add({name:r.name,rating:r.rating,text:r.text,createdAt:firebase.firestore.FieldValue.serverTimestamp()})}
    };
  }

  /* ---- form ---- */
  $('rtext').addEventListener('input',function(){$('cnt').textContent=this.value.length});
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if($('rhp').value)return; // bot
    var name=$('rname').value.trim(),text=$('rtext').value.trim(),chk=form.querySelector('input[name=rating]:checked');
    if(name.length<2)return say('Please enter your name.','err');
    if(!chk)return say('Please choose a rating from 1 to 5 stars.','err');
    if(text.length<3)return say('Please write a short opinion.','err');
    var last=0;try{last=+localStorage.getItem('formanova_last')||0}catch(x){}
    if(Date.now()-last<30000)return say('Please wait a few seconds before sending another review.','err');
    if(!store)return say('Reviews are not ready yet. Please try again in a moment.','err');
    send.disabled=true;say('Sending…');
    store.add({name:name,rating:+chk.value,text:text}).then(function(){
      try{localStorage.setItem('formanova_last',Date.now())}catch(x){}
      form.reset();$('cnt').textContent='0';say('Thank you! Your review is published.','ok');
    }).catch(function(){say('Something went wrong. Please try again.','err')}).then(function(){send.disabled=false});
  });

  /* ---- start ---- */
  $('demo').hidden=useCloud;
  store=useCloud?cloudBackend():localBackend();
  Promise.resolve(store.start()).catch(function(){
    store=localBackend();store.start();$('demo').hidden=false;
  });
})();
