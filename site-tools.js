(function(){
  var GA_ID='G-4XSD3XG8TL';
  var ADS_ID='AW-18418656145';
  var META_ID='127944994281591';

  if(!window.dataLayer)window.dataLayer=[];
  if(!window.gtag){
    window.gtag=function(){window.dataLayer.push(arguments);};
    var ga=document.createElement('script');
    ga.async=true;
    ga.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;
    document.head.appendChild(ga);
    window.gtag('js',new Date());
    window.gtag('config',GA_ID);
  }
  window.gtag('config',ADS_ID);

  if(!window.fbq){
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init',META_ID);
    fbq('track','PageView');
  }

  function px(type,name,data){
    if(window.fbq){try{fbq(type,name,data||{});}catch(e){}}
  }
  function gaEvent(name,data){
    if(window.gtag){try{gtag('event',name,data||{});}catch(e){}}
  }
  function pageName(){
    return (location.pathname.split('/').pop()||'index.html').replace('.html','')||'home';
  }

  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a');
    if(!a)return;
    var h=a.getAttribute('href')||'';
    var page=pageName();
    const project=a.dataset.project || ({'leiba-yavne.html':'leiba','rehovot-eisenberg-project.html':'eisenberg','blenheim-rehovot.html':'blenheim'})[h.split('#')[0]];
    if(project) gaEvent('project_open',{page:page,project:project});
    if(a.dataset.room) gaEvent('project_section',{page:page,section:a.dataset.room});
    if(h.indexOf('wa.me/')>-1||h.indexOf('api.whatsapp.com')>-1){
      px('track','Contact',{method:'whatsapp',page:page});
      gaEvent('whatsapp_click',{page:page,source:a.closest('.site-tools-floating')?'floating':'link'});
    }else if(h.indexOf('tel:')===0){
      px('track','Contact',{source:'phone',page:page});
      gaEvent('phone_click',{source:'phone',page:page});
    }else if(h.indexOf('mailto:')===0){
      px('track','Contact',{source:'email',page:page});
      gaEvent('email_click',{source:'email',page:page});
    }else if(h.indexOf('facebook.com/reel')>-1||h.indexOf('youtube.com')>-1||h.indexOf('youtu.be')>-1){
      px('trackCustom','VideoClick',{source:'video',page:page});
      gaEvent('video_click',{source:'video',page:page});
    }else if(h.indexOf('.html')>-1){
      px('trackCustom','ViewImportantPageClick',{destination:h,page:page});
      gaEvent('internal_link_click',{destination:h,page:page});
    }
  },true);

  // Contact intent and provider-accepted forms are different funnel steps.
  if(pageName()==='leiba-yavne' && ['#kitchen','#client-review','#office','#main-space'].includes(location.hash)){
    gaEvent('project_section',{page:pageName(),section:location.hash.slice(1)});
  }
  const pending = new WeakSet();
  document.addEventListener('submit', async function (event) {
    const form = event.target;
    if (!form.matches('form[action^="https://formsubmit.co/"]')) return;
    event.preventDefault();
    if (pending.has(form)) return;
    const button = form.querySelector('[type="submit"]');
    const status = document.getElementById(form.id === 'pinuiBinuiForm' ? 'pinuiFormStatus' : 'formStatus');
    const fields = new FormData(form);
    const digits = String(fields.get('phone') || '').replace(/\D/g,'');
    const context = {form_id:form.id, page:pageName()};
    const report = (message, reason) => {
      status.textContent = message;
      status.style.color = '#962e20';
      gaEvent('form_error', {...context,reason});
    };
    if (fields.get('_honey') || digits.length < 9 || digits.length > 12 ||
        /\b(?:casino|crypto|viagra|porn|escort|sex)\b|https?:\/\/|www\./i.test(
          ['name','message','feeling'].map(k => fields.get(k) || '').join(' '))) {
      report('בדקו את מספר הטלפון והסירו קישורים מההודעה.', 'validation');
      return;
    }
    const original = button.textContent;
    pending.add(form);
    button.disabled = true;
    button.textContent = 'שולחת…';
    status.style.color = '';
    status.textContent = 'הפרטים נשלחים…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    let leaving = false;
    try {
      const target = new URL(form.action);
      if (!target.pathname.startsWith('/ajax/')) target.pathname = '/ajax' + target.pathname;
      fields.delete('_next');
      const response = await fetch(target.href, {method:'POST',body:fields,headers:{Accept:'application/json'},signal:controller.signal});
      const result = await response.json();
      if (!response.ok || !(result.success === true || result.success === 'true')) throw new Error('unconfirmed');
      form.reset();
      status.textContent = 'תודה, הפרטים התקבלו. אחזור אליכם בהקדם.';
      status.style.color = '#216145';
      gaEvent('generate_lead', {...context,method:'form'});
      px('track','Lead',context);
      if (['contactForm','leadForm'].includes(form.id)) {
        leaving = true;
        setTimeout(() => location.assign('thank-you.html'), 600);
      }
    } catch (error) {
      report('לא התקבל אישור לשליחה. הפרטים נשמרו בטופס ואפשר לפנות גם בטלפון 050-7555667.', error.name==='AbortError'?'timeout':'unconfirmed');
    } finally {
      clearTimeout(timer);
      const unlock = () => {pending.delete(form); button.disabled=false; button.textContent=original;};
      if (leaving) window.addEventListener('pageshow',unlock,{once:true});
      else unlock();
    }
  });
  document.addEventListener('submit', event => {
    if (event.target.id === 'mamadForm') {
      gaEvent('whatsapp_click',{page:pageName(),source:'questionnaire'});
      px('track','Contact',{method:'whatsapp'});
    }
  });

  var fired={50:0,75:0,90:0};
  function scrollCheck(){
    var d=document.documentElement,b=document.body,top=window.pageYOffset||d.scrollTop||0,total=Math.max(b.scrollHeight,d.scrollHeight)-innerHeight;
    if(total<=0)return;
    var p=Math.round(top/total*100);
    [50,75,90].forEach(function(m){
      if(!fired[m]&&p>=m){
        fired[m]=1;
        px('trackCustom','ScrollDepth',{percent:m,page:pageName()});
        gaEvent('scroll_depth',{percent:m,page:pageName()});
      }
    });
  }
  var stimer;
  addEventListener('scroll',function(){clearTimeout(stimer);stimer=setTimeout(scrollCheck,200);},{passive:true});
})();

