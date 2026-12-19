
 
        // --- Mobile Menu ---
        const menuBtn = document.getElementById('menu-btn');
        const closeMenuBtn = document.getElementById('close-menu-btn');
        const mobileMenu = document.getElementById('mobile-menu');

        function toggleMenu(force) {
            const isOpen = typeof force === 'boolean' ? force : !mobileMenu.classList.contains('menu-open');
            mobileMenu.classList.toggle('menu-open',isOpen);
            menuBtn.setAttribute('aria-expanded',String(isOpen));
            menuBtn.setAttribute('aria-label',isOpen?'Cerrar menú':'Abrir menú');
            if(!isOpen && mobileMenu.contains(document.activeElement)) menuBtn.focus({preventScroll:true});
            mobileMenu.setAttribute('aria-hidden',String(!isOpen)); mobileMenu.inert=!isOpen;
            document.body.classList.toggle('hot-menu-open',isOpen);
            if(isOpen) closeMenuBtn.focus({preventScroll:true});
        }
        menuBtn.addEventListener('click',()=>toggleMenu());
        closeMenuBtn.addEventListener('click',()=>toggleMenu(false));
        mobileMenu.addEventListener('click',e=>{if(e.target===mobileMenu)toggleMenu(false);});
        document.addEventListener('keydown',e=>{if(!mobileMenu.classList.contains('menu-open'))return;if(e.key==='Escape'){e.preventDefault();toggleMenu(false);}else if(e.key==='Tab'){const items=[...mobileMenu.querySelectorAll('a[href],button')];const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
        window.matchMedia('(min-width:1024px)').addEventListener('change',e=>{if(e.matches)toggleMenu(false);});

        // --- Package Tabs & Cards ---
        function switchTab(tabName) {
          if(!['ellos','ellas','mixto'].includes(tabName)) return;
          ['ellos','ellas','mixto'].forEach(t=>{
            document.getElementById('tab-'+t).setAttribute('aria-pressed',String(t===tabName));
            document.getElementById('details-'+t).hidden=t!==tabName;
          });
          track('package_category',{category:tabName});
        }
        const posterDialog=document.getElementById('vegas-poster-dialog');
        const posterImage=document.getElementById('vegas-poster-image');
        let posterTrigger=null, posterPreviousOverflow='';
        document.querySelectorAll('[data-poster]').forEach(button=>button.addEventListener('click',()=>{
          posterTrigger=button; posterPreviousOverflow=document.body.style.overflow;
          posterImage.src=button.dataset.poster; posterImage.alt=button.dataset.posterTitle;
          document.getElementById('vegas-poster-caption').textContent=button.dataset.posterTitle;
          posterDialog.showModal(); document.body.style.overflow='hidden';
          track('package_poster_open',{package_name:button.dataset.posterTitle});
        }));
        document.getElementById('vegas-poster-close').addEventListener('click',()=>posterDialog.close());
        posterDialog.addEventListener('click',e=>{if(e.target===posterDialog)posterDialog.close();});
        posterDialog.addEventListener('close',()=>{document.body.style.overflow=posterPreviousOverflow;posterTrigger?.focus({preventScroll:true});});

        // --- Gallery & Lightbox Logic (AJUSTE 2) ---
        const galleryEllos = document.getElementById('accordion-ellos');
        const galleryEllas = document.getElementById('accordion-ellas');
        const lightbox = document.getElementById('lightbox');
        const lightboxImg = document.getElementById('lightbox-img');
        const lightboxCaption = document.getElementById('lightbox-caption');
        
    
		//let currentLightboxIndex = 0;
        //let currentLightboxCategory = 'ellos'; // 'ellos' or 'ellas'
        //const totalImages = { ellos: 23, ellas: 29 };
		
		let currentLightboxPos = 0;          // posición dentro del array
        let currentLightboxCategory = "ellos"; // 'ellos' o 'ellas'	

        const selectedTalent = new Set();
        const viewerLike = document.getElementById('viewer-like');
        const viewerCount = document.getElementById('viewer-count');
        const viewerSend = document.getElementById('viewer-send');
        const viewerFlash = document.getElementById('viewer-flash');
        const viewerStage = document.getElementById('viewer-stage');
        const viewerCountMain = document.querySelector('#viewer-count .count-main');
        const viewerCountSub = document.querySelector('#viewer-count .count-sub');
        let viewerCloseTimer, viewerOpenTimer, viewerTrigger;
        function currentTalentKey() { return `${currentLightboxCategory}:${galleryData[currentLightboxCategory][currentLightboxPos]}`; }
        function syncFavorites() {
          document.querySelectorAll('.casting-fav').forEach(b=>{
            const on=selectedTalent.has(b.dataset.talentKey);
            b.setAttribute('aria-pressed',String(on));
            b.setAttribute('aria-label',`${on?'Quitar':'Seleccionar'} ${b.dataset.talentLabel}`);
          });
          const on=selectedTalent.has(currentTalentKey());
          viewerLike.setAttribute('aria-pressed',String(on));
          viewerLike.setAttribute('aria-label',on?'Quitar de favoritos':'Añadir a favoritos');
          // El mismo SVG de la galería conserva su geometría en ambos estados.
          document.getElementById('viewer-like-label').textContent=on?'SELECCIONADO':'ME GUSTA';
        }
        // Respuesta háptica opcional: no afecta la selección si el dispositivo no vibra.
        function castingHaptic(pattern) {
          try {
            if (typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
          } catch (_) { /* El navegador puede bloquear la vibración. */ }
        }
        function toggleFavorite(key, fromViewer=false) {
          if(selectedTalent.has(key)) {
            selectedTalent.delete(key);
            castingHaptic(20);
          }
          else if(selectedTalent.size<5) {
            selectedTalent.add(key);
            castingHaptic(selectedTalent.size===5 ? [40, 65, 40] : 40);
            if(fromViewer) {viewerFlash.classList.remove('is-popping');void viewerFlash.offsetWidth;viewerFlash.classList.add('is-popping');}
          } else {
            document.getElementById('casting-count').textContent='5 / 5 · Quita un favorito para elegir otro';
            if(viewerCountMain) viewerCountMain.textContent='5 / 5';
            if(viewerCountSub) viewerCountSub.textContent='quita un favorito';
            viewerCount.classList.remove('count-alert'); void viewerCount.offsetWidth; viewerCount.classList.add('count-alert');
            castingHaptic([25, 45, 25]);
            return;
          }
          updateCasting();
        }
        viewerLike.addEventListener('click',()=>toggleFavorite(currentTalentKey(),true));
        viewerFlash.addEventListener('animationend',()=>viewerFlash.classList.remove('is-popping'));
        viewerFlash.addEventListener('animationstart',()=>{viewerStage.classList.remove('like-glow'); void viewerStage.offsetWidth; viewerStage.classList.add('like-glow');});
        viewerStage.addEventListener('animationend',e=>{ if(e.animationName==='viewer-like-glow'){ viewerStage.classList.remove('like-glow'); }});

        // Fetch gallery thumbnails only when a card approaches the viewport.
        const castingPhotoObserver = 'IntersectionObserver' in window
          ? new IntersectionObserver(entries => {
              entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                castingPhotoObserver.unobserve(entry.target);
                loadCastingPhoto(entry.target.querySelector('img'));
              });
            }, { rootMargin: '360px 0px', threshold: 0 })
          : null;
        function loadCastingPhoto(img) {
          if (!img || !img.dataset.src) return;
          const src = img.dataset.src;
          delete img.dataset.src;
          if (castingPhotoObserver) img.loading = 'eager';
          img.src = src;
        }

        function createAccordionItem(index, type) {
          const folder = type === 'ellos' ? 'h' : 'm';
          const name = type === 'ellos' ? 'Elite' : 'Diosas';
          const label = `${name} ${String(index).padStart(2,'0')}`;
          const key = `${type}:${index}`;
          const div = document.createElement('article');
          div.className = 'casting-card';
          div.innerHTML = `<button type="button" class="casting-photo" aria-label="Ampliar ${label}"><img data-src="img/thumbs/${type}/${folder}${index}.webp" alt="${label}" loading="lazy" decoding="async"><span class="casting-name">${label}<small>VER PERFIL ↗</small></span></button><button type="button" class="casting-fav" aria-pressed="false" aria-label="Seleccionar ${label}"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28C12 25 2.5 18 2.5 10.8 2.5 3.8 11 2.1 16 8.1 21 2.1 29.5 3.8 29.5 10.8 29.5 18 20 25 16 28Z"/><path class="heart-shine" d="M7 11c0-2.1 1.5-3.5 3.3-3.7"/></svg></button>`;
          const img=div.querySelector('img');
          img.onerror=()=>{
            img.onerror=()=>{
              img.onerror=()=>{img.onerror=null;div.hidden=true;};
              img.src=`img/${type}/${folder}${index}.png`;
            };
            img.src=`img/${type}/${folder}${index}.webp`;
          };
          if (castingPhotoObserver) castingPhotoObserver.observe(div);
          else loadCastingPhoto(img);
          div.querySelector('.casting-photo').onclick=()=>openLightbox(index,type);
          const fav=div.querySelector('.casting-fav');
          fav.dataset.talentKey=key; fav.dataset.talentLabel=label;
          fav.onclick=()=>toggleFavorite(key);
          return div;
        }
        function updateCasting(){
          const n=selectedTalent.size;
          document.getElementById('casting-count').textContent=`${n}/5 favoritos`;
          if(viewerCountMain) viewerCountMain.textContent=`${n}/5`;
          if(viewerCountSub) viewerCountSub.textContent='';
          viewerCount.classList.remove('count-alert');
          const labels=[...selectedTalent].map(k=>{const [type,id]=k.split(':');return `${type==='ellos'?'Elite':'Diosas'} ${String(id).padStart(2,'0')}`;});
          const href=n===5?`https://wa.me/525520737605?text=${encodeURIComponent('Hola, quiero consultar disponibilidad para mi evento. Mis cinco opciones son: '+labels.join(', '))}`:'#contact';
          [document.getElementById('casting-send'),viewerSend].forEach(link=>{
            link.setAttribute('aria-disabled',String(n!==5));link.href=href;
          });
          syncFavorites();
        }
        const galleryData = {
		  ellos: [1,2,3,4,5,6,7,9,10,12,14,15,21,22,23,25,26,27,28,29],
		  ellas: [1,2,3,4,5,6,7,9,10,13,14,16,21,25,27,28,29,31,32,33,34,35,36,37]
		};
		
		
		
		galleryEllos.innerHTML = "";
		galleryEllas.innerHTML = "";


        // Populate Galleries
       // for(let i=1; i<=23; i++) galleryEllos.appendChild(createAccordionItem(i, 'ellos'));
       // for(let i=1; i<=29; i++) galleryEllas.appendChild(createAccordionItem(i, 'ellas'));

		galleryData.ellos.forEach(id => galleryEllos.appendChild(createAccordionItem(id, "ellos")));
		galleryData.ellas.forEach(id => galleryEllas.appendChild(createAccordionItem(id, "ellas")));
        // Selecciones visuales independientes; no alteran favoritos ni orden del catálogo.
        (() => {
          const picks={};
          for(const cat of ['ellos','ellas']){
            const all=galleryData[cat], key='shym-cta-last-'+cat;
            let last=null;
            try{last=Number(sessionStorage.getItem(key));}catch(_){}
            const pool=all.filter(id=>id!==last);
            const id=pool[Math.floor(Math.random()*pool.length)];
            picks[cat]=id;
            try{sessionStorage.setItem(key,String(id));}catch(_){}
          }
          function assign(img,cat,id){
            if(!img)return;
            const src='img/'+cat+'/'+(cat==='ellos'?'h':'m')+id;
            img.onerror=()=>{img.onerror=null;img.src=src+'.png';};
            img.src=src+'.webp';
          }
          document.querySelectorAll('.hot-final-portraits img').forEach((img,i)=>{const cat=i===0?'ellos':'ellas';assign(img,cat,picks[cat]);});
          const used={ellos:new Set([picks.ellos]),ellas:new Set([picks.ellas])};
          document.querySelectorAll('.trust-talent-photos img').forEach((img,i)=>{
            const cat=i%2===0?'ellos':'ellas', pool=galleryData[cat].filter(id=>!used[cat].has(id));
            const id=pool[Math.floor(Math.random()*pool.length)];used[cat].add(id);assign(img,cat,id);
          });
        })();
		
				document.querySelectorAll('[data-casting]').forEach(btn=>btn.addEventListener('click',()=>{
          document.querySelectorAll('[data-casting]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
          galleryEllos.hidden=btn.dataset.casting!=='ellos';galleryEllas.hidden=btn.dataset.casting!=='ellas';
        }));
        document.getElementById('casting-clear').onclick=()=>{selectedTalent.clear();updateCasting();};
        [document.getElementById('casting-send'),viewerSend].forEach(link=>link.addEventListener('click',e=>{
          if(selectedTalent.size!==5){e.preventDefault();return;}
          track('whatsapp_click',{link_text:'casting_selection'});trackAdsConversion();
        }));
        updateCasting();
        // Lightbox Functions
        function openLightbox(imageId, category) {
          clearTimeout(viewerCloseTimer);clearTimeout(viewerOpenTimer);
          viewerTrigger=document.activeElement;
          currentLightboxCategory=category;
          currentLightboxPos=Math.max(0,galleryData[category].indexOf(imageId));
          updateLightbox();
          lightbox.classList.remove('hidden'); lightbox.setAttribute('aria-hidden','false');
          document.body.style.overflow='hidden';document.body.classList.add('casting-open');
          document.getElementById('viewer-close').focus({preventScroll:true});
          viewerOpenTimer=setTimeout(()=>lightbox.classList.remove('opacity-0'),10);
        }
        function closeLightbox() {
          viewerLastTap=null;viewerTouch=null;
          clearTimeout(viewerOpenTimer);clearTimeout(viewerCloseTimer);
          lightbox.classList.add('opacity-0');
          if(viewerTrigger && viewerTrigger.isConnected) viewerTrigger.focus({preventScroll:true});
          lightbox.setAttribute('aria-hidden','true');document.body.classList.remove('casting-open');resetViewerDrag();
          viewerCloseTimer=setTimeout(()=>{lightbox.classList.add('hidden');document.body.style.overflow='';},180);
        }
        document.addEventListener('keydown',e=>{
          if(lightbox.getAttribute('aria-hidden')==='true') return;
          if(e.key==='Escape'){e.preventDefault();closeLightbox();}
          if(e.key==='ArrowRight'){e.preventDefault();nextImage();}
          if(e.key==='ArrowLeft'){e.preventDefault();prevImage();}
          if(e.key==='Tab') {
            const focusable=[...lightbox.querySelectorAll('button,a[href]')];
            const first=focusable[0],last=focusable[focusable.length-1];
            if(e.shiftKey && document.activeElement===first){e.preventDefault();last.focus();}
            else if(!e.shiftKey && document.activeElement===last){e.preventDefault();first.focus();}
          }
        });
        function updateLightbox() {
          viewerLastTap=null;viewerTouch=null;
          resetViewerDrag();
          const imageId=galleryData[currentLightboxCategory][currentLightboxPos];
          const folder=currentLightboxCategory==='ellos'?'h':'m';
          const name=currentLightboxCategory==='ellos'?'Elite':'Diosas';
          const label=`${name} ${String(imageId).padStart(2,'0')}`;
          lightboxImg.onerror=()=>{lightboxImg.onerror=null;lightboxImg.src=`img/${currentLightboxCategory}/${folder}${imageId}.png`;};
          lightboxImg.src=`img/${currentLightboxCategory}/${folder}${imageId}.webp`;
          lightboxImg.alt=label; lightboxCaption.textContent=label;
          prepareViewerNeighbors();viewerFlash.classList.remove('is-popping');updateCasting();
        }
        function nextImage(){slideViewer(1);}
        function prevImage(){slideViewer(-1);}
        // HOT CASTING 2.1 — un solo reconocimiento por gesto.
        let viewerTouch=null;
        let viewerLastTap=null;
        let viewerLastTouchEnd=-Infinity;
        const TAP_INTERVAL=650, TAP_MOVE=30, TAP_DISTANCE=75;

        let viewerSliding=false, viewerSlideTimer=null;
        const viewerPrevious=document.getElementById('viewer-previous');
        const viewerNext=document.getElementById('viewer-neighbor');
        const viewerZoom=document.getElementById('viewer-zoom');
        const desktopZoom=matchMedia('(min-width:960px) and (hover:hover) and (pointer:fine)');
        function setViewerZoom(on){
          on=Boolean(on&&desktopZoom.matches);
          viewerStage.classList.toggle('is-zoomed',on);
          viewerZoom.setAttribute('aria-pressed',String(on));
          const label=on?'Restaurar tamaño de fotografía':'Acercar fotografía';
          viewerZoom.setAttribute('aria-label',label);viewerZoom.title=label;
          viewerStage.style.removeProperty('--zoom-x');viewerStage.style.removeProperty('--zoom-y');
        }
        viewerZoom.addEventListener('click',e=>{e.stopPropagation();if(!viewerSliding)setViewerZoom(!viewerStage.classList.contains('is-zoomed'));});
        desktopZoom.addEventListener('change',()=>setViewerZoom(false));
        viewerStage.addEventListener('pointermove',e=>{
          if(!viewerStage.classList.contains('is-zoomed')||e.pointerType!=='mouse')return;
          const rect=viewerStage.getBoundingClientRect();
          const x=Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width));
          const y=Math.max(0,Math.min(1,(e.clientY-rect.top)/rect.height));
          const ratio=lightboxImg.naturalWidth/Math.max(1,lightboxImg.naturalHeight)||1;
          const fitW=Math.min(rect.width,rect.height*ratio),fitH=Math.min(rect.height,rect.width/ratio);
          viewerStage.style.setProperty('--zoom-x',((.5-x)*Math.max(0,fitW*1.65-rect.width))+'px');
          viewerStage.style.setProperty('--zoom-y',((.5-y)*Math.max(0,fitH*1.65-rect.height))+'px');
        });
        function prepareViewerNeighbors(){
          const list=galleryData[currentLightboxCategory],folder=currentLightboxCategory==='ellos'?'h':'m';
          for(const [node,dir] of [[viewerPrevious,-1],[viewerNext,1]]){
            if(!node)continue;
            const idx=list[(currentLightboxPos+dir+list.length)%list.length];
            const src='img/'+currentLightboxCategory+'/'+folder+idx+'.webp';
            node.onerror=()=>{node.onerror=null;node.src=src.replace('.webp','.png');};
            node.src=src;
          }
        }
        function resetViewerDrag(){
          setViewerZoom(false);
          clearTimeout(viewerSlideTimer);viewerSliding=false;
          viewerStage.classList.remove('is-dragging','is-sliding');
          viewerStage.style.removeProperty('--viewer-x');
          lightboxImg.style.removeProperty('transform');
        }
        function slideViewer(dir){
          if(viewerSliding)return;
          setViewerZoom(false);
          viewerSliding=true;viewerLastTap=null;
          const list=galleryData[currentLightboxCategory];
          const finish=()=>{
            currentLightboxPos=(currentLightboxPos+dir+list.length)%list.length;
            updateLightbox();
          };
          if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
          viewerStage.classList.remove('is-dragging');
          viewerStage.classList.add('is-sliding');
          requestAnimationFrame(()=>{if(viewerSliding)viewerStage.style.setProperty('--viewer-x',(-dir*viewerStage.clientWidth)+'px');});
          viewerSlideTimer=setTimeout(finish,desktopZoom.matches?1240:280);
        }
        function clearViewerGesture(){viewerTouch=null;viewerLastTap=null;if(!viewerSliding)resetViewerDrag();}
        function beginViewerTouch(id,x,y){
          if(viewerSliding||viewerStage.classList.contains('is-zoomed'))return;
          if(viewerTouch){clearViewerGesture();return;}
          viewerTouch={id,x,y,t:performance.now(),key:currentTalentKey(),moved:false};
        }
        function moveViewerTouch(id,x,y){
          if(viewerTouch?.id!==id||viewerSliding)return;
          const dx=x-viewerTouch.x,dy=y-viewerTouch.y;
          if(Math.hypot(dx,dy)>TAP_MOVE)viewerTouch.moved=true;
          if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy))return;
          viewerStage.classList.add('is-dragging');
          const w=viewerStage.clientWidth;
          viewerStage.style.setProperty('--viewer-x',Math.max(-w,Math.min(w,dx))+'px');
        }
        function likeCurrentPhoto(){
          const key=currentTalentKey();
          // Doble toque alterna el favorito.
          toggleFavorite(key,true);
        }
        function finishViewerTouch(id,x,y){
          const now=performance.now();viewerLastTouchEnd=now;
          if(!viewerTouch || viewerTouch.id!==id)return;
          const start=viewerTouch;viewerTouch=null;
          const dx=x-start.x,dy=y-start.y;
          if(start.key!==currentTalentKey()){viewerLastTap=null;resetViewerDrag();return;}
          if(Math.abs(dx)>Math.max(45,viewerStage.clientWidth*.13) && Math.abs(dx)>Math.abs(dy)*1.3){
            viewerLastTap=null;
            if(dx<0)nextImage();else prevImage();
            return;
          }
          resetViewerDrag();
          if(!start.moved && Math.hypot(dx,dy)<=TAP_MOVE && now-start.t<=500){
            if(viewerLastTap && now-viewerLastTap.t<=TAP_INTERVAL && viewerLastTap.key===start.key && Math.hypot(x-viewerLastTap.x,y-viewerLastTap.y)<=TAP_DISTANCE){
              viewerLastTap=null;likeCurrentPhoto();
            }else viewerLastTap={t:now,x,y,key:start.key};
          }else viewerLastTap=null;
        }
        if(window.PointerEvent){
          viewerStage.addEventListener('pointerdown',e=>{
            if(e.button!==0||e.target.closest('#viewer-zoom')||viewerStage.classList.contains('is-zoomed'))return;
            if(!e.isPrimary){clearViewerGesture();return;}
            beginViewerTouch(e.pointerId,e.clientX,e.clientY);
            try{viewerStage.setPointerCapture(e.pointerId);}catch(_){}
          });
          viewerStage.addEventListener('pointermove',e=>moveViewerTouch(e.pointerId,e.clientX,e.clientY));
          viewerStage.addEventListener('pointerup',e=>{
            if(e.pointerType!=='mouse'){finishViewerTouch(e.pointerId,e.clientX,e.clientY);return;}
            if(!viewerTouch||viewerSliding)return;
            if(viewerTouch.moved){finishViewerTouch(e.pointerId,e.clientX,e.clientY);viewerLastTouchEnd=-Infinity;}else{viewerTouch=null;resetViewerDrag();}
          });
          viewerStage.addEventListener('pointercancel',clearViewerGesture);
        }else{
          viewerStage.addEventListener('touchstart',e=>{
            if(e.touches.length!==1){clearViewerGesture();return;}
            const t=e.changedTouches[0];beginViewerTouch(t.identifier,t.clientX,t.clientY);
          },{passive:true});
          viewerStage.addEventListener('touchmove',e=>{
            const t=e.changedTouches[0];moveViewerTouch(t.identifier,t.clientX,t.clientY);
          },{passive:true});
          viewerStage.addEventListener('touchend',e=>{
            const t=e.changedTouches[0];finishViewerTouch(t.identifier,t.clientX,t.clientY);
          },{passive:true});
          viewerStage.addEventListener('touchcancel',clearViewerGesture,{passive:true});
        }
        viewerStage.addEventListener('dblclick',e=>{
          // Ignora el doble clic sintético posterior al gesto táctil.
          e.preventDefault();
          if(e.target.closest('#viewer-zoom')||viewerSliding||performance.now()-viewerLastTouchEnd<800 || e.sourceCapabilities?.firesTouchEvents)return;
          likeCurrentPhoto();
        });
        viewerLike.addEventListener('click',clearViewerGesture);

        // --- Video Switcher ---
        // --- Video Playlist (32) ---
		const ASSET_VERSION = "20260530-02"; // cámbialo cada vez que subas/renombres videos o posters

		const v = (url) => `${url}?v=${ASSET_VERSION}`;
		
		
		
		const videoPlaylist = [
		  { title: "Show 1",  cat:"VIP",    src: v("video/video1.mp4"),   poster: v("video/frame-v1.webp")  },
		  { title: "Show 2",  cat:"VIP",    src: v("video/video2.mp4"),   poster: v("video/frame-v2.webp")  },
		  { title: "Show 3",  cat:"VIP",    src: v("video/video3.mp4"),   poster: v("video/frame-v3.webp")  },
		  { title: "Show 4",  cat:"VIP",    src: v("video/video4.mp4"),   poster: v("video/frame-v4.webp")  },
		  { title: "Show 5",  cat:"VIP",    src: v("video/video5.mp4"),   poster: v("video/frame-v5.webp")  },
		  { title: "Show 6",  cat:"VIP",    src: v("video/video6.mp4"),   poster: v("video/frame-v6.webp")  },
		  { title: "Show 7",  cat:"VIP",    src: v("video/video7.mp4"),   poster: v("video/frame-v7.webp")  },
		  { title: "Show 8",  cat:"VIP",    src: v("video/video8.mp4"),   poster: v("video/frame-v8.webp")  },
		  { title: "Show 9",  cat:"VIP",    src: v("video/video9.mp4"),   poster: v("video/frame-v9.webp")  },
		  { title: "Show 10", cat:"VIP",    src: v("video/video10.mp4"),  poster: v("video/frame-v10.webp") },
		  { title: "Show 11", cat:"VIP",    src: v("video/video21.mp4"),  poster: v("video/frame-v21.webp") },
		  { title: "Show 12", cat:"VIP", src: v("video/video27.mp4"), poster: v("video/v27.webp") },
		  { title: "Show 13", cat:"VIP", src: v("video/video29.mp4"), poster: v("video/v29.webp") },
		  { title: "Show 14", cat:"VIP", src: v("video/video34.mp4"), poster: v("video/v34.webp") },
		  { title: "Show 15", cat:"VIP", src: v("video/video36.mp4"), poster: v("video/v36.webp") },
		  { title: "Show 16", cat:"VIP", src: v("video/video37.mp4"), poster: v("video/v37.webp") },

		  { title: "Fiesta 1",  cat:"FIESTA", src: v("video/video11.mp4"), poster: v("video/frame-v11.webp") },
		  { title: "Fiesta 2",  cat:"FIESTA", src: v("video/video12.mp4"), poster: v("video/frame-v12.webp") },
		  { title: "Fiesta 3",  cat:"FIESTA", src: v("video/video13.mp4"), poster: v("video/frame-v13.webp") },
		  { title: "Fiesta 4",  cat:"FIESTA", src: v("video/video14.mp4"), poster: v("video/frame-v14.webp") },
		  { title: "Fiesta 5",  cat:"FIESTA", src: v("video/video15.mp4"), poster: v("video/frame-v15.webp") },
		  { title: "Fiesta 6",  cat:"FIESTA", src: v("video/video26.mp4"), poster: v("video/frame-v26.webp") },
		  { title: "Fiesta 7",  cat:"FIESTA", src: v("video/video17.mp4"), poster: v("video/frame-v17.webp") },
		  { title: "Fiesta 8",  cat:"FIESTA", src: v("video/video18.mp4"), poster: v("video/frame-v18.webp") },
		  { title: "Fiesta 9",  cat:"FIESTA", src: v("video/video19.mp4"), poster: v("video/frame-v19.webp") },
		  { title: "Fiesta 10", cat:"FIESTA", src: v("video/video20.mp4"), poster: v("video/frame-v20.webp") },
		  { title: "Fiesta 11", cat:"FIESTA", src: v("video/video28.mp4"), poster: v("video/v28.webp") },
		  { title: "Fiesta 12", cat:"FIESTA", src: v("video/video30.mp4"), poster: v("video/v30.webp") },
		  { title: "Fiesta 13", cat:"FIESTA", src: v("video/video31.mp4"), poster: v("video/v31.webp") },
		  { title: "Fiesta 14", cat:"FIESTA", src: v("video/video32.mp4"), poster: v("video/v32.webp") },
		  { title: "Fiesta 15", cat:"FIESTA", src: v("video/video33.mp4"), poster: v("video/v33.webp") },
		  { title: "Fiesta 16", cat:"FIESTA", src: v("video/video35.mp4"), poster: v("video/v35.webp") }
		];


		
        const videoEl = document.getElementById('cinema-video');
        const sourceEl = document.getElementById('video-source');
        const titleEl = document.getElementById('video-title');
        const playBtn = document.getElementById('cinema-play-btn');
        const cinemaStage = document.getElementById('cinema-stage');
        const cinemaStatus = document.getElementById('cinema-status');
        let activeIndex = 0, loadedIndex = -1, cinemaGeneration = 0;
        function cardTemplate(clip, i) {
          return `<button type="button" class="vid-item cinema-card" data-index="${i}" aria-label="Reproducir ${clip.title}" aria-pressed="false"><span class="cinema-thumb"><img src="${clip.poster}" alt="" loading="lazy" decoding="async"><span class="cinema-thumb-play" aria-hidden="true">▶</span></span><span class="cinema-card-info"><strong>${clip.title}</strong><small>${clip.cat}</small></span></button>`;
        }
        function renderAllPlaylists(){
          for(const [cat,id] of [['VIP','playlist-vip'],['FIESTA','playlist-fiesta']]){
            document.getElementById(id).innerHTML=videoPlaylist.map((clip,i)=>clip.cat===cat?cardTemplate(clip,i):'').join('');
          }
          document.querySelectorAll('.cinema-thumb img').forEach(img=>img.addEventListener('error',()=>{img.hidden=true;},{once:true}));
        }
        function setActiveUI(i){
          activeIndex=i;
          document.querySelectorAll('.vid-item').forEach(btn=>btn.setAttribute('aria-pressed',String(Number(btn.dataset.index)===i)));
          const clip=videoPlaylist[i]; titleEl.textContent=clip.title;
          document.getElementById('cinema-category').textContent=`${clip.cat} · ${String(i+1).padStart(2,'0')} / ${videoPlaylist.length}`;
        }
        function setCinemaStatus(text=''){cinemaStatus.textContent=text;cinemaStatus.hidden=!text;}
        function loadVideo(i,autoplay=false){
          if(!videoPlaylist[i])return;
          cinemaGeneration++;videoEl.pause();loadedIndex=-1;videoEl.removeAttribute('controls');
          sourceEl.removeAttribute('src');videoEl.removeAttribute('src');videoEl.load();
          setActiveUI(i);setCinemaStatus();cinemaStage.classList.remove('is-playing','is-portrait');cinemaStage.style.removeProperty('--clip-ratio');cinemaStage.style.removeProperty('--clip-ar');
          videoEl.poster=videoPlaylist[i].poster;playBtn.hidden=false;
          if(autoplay){playCinema();track('video_select',{index:i,title:videoPlaylist[i].title,category:videoPlaylist[i].cat});}
        }
        async function playCinema(){
          const generation=++cinemaGeneration;
          if(loadedIndex!==activeIndex){sourceEl.src=videoPlaylist[activeIndex].src;loadedIndex=activeIndex;videoEl.load();}
          videoEl.controls=true;setCinemaStatus();
          try{await videoEl.play();if(generation!==cinemaGeneration)return;track('video_play',{title:videoPlaylist[activeIndex].title});}
          catch(error){if(generation!==cinemaGeneration)return;playBtn.hidden=false;cinemaStage.classList.remove('is-playing');setCinemaStatus('No se pudo reproducir el video. Toca reproducir para intentar nuevamente.');}
        }
        videoEl.addEventListener('loadedmetadata',()=>{cinemaStage.classList.toggle('is-portrait',videoEl.videoHeight>videoEl.videoWidth);cinemaStage.style.setProperty('--clip-ratio',`${videoEl.videoWidth} / ${videoEl.videoHeight}`);if(videoEl.videoHeight>0)cinemaStage.style.setProperty('--clip-ar',String(videoEl.videoWidth/videoEl.videoHeight));});
        for(const event of ['playing','pause','ended','error','emptied'])videoEl.addEventListener(event,()=>document.body.classList.toggle('cinema-active',!videoEl.paused&&!videoEl.ended));
        videoEl.addEventListener('playing',()=>{playBtn.hidden=true;cinemaStage.classList.add('is-playing');setCinemaStatus();});
        videoEl.addEventListener('ended',()=>{playBtn.hidden=false;cinemaStage.classList.remove('is-playing');});
        videoEl.addEventListener('error',()=>{if(loadedIndex===activeIndex){playBtn.hidden=false;setCinemaStatus('Video no disponible. Puedes intentar otro clip.');}});
        sourceEl.addEventListener('error',()=>{if(loadedIndex===activeIndex){playBtn.hidden=false;setCinemaStatus('Video no disponible. Puedes intentar otro clip.');}});
        playBtn.addEventListener('click',playCinema);
        document.getElementById('videos').addEventListener('click',e=>{
          const btn=e.target.closest('.vid-item[data-index]');if(!btn)return;
          loadVideo(Number(btn.dataset.index),true);
          document.getElementById('cinema-frame').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
        });
        document.querySelectorAll('#videos button[data-scroll]').forEach(btn=>btn.addEventListener('click',()=>{
          const el=document.getElementById(btn.dataset.scroll);el.scrollBy({left:Number(btn.dataset.dir)*el.clientWidth*.85,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
        }));
        function stepCinema(dir){loadVideo((activeIndex+dir+videoPlaylist.length)%videoPlaylist.length,true);}
        document.getElementById('cinema-prev').addEventListener('click',()=>stepCinema(-1));
        document.getElementById('cinema-next').addEventListener('click',()=>stepCinema(1));
        const fullscreenBtn=document.getElementById('cinema-fullscreen');
        if(!videoEl.requestFullscreen&&!videoEl.webkitEnterFullscreen)fullscreenBtn.hidden=true;
        fullscreenBtn.addEventListener('click',async()=>{
          try{if(loadedIndex!==activeIndex){await playCinema();}if(videoEl.requestFullscreen){await videoEl.requestFullscreen();}else if(videoEl.webkitEnterFullscreen){videoEl.webkitEnterFullscreen();}}
          catch(e){setCinemaStatus('Usa el control de pantalla completa del reproductor cuando esté disponible.');}
        });
        document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!videoEl.paused)videoEl.pause();});
        renderAllPlaylists();loadVideo(0,false);

        // --- Scroll Up & Bubble ---
        
		const scrollUpBtn = document.getElementById('scroll-up');
		const floatingDock = document.querySelector('.floating-dock');

		function updateScrollUpState() {
			if (window.scrollY > 500) {
				scrollUpBtn.classList.remove('is-idle');
			} else {
				scrollUpBtn.classList.add('is-idle');
			}
		}

		function updateFloatingDockVisibility() {
			if (window.scrollY > 10) {
				floatingDock.classList.add('is-visible');
			} else {
				floatingDock.classList.remove('is-visible');
			}
		}

		function updateFloatingUI() {
			updateScrollUpState();
			updateFloatingDockVisibility();
		}

		window.addEventListener('scroll', updateFloatingUI, { passive: true });
		updateFloatingUI();

		scrollUpBtn.addEventListener('click', () => {
			if (scrollUpBtn.classList.contains('is-idle')) return;
			window.scrollTo({ top: 0, behavior: 'smooth' });
		});
        const bubble = document.getElementById('wa-bubble');
        setInterval(() => {
            bubble.classList.remove('opacity-0');
            setTimeout(() => bubble.classList.add('opacity-0'), 4000);
        }, 10000);
        setTimeout(() => bubble.classList.remove('opacity-0'), 2000);
        setTimeout(() => bubble.classList.add('opacity-0'), 6000);
		
		
		function track(name, params = {}) {
			  if (typeof gtag === "function") gtag("event", name, params);
			}

		function trackAdsConversion() {
		  if (typeof gtag !== "function") return;
		  gtag("event", "conversion", {
			send_to: "AW-974301995/jrZqCKzJhesCEKvWytAD"
		  });
		}

			// WhatsApp clicks
			document.querySelectorAll('a.whatsapp-link, a[href^="https://wa.me/"]').forEach(a => {
			  a.addEventListener("click", () => {
				track("whatsapp_click", {
				  link_text: (a.textContent || "").trim().slice(0, 40),
				  href: a.getAttribute("href")
				});
				  trackAdsConversion();
			  });
			});

			// Tel clicks
			document.querySelectorAll('a[href^="tel:"]').forEach(a => {
			  a.addEventListener("click", () => {
				track("call_click", { href: a.getAttribute("href") });
				trackAdsConversion();
			  });
			});

			// Reservar (botones/links con texto “Reservar” o “Contactar Ahora”)
			document.querySelectorAll("a,button").forEach(el => {
			  const t = (el.textContent || "").toLowerCase();
			  if (t.includes("reservar") || t.includes("contactar ahora")) {
				el.addEventListener("click", () => track("cta_click", { label: t.slice(0, 40) }));
			  }
			});

			
			function getGreetingByHour(date = new Date()) {
  const h = date.getHours();
  if (h >= 5 && h < 12) return "Buenos días";
  if (h >= 12 && h < 19) return "Buenas tardes";
  return "Buenas noches";
}

function buildWhatsAppMessage() {
  const saludo = getGreetingByHour();
  return `${saludo}, quiero solicitar informes acerca de los paquetes.`;
}

function getWhatsAppUrl(phone, customMessage) {
  const msg = customMessage ? `${getGreetingByHour()}, ${customMessage}` : buildWhatsAppMessage();
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

document.querySelectorAll(".whatsapp-link").forEach(link => {
  const phone = link.dataset.phone;
  link.href = getWhatsAppUrl(phone, link.dataset.message);
  link.setAttribute("target", "_blank");
  link.setAttribute("rel", "noopener");
});
// SHyM 3.0 — copia del dato bancario existente, con alternativa manual.
const bookingCopy = document.getElementById('booking-copy');
if (bookingCopy) {
  bookingCopy.addEventListener('click', async () => {
    const numberEl = document.getElementById('booking-bank-number');
    const statusEl = document.getElementById('booking-copy-status');
    const number = numberEl.textContent.replace(/\D/g, '');
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(number);
      statusEl.textContent = 'Número copiado. Verifica los datos con la agencia.';
    } catch (err) {
      const range = document.createRange();
      range.selectNodeContents(numberEl);
      const selection = window.getSelection();
      if (selection) { selection.removeAllRanges(); selection.addRange(range); }
      statusEl.textContent = 'Copia manualmente el número mostrado.';
    }
  });
}