function initializeSiteTools(){
  var st=document.createElement('style');
  st.textContent='html,body{max-width:100%!important;overflow-x:clip!important}.site-tools-floating{position:fixed!important;left:18px!important;bottom:18px!important;z-index:99999!important;display:flex!important;flex-direction:column!important;gap:8px!important;align-items:flex-start!important}.site-tools-btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;text-decoration:none!important;font-family:Heebo,Arial,sans-serif!important;font-weight:700!important}.site-tools-btn-whatsapp{width:42px!important;height:42px!important;min-width:42px!important;border-radius:50%!important;background:#25D366!important;color:#fff!important;font-size:0!important;line-height:1!important;box-shadow:0 12px 28px rgba(37,211,102,.28)!important;border:1px solid rgba(255,255,255,.6)!important}.site-tools-btn-whatsapp img{width:24px!important;height:24px!important;display:block!important;filter:brightness(0) invert(1)!important}.site-tools-btn-contact{padding:0 18px!important;min-height:46px!important;border-radius:999px!important;font-size:16px!important;background:#9a642f!important;color:#fff!important}.site-back-to-top[hidden]{display:none!important}.site-back-to-top{position:fixed!important;right:12px!important;bottom:18px!important;z-index:99999!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;width:50px!important;height:50px!important;border-radius:50%!important;background:#2d9bd3!important;color:#fff!important;border:0!important;font-size:27px!important;box-shadow:0 7px 18px rgba(45,155,211,.3)!important}.menu-toggle,.submenu-toggle{display:flex!important;pointer-events:auto!important;cursor:pointer!important;z-index:10001!important}.main-menu.open{display:flex!important}.menu-item-has-submenu.open .submenu{display:flex!important}.main-menu a.active-page,.submenu a.active-page{background:#f1e4d3!important;color:#7a4b20!important;border-radius:999px!important;font-weight:900!important}.menu-item-has-submenu.active-parent>.submenu-toggle{color:#9a642f!important;font-weight:900!important}.menu-item-has-submenu.active-parent>.submenu-toggle:before{content:""!important}.ld-current-page-bar{max-width:1080px;margin:10px auto 0;padding:0 20px;box-sizing:border-box;direction:rtl;font-family:Heebo,Arial,sans-serif}.ld-current-page-inner{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:14px;color:#7b6a5a;line-height:1.6}.ld-current-page-inner a{color:#7b6a5a!important;text-decoration:none!important;font-weight:700}.ld-current-page-inner a:hover{color:#9a642f!important;text-decoration:underline!important}.ld-current-page-inner a:last-child{color:#111!important;font-weight:900}.ld-current-sep{color:#9a642f;font-weight:900}.ld-page-image{margin:0 0 24px!important;background:#fff!important;border-radius:28px!important;padding:14px!important;box-shadow:0 10px 30px rgba(0,0,0,.08)!important}.ld-page-image img{display:block!important;width:100%!important;height:360px!important;object-fit:cover!important;border-radius:20px!important}.ld-page-gallery{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:14px!important;margin-top:18px!important}.ld-page-gallery figure{margin:0!important;background:#faf8f4!important;border-radius:20px!important;padding:10px!important;border:1px solid rgba(0,0,0,.06)!important}.ld-page-gallery img{display:block!important;width:100%!important;height:190px!important;object-fit:cover!important;border-radius:14px!important}.ld-page-gallery figcaption{font:700 15px Heebo,Arial,sans-serif!important;color:#333!important;text-align:center!important;margin-top:8px!important}.ld-source-wrap{display:grid!important;gap:7px!important}.ld-source-wrap label{font:700 15px Heebo,Arial,sans-serif!important;color:#333!important}.ld-source-wrap select{width:100%!important;box-sizing:border-box!important;padding:13px 14px!important;border:1px solid #ddd!important;border-radius:12px!important;background:#fff!important;font:16px Heebo,Arial,sans-serif!important;color:#222!important}@media(max-width:850px){.ld-page-image img{height:230px!important}.ld-page-gallery{grid-template-columns:1fr!important}.ld-page-gallery img{height:210px!important}.ld-current-page-bar{padding:0 14px;margin-top:8px}.ld-current-page-inner{font-size:13px}}';
  document.head.appendChild(st);

  var a11yStyle=document.createElement('style');
  a11yStyle.textContent='.site-tools-btn-accessibility{width:42px!important;height:42px!important;min-width:42px!important;padding:0!important;border-radius:50%!important;background:#2d9bd3!important;color:#fff!important;border:0!important;box-shadow:0 7px 18px rgba(45,155,211,.3)!important;cursor:pointer!important;overflow:visible!important}.site-tools-btn-accessibility svg{display:block!important;width:42px!important;height:42px!important;overflow:visible!important}.ld-a11y-panel{position:fixed!important;left:14px!important;bottom:124px!important;z-index:100002!important;width:min(270px,calc(100vw - 28px))!important;box-sizing:border-box!important;padding:14px!important;border-radius:16px!important;background:#fff!important;color:#222!important;box-shadow:0 14px 38px rgba(0,0,0,.22)!important;border:1px solid rgba(0,0,0,.12)!important;direction:rtl!important;font-family:Heebo,Arial,sans-serif!important}.ld-a11y-panel[hidden]{display:none!important}.ld-a11y-title{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;font-size:17px!important;font-weight:800!important;margin-bottom:10px!important}.ld-a11y-close{border:0!important;background:transparent!important;font-size:24px!important;line-height:1!important;cursor:pointer!important}.ld-a11y-actions{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important}.ld-a11y-actions button{min-height:42px!important;padding:8px!important;border:1px solid #d8d8d8!important;border-radius:10px!important;background:#f7f7f7!important;color:#222!important;font:700 14px Heebo,Arial,sans-serif!important;cursor:pointer!important}.ld-a11y-actions button[aria-pressed="true"]{background:#2f2f2f!important;color:#fff!important;border-color:#2f2f2f!important}html.ld-a11y-large{font-size:118%!important}html.ld-a11y-contrast{filter:contrast(1.35)!important}html.ld-a11y-grayscale{filter:grayscale(1)!important}html.ld-a11y-contrast.ld-a11y-grayscale{filter:contrast(1.35) grayscale(1)!important}html.ld-a11y-links a{text-decoration:underline!important;text-decoration-thickness:2px!important;text-underline-offset:3px!important}';
  document.head.appendChild(a11yStyle);

  function closeAllSubmenus(except){
    var items=document.querySelectorAll('.menu-item-has-submenu');
    for(var j=0;j<items.length;j++){
      var item=items[j];
      if(item===except)continue;
      item.classList.remove('open');
      var btn=item.querySelector('.submenu-toggle');
      if(btn){
        btn.setAttribute('aria-expanded','false');
        var ar=btn.querySelector('.submenu-arrow');
        if(ar)ar.textContent='▼';
      }
    }
  }

  function bindMenus(){
    var b=document.getElementById('menuToggle');
    var m=document.getElementById('mainMenu');
    if(b&&m&&b.dataset.bound!=='1'){
      b.dataset.bound='1';
      b.onclick=function(e){e.preventDefault();e.stopPropagation();closeAllSubmenus(null);m.classList.toggle('open');b.setAttribute('aria-expanded',m.classList.contains('open')?'true':'false');};
    }
    var toggles=document.querySelectorAll('.submenu-toggle');
    for(var k=0;k<toggles.length;k++){
      var t=toggles[k];
      if(t.dataset.bound==='1')continue;
      t.dataset.bound='1';
      var label=t.textContent.replace(/[▼▲]/g,'').trim();
      t.innerHTML=label+' <span class="submenu-arrow">▼</span>';
      t.onclick=function(e){
        e.preventDefault();e.stopPropagation();
        var p=this.closest('.menu-item-has-submenu');
        if(!p)return;
        var willOpen=!p.classList.contains('open');
        closeAllSubmenus(p);
        p.classList.toggle('open',willOpen);
        this.setAttribute('aria-expanded',willOpen?'true':'false');
        var ar=this.querySelector('.submenu-arrow');
        if(ar)ar.textContent=willOpen?'▲':'▼';
      };
    }
  }

  function cleanText(el){return (el&&el.textContent?el.textContent:'').replace(/[▼▲]/g,'').trim();}
  function normalizeHref(h){if(!h)return '';var a=document.createElement('a');a.href=h;var path=(a.pathname.split('/').pop()||'index.html');if(path==='')path='index.html';return path+(a.hash||'');}
  function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c];});}

  function markCurrentPage(){
    var menu=document.getElementById('mainMenu');
    if(!menu)return;
    var currentFile=(location.pathname.split('/').pop()||'index.html');
    if(currentFile==='')currentFile='index.html';
    var currentHash=location.hash||'';
    var current=currentFile+currentHash;
    var links=[].slice.call(menu.querySelectorAll('a[href]'));
    var best=null,bestScore=-1;
    links.forEach(function(a){
      a.classList.remove('active-page');a.removeAttribute('aria-current');
      var n=normalizeHref(a.getAttribute('href'));var score=-1;
      if(n===current)score=3;else if(!currentHash&&n===currentFile)score=2;else if(currentHash&&n===currentFile)score=1;
      if(score>bestScore){bestScore=score;best=a;}
    });
    document.querySelectorAll('.menu-item-has-submenu.active-parent').forEach(function(i){i.classList.remove('active-parent');});
    if(best&&bestScore>-1){best.classList.add('active-page');best.setAttribute('aria-current','page');var parent=best.closest('.menu-item-has-submenu');if(parent)parent.classList.add('active-parent');addCurrentBar(best,parent);}
  }

  function addCurrentBar(activeLink,parent){
    var old=document.getElementById('ldCurrentPageBar');if(old)old.remove();
    var header=document.querySelector('.site-header');var main=document.querySelector('main');if(!header||!main||!activeLink)return;
    if(normalizeHref(activeLink.href)==='index.html' || main.querySelector('nav[aria-label*="פירורי"]'))return;
    var page=cleanText(activeLink);var pageHref=activeLink.getAttribute('href')||'#';var crumbs=['<a href="index.html">דף הבית</a>'];
    if(parent){var section=cleanText(parent.querySelector('.submenu-toggle'));var firstLink=parent.querySelector('.submenu a[href]');var sectionHref=parent.querySelector('#projectsSubmenu')?'index.html#projects':firstLink?firstLink.getAttribute('href'):'#';crumbs.push('<a href="'+esc(sectionHref)+'">'+esc(section)+'</a>');}
    if(page&&page!=='דף הבית')crumbs.push('<a href="'+esc(pageHref)+'" aria-current="page">'+esc(page)+'</a>');
    var bar=document.createElement('div');bar.id='ldCurrentPageBar';bar.className='ld-current-page-bar';bar.innerHTML='<nav class="ld-current-page-inner" aria-label="פירורי לחם">'+crumbs.join('<span class="ld-current-sep">›</span>')+'</nav>';header.insertAdjacentElement('afterend',bar);
  }

  function closeMenu(){
    closeAllSubmenus(null);
    const m=document.getElementById('mainMenu'), b=document.getElementById('menuToggle');
    if(m) m.classList.remove('open');
    if(b) b.setAttribute('aria-expanded','false');
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('#mainMenu a') || !e.target.closest('#mainMenu,#menuToggle')) closeMenu();
  },true);
  document.addEventListener('focusin',e=>{if(!e.target.closest('.site-header'))closeMenu();});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    const submenu=document.querySelector('.menu-item-has-submenu.open .submenu-toggle');
    if(submenu){closeAllSubmenus(null);submenu.focus();}
    else if(document.querySelector('#mainMenu.open')){closeMenu();document.getElementById('menuToggle').focus();}
  });
  window.addEventListener('hashchange',markCurrentPage);

  function addFaviconIfMissing(){
    if(!document.querySelector('link[rel="icon"]')){var l=document.createElement('link');l.rel='icon';l.type='image/png';l.href='favicon.png';document.head.appendChild(l);}
    if(!document.querySelector('link[rel="shortcut icon"]')){var s=document.createElement('link');s.rel='shortcut icon';s.type='image/png';s.href='favicon.png';document.head.appendChild(s);}
    if(!document.querySelector('link[rel="apple-touch-icon"]')){var a=document.createElement('link');a.rel='apple-touch-icon';a.href='favicon.png';document.head.appendChild(a);}
  }

  function addSpamProtection(){
    if(window.ldSpamProtectionBound==='1')return;
    window.ldSpamProtectionBound='1';
    function prepareForms(){
      var forms=document.querySelectorAll('form[action*="formsubmit.co"]');
      for(var i=0;i<forms.length;i++){
        var form=forms[i];
        var captcha=form.querySelector('input[name="_captcha"]');
        if(captcha)captcha.value='false';else{captcha=document.createElement('input');captcha.type='hidden';captcha.name='_captcha';captcha.value='false';form.insertBefore(captcha,form.firstChild);}
        if(!form.querySelector('input[name="_honey"]')){var honey=document.createElement('input');honey.type='text';honey.name='_honey';honey.tabIndex=-1;honey.autocomplete='off';honey.setAttribute('aria-hidden','true');honey.style.display='none';form.insertBefore(honey,form.firstChild);}
        if(!form.querySelector('[name="source"]')){
          var wrap=document.createElement('div');wrap.className='ld-source-wrap';
          wrap.innerHTML='<label for="ldSource'+i+'">איך הגעת אליי?</label><select id="ldSource'+i+'" name="source"><option value="">בחירה</option><option value="Google">Google</option><option value="AI">כלי AI</option><option value="Facebook">Facebook</option><option value="Instagram">Instagram</option><option value="Recommendation">המלצה</option><option value="Other">אחר</option></select>';
          var submit=form.querySelector('button[type="submit"],input[type="submit"]');
          const actions=submit && submit.closest('[class$="contact-buttons"]');
          if(actions) actions.before(wrap);
          else if(submit) submit.before(wrap);
          else form.appendChild(wrap);
        }
      }
    }
    prepareForms();var timer=setInterval(prepareForms,500);setTimeout(function(){clearInterval(timer);prepareForms();},8000);
  }

  function addContextImages(){
    if(document.body.dataset.contextImagesAdded==='1')return;
    var page=(location.pathname.split('/').pop()||'index.html');
    var map={
      'nahala-planning-before-permit.html':{hero:'nahala-before-permit-plans-helmet.jpg',alt:'בדיקות לפני היתר בנחלה'},
      'rmi-hivun-nahala.html':{hero:'rmi-nahala-fees-calculator-plans.jpg',alt:'היוון ודמי רכישה בנחלה'},
      'plach-moshavim.html':{hero:'plach-moshav-rural-business.jpg',alt:'פלח במושבים ונחלות',gallery:[['plach-moshav-boutique-winery.jpg','יקב בוטיק'],['plach-moshav-carpentry-workshop.jpg','נגרייה וסדנת מלאכה'],['plach-moshav-equestrian-business.jpg','חווה לרכיבה טיפולית']]},
      'third-house-nahala.html':{hero:'third-house-ben-mamshich-nahala.jpg',alt:'בית שלישי ובן ממשיך בנחלה'},
      'parcelatzia-nahala.html':{hero:'parcelatzia-nahala-site-planning-clean.jpg',alt:'פרצלציה ופיצול מגרש בנחלה'},
      'nahala-betterment-tax.html':{hero:'rmi-nahala-fees-calculator-plans.jpg',alt:'היטל השבחה ומס שבח בנחלות'}
    };
    var cfg=map[page];if(!cfg)return;document.body.dataset.contextImagesAdded='1';
    var hero=document.querySelector('.hero-card');
    if(hero&&!document.querySelector('.ld-page-image')){var wrap=document.createElement('div');wrap.className='ld-page-image';wrap.innerHTML='<img src="'+cfg.hero+'" alt="'+cfg.alt+'" loading="eager">';hero.insertAdjacentElement('afterend',wrap);}
    if(cfg.gallery){var cards=document.querySelectorAll('.content-card');var target=null;for(var i=0;i<cards.length;i++){var h=cards[i].querySelector('h2');if(h&&h.textContent.indexOf('אילו שימושים')>-1){target=cards[i];break;}}if(target&&!target.querySelector('.ld-page-gallery')){var g=document.createElement('div');g.className='ld-page-gallery';var html='';for(var j=0;j<cfg.gallery.length;j++)html+='<figure><img src="'+cfg.gallery[j][0]+'" alt="'+cfg.gallery[j][1]+'" loading="lazy"><figcaption>'+cfg.gallery[j][1]+'</figcaption></figure>';g.innerHTML=html;target.appendChild(g);}}
  }

  function bindProjectImages(){
    var cards=document.querySelectorAll('.home-page .project-card');
    for(var i=0;i<cards.length;i++){
      var card=cards[i];if(card.dataset.imageClickBound==='1')continue;
      var mainLink=card.querySelector('.project-buttons a[href$=".html"],.project-buttons a[href*=".html"],a.outline-btn[href$=".html"],a.outline-btn[href*=".html"]');var img=card.querySelector('img');if(!img||!mainLink)continue;
      card.dataset.imageClickBound='1';img.setAttribute('tabindex','0');img.setAttribute('role','link');img.setAttribute('aria-label','לפרויקט: '+img.alt);
      img.addEventListener('click',function(link){return function(ev){ev.preventDefault();ev.stopPropagation();link.click();};}(mainLink));
      img.addEventListener('keydown',function(link){return function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();link.click();}};}(mainLink));
    }
  }

  function bindArtImage(){
    var art=document.querySelector('.home-page .featured-art');if(!art||art.dataset.imageClickBound==='1')return;var link=art.querySelector('a[href*="unique-art.html"]');var img=art.querySelector('img');if(!link||!img)return;art.dataset.imageClickBound='1';img.setAttribute('tabindex','0');img.setAttribute('role','link');img.setAttribute('aria-label','כניסה לעמוד אומנות ייחודית');img.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();link.click();});img.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();link.click();}});
  }

  function initTools(){bindMenus();markCurrentPage();bindProjectImages();bindArtImage();addFaviconIfMissing();addContextImages();addSpamProtection();}
  initTools();
  const host=document.getElementById('site-header');
  if(host && !host.querySelector('#mainMenu')){
    const observer=new MutationObserver(()=>{if(host.querySelector('#mainMenu')){observer.disconnect();bindMenus();markCurrentPage();}});
    observer.observe(host,{childList:true,subtree:true});
  }

  if(!document.getElementById('site-tools-floating')){
    var box=document.createElement('div');box.id='site-tools-floating';box.className='site-tools-floating';var text=encodeURIComponent('היי לינדה, ראיתי את האתר ואשמח לבדוק התאמה לפרויקט שלי');var w=document.createElement('a');w.className='site-tools-btn site-tools-btn-whatsapp';w.href='https://wa.me/972507555667?text='+text;w.target='_blank';w.rel='noopener';w.setAttribute('aria-label','שליחת הודעה בוואטסאפ');w.innerHTML='<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><path fill="none" stroke="white" stroke-width="2" d="M4 28l1.8-6A12 12 0 1 1 10 26z"/><path fill="white" d="M11 9q-4 3 1 9t10 3q2-2 0-3l-3-1-2 2q-4-2-5-5l2-2-1-3z"/></svg>' ;var a11y=document.createElement('button');a11y.id='ld-a11y-button';a11y.className='site-tools-btn site-tools-btn-accessibility';a11y.type='button';a11y.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#2d9bd3"/><circle cx="21" cy="11.5" r="3.2" fill="#fff"/><path d="M20 16.5v10.2h9.2l4.5 8" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M20.2 21.5h8" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><path d="M27.5 32.5a10.5 10.5 0 1 1-9.7-15" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><circle cx="38" cy="8" r="7" fill="#fff"/><path d="m34.7 8 2.1 2.1 4.2-4.4" fill="none" stroke="#2d9bd3" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';a11y.setAttribute('aria-label','אפשרויות נגישות');a11y.setAttribute('aria-expanded','false');a11y.setAttribute('aria-controls','ld-a11y-panel');box.appendChild(w);box.appendChild(a11y);document.body.appendChild(box);

    var panel=document.createElement('div');panel.id='ld-a11y-panel';panel.className='ld-a11y-panel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','אפשרויות נגישות');panel.innerHTML='<div class="ld-a11y-title"><span>אפשרויות נגישות</span><button class="ld-a11y-close" type="button" aria-label="סגירה">×</button></div><div class="ld-a11y-actions"><button type="button" data-a11y="large">הגדלת טקסט</button><button type="button" data-a11y="contrast">ניגודיות</button><button type="button" data-a11y="grayscale">גווני אפור</button><button type="button" data-a11y="links">הדגשת קישורים</button><button type="button" data-a11y="reset" style="grid-column:1/-1">איפוס</button></div>';document.body.appendChild(panel);

    // Put playback controls in the accessibility menu, leaving the home video unobstructed.
    const homeVideo = document.getElementById('homeHeroVideo');
    if (homeVideo && !document.querySelector('[data-background-video="homeHeroVideo"]')) {
      const motion = document.createElement('button');
      motion.type = 'button';
      motion.dataset.backgroundVideo = homeVideo.id;
      motion.style.gridColumn = '1 / -1';
      motion.hidden = true;
      panel.querySelector('.ld-a11y-actions').prepend(motion);
      panel.style.maxHeight = 'calc(100dvh - 150px)';
      panel.style.overflowY = 'auto';
    }
    var a11yMap={large:'ld-a11y-large',contrast:'ld-a11y-contrast',grayscale:'ld-a11y-grayscale',links:'ld-a11y-links'};
    function syncA11y(){Object.keys(a11yMap).forEach(function(key){var on=document.documentElement.classList.contains(a11yMap[key]);var btn=panel.querySelector('[data-a11y="'+key+'"]');if(btn)btn.setAttribute('aria-pressed',on?'true':'false');});}
    function saveA11y(){var active=[];Object.keys(a11yMap).forEach(function(key){if(document.documentElement.classList.contains(a11yMap[key]))active.push(key);});try{localStorage.setItem('ldA11y',active.join(','));}catch(err){}}
    try{var saved=(localStorage.getItem('ldA11y')||'').split(',');saved.forEach(function(key){if(a11yMap[key])document.documentElement.classList.add(a11yMap[key]);});}catch(err){}
    syncA11y();
    a11y.onclick=function(){panel.hidden=!panel.hidden;a11y.setAttribute('aria-expanded',panel.hidden?'false':'true');if(!panel.hidden){var first=panel.querySelector('button');if(first)first.focus();}};
    panel.querySelector('.ld-a11y-close').onclick=function(){panel.hidden=true;a11y.setAttribute('aria-expanded','false');a11y.focus();};
    panel.addEventListener('click',function(e){var btn=e.target.closest&&e.target.closest('[data-a11y]');if(!btn)return;var key=btn.getAttribute('data-a11y');if(key==='reset'){Object.keys(a11yMap).forEach(function(k){document.documentElement.classList.remove(a11yMap[k]);});}else if(a11yMap[key]){document.documentElement.classList.toggle(a11yMap[key]);}syncA11y();saveA11y();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden){panel.hidden=true;a11y.setAttribute('aria-expanded','false');a11y.focus();}});
  }

  if(!document.getElementById('site-back-to-top')){var up=document.createElement('button');up.id='site-back-to-top';up.className='site-back-to-top';up.type='button';up.textContent='↑';up.setAttribute('aria-label','חזרה לראש העמוד');up.onclick=function(){window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};document.body.appendChild(up);
    function showUp(){up.hidden=window.scrollY<window.innerHeight;}
    showUp();window.addEventListener('scroll',showUp,{passive:true});}
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',initializeSiteTools,{once:true});
else initializeSiteTools();

document.addEventListener('DOMContentLoaded', function () {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-background-video]').forEach(function (button) {
    const video = document.getElementById(button.dataset.backgroundVideo);
    if (!video) return;
    function updateButton() {
      button.textContent = video.paused ? 'הפעלת סרטון הרקע' : 'השהיית סרטון הרקע';
    }
    video.addEventListener('play', updateButton);
    video.addEventListener('pause', updateButton);
    button.addEventListener('click', function () {
      if (video.paused) video.play().catch(updateButton);
      else video.pause();
    });
    const onMotionChange = function (event) {
      if (event.matches) {
        video.autoplay = false;
        video.pause();
      }
    };
    if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', onMotionChange);
    else if (reducedMotion.addListener) reducedMotion.addListener(onMotionChange);
    updateButton();
    button.hidden = false;
    const connection=navigator.connection;
    const conserve=connection && (connection.saveData || /2g/.test(connection.effectiveType));
    const isHomeVideo = video.id === 'homeHeroVideo';
    if (isHomeVideo) {
      video.muted = true;
      video.playsInline = true;
      video.autoplay = !reducedMotion.matches && !conserve;
    }
    if (!reducedMotion.matches && !conserve && (isHomeVideo || !matchMedia('(max-width: 768px)').matches)) {
      video.play().catch(updateButton);
    }
  });
});