// SHyM 5.2 — baraja giratoria de testimonios y visor independiente.
(() => {
  const trackEl = document.getElementById('social-track');
  if (!trackEl) return;
  const cards = [...trackEl.querySelectorAll('[data-review]')];
  if (!cards.length) return;
  const previous = document.getElementById('social-prev'), next = document.getElementById('social-next');
  const auto = document.getElementById('social-auto');
  const position = document.getElementById('social-position'), progress = document.getElementById('social-progress-bar');
  const dialog = document.getElementById('social-dialog'), image = document.getElementById('social-dialog-img'), stage = document.getElementById('social-dialog-stage');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const format = n => String(n).padStart(2,'0');
  const wrap = n => (n % cards.length + cards.length) % cards.length;
  let active = 0, index = 0, trigger = null, oldOverflow = '', swipeStart = null, deckStart = null, ignoreClickUntil = 0;
  let playing = false, visible = false, hovered = false, timer = null, resumeAfter = 0;
  trackEl.classList.add('social-deck');
  function updateAuto() {
    if (!auto) { position.setAttribute('aria-live','polite'); return; }
     auto.setAttribute('aria-pressed', String(playing));
    auto.setAttribute('aria-label', playing?'Pausar giro automático':'Iniciar giro automático');
    auto.title = auto.getAttribute('aria-label');
    auto.querySelector('span').textContent = playing?'Ⅱ':'▶';
    position.setAttribute('aria-live', playing?'off':'polite');
  }
  function stopAuto() {playing = false; updateAuto();}
  function render() {
    const w = trackEl.clientWidth;
    const narrow = w < 700;
    const step = w * (narrow ? .33 : .21);
    const limit = narrow ? 1 : 2;
    cards.forEach((card,i)=>{
      let d = wrap(i-active); if(d>cards.length/2) d-=cards.length;
      const a = Math.abs(d), shown = a<=limit, center = a===0;
      const side = Math.sign(d);
      const offset = side * Math.min(a,limit+1) * step;
      card.style.setProperty('--deck-x', `${offset}px`);
      card.style.setProperty('--deck-y', center?'-12px':`${Math.min(a,3)*17}px`);
      card.style.setProperty('--deck-tilt', `${-side*(center?0:narrow?24:32)}deg`);
      card.style.setProperty('--deck-roll', `${side*(center?0:3)}deg`);
      card.style.setProperty('--deck-scale', center?'1':a===1?(narrow?'.79':'.86'):'.71');
      card.style.setProperty('--deck-z', String(20-Math.min(a,19)));
      card.style.setProperty('--deck-opacity', shown?(center?'1':a===1?'.93':'.60'):'0');
      card.style.setProperty('--deck-brightness', center?'1':a===1?'.78':'.59');
      card.classList.toggle('is-visible',shown); card.classList.toggle('is-active',center);
      card.setAttribute('aria-hidden',String(!shown)); card.tabIndex = shown?0:-1;
      card.setAttribute('aria-label',`${center?'Ampliar':'Seleccionar'} testimonio ${i+1} de ${cards.length}, ${i===7?'Red social':'WhatsApp'}`);
      const label=card.querySelector('.social-phone-bottom span:last-child');
      label.innerHTML=center?'LEER COMPLETO <i class="fa-solid fa-up-right-and-down-left-from-center" aria-hidden="true"></i>':'SELECCIONAR';
      if(shown && visible) card.querySelector('img').loading='eager';
    });
    position.textContent=`${format(active+1)} / ${cards.length}`; progress.value=active+1;
    previous.disabled=false; next.disabled=false;
  }
  function select(i, manual=true) { if(manual) resumeAfter=Date.now()+12000; active=wrap(i); render(); }
  previous.addEventListener('click',()=>select(active-1)); next.addEventListener('click',()=>select(active+1));
  auto?.addEventListener('click',()=>{playing=!playing;if(playing)resumeAfter=0;updateAuto();});
  trackEl.addEventListener('mouseenter',()=>{hovered=true;}); trackEl.addEventListener('mouseleave',()=>{hovered=false;});
  trackEl.addEventListener('focusin',()=>{resumeAfter=Date.now()+12000;});
  trackEl.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(active+(e.key==='ArrowRight'?1:-1));cards[active].focus({preventScroll:true});}});
  trackEl.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;resumeAfter=Date.now()+12000;deckStart={x:e.clientX,y:e.clientY,id:e.pointerId};});
  trackEl.addEventListener('pointerup',e=>{if(!deckStart||deckStart.id!==e.pointerId)return;const dx=e.clientX-deckStart.x,dy=e.clientY-deckStart.y;deckStart=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3){ignoreClickUntil=performance.now()+450;select(active+(dx<0?1:-1));}});
  trackEl.addEventListener('pointercancel',()=>{deckStart=null;});
  trackEl.addEventListener('dragstart',e=>e.preventDefault());
  if('IntersectionObserver' in window){new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)render();},{rootMargin:'250px 0px',threshold:0}).observe(trackEl);}else visible=true;
  // Carrusel exclusivamente manual.
  window.addEventListener('resize',render); reduced.addEventListener?.('change',e=>{if(e.matches)stopAuto();});
  updateAuto(); render();
  function show(i) {
    index=wrap(i); select(index);
    const source=cards[index].querySelector('img'); image.src=source.getAttribute('src'); image.alt=source.alt;
    document.getElementById('social-dialog-title').textContent=`${index===7?'RED SOCIAL':'WHATSAPP'} · TESTIMONIO ${format(index+1)}`;
    document.getElementById('social-dialog-count').textContent=`${format(index+1)} / ${cards.length}`;
  }
  cards.forEach((card,i)=>card.addEventListener('click',()=>{
    if(performance.now()<ignoreClickUntil)return;
    if(i!==active){select(i);return;}
    trigger=card; show(i); oldOverflow=document.body.style.overflow; dialog.showModal(); document.body.style.overflow='hidden';
    document.getElementById('social-close').focus();
    track('review_open',{source:i===7?'social':'whatsapp',review_index:i+1});
  }));
  document.getElementById('social-close').addEventListener('click',()=>dialog.close());
  document.getElementById('social-dialog-prev').addEventListener('click',()=>show(index-1));
  document.getElementById('social-dialog-next').addEventListener('click',()=>show(index+1));
  dialog.addEventListener('close',()=>{document.body.style.overflow=oldOverflow;image.removeAttribute('src');cards[active].focus({preventScroll:true});});
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(index-1);}else if(e.key==='ArrowRight'){e.preventDefault();show(index+1);}});
  stage.addEventListener('touchstart',e=>{swipeStart=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});
  stage.addEventListener('touchend',e=>{if(!swipeStart)return;const dx=e.changedTouches[0].clientX-swipeStart.x,dy=e.changedTouches[0].clientY-swipeStart.y;swipeStart=null;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4)show(index+(dx<0?1:-1));},{passive:true});
  stage.addEventListener('touchcancel',()=>{swipeStart=null;},{passive:true});
  document.querySelector('.social-google-link[href^="https://g.co/"]').addEventListener('click',()=>track('google_reviews_click',{}));
})();

// Pause decorative marquees without affecting the independent review deck.
(() => {const b=document.getElementById('hot-motion-toggle');if(!b)return;b.addEventListener('click',()=>{const paused=document.body.classList.toggle('hot-motion-paused');b.setAttribute('aria-pressed',String(paused));b.setAttribute('aria-label',paused?'Reanudar animaciones decorativas':'Pausar animaciones decorativas');b.title=b.getAttribute('aria-label');b.textContent=paused?'▶':'Ⅱ';});})();
