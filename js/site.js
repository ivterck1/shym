
 
        // --- Mobile Menu ---
        const menuBtn = document.getElementById('menu-btn');
        const closeMenuBtn = document.getElementById('close-menu-btn');
        const mobileMenu = document.getElementById('mobile-menu');

        function toggleMenu() {
           // mobileMenu.classList.toggle('menu-open');
			const isOpen = mobileMenu.classList.toggle('menu-open');
            menuBtn.setAttribute('aria-expanded', String(isOpen));
        }
        menuBtn.addEventListener('click', toggleMenu);
        closeMenuBtn.addEventListener('click', toggleMenu);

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
            b.setAttribute('aria-pressed',String(on)); b.textContent=on?'♥':'♡';
            b.setAttribute('aria-label',`${on?'Quitar':'Seleccionar'} ${b.dataset.talentLabel}`);
          });
          const on=selectedTalent.has(currentTalentKey());
          viewerLike.setAttribute('aria-pressed',String(on));
          viewerLike.setAttribute('aria-label',on?'Quitar de favoritos':'Añadir a favoritos');
          viewerLike.querySelector('.viewer-heart').textContent=on?'♥':'♡';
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

        function createAccordionItem(index, type) {
          const folder = type === 'ellos' ? 'h' : 'm';
          const name = type === 'ellos' ? 'Elite' : 'Diosas';
          const label = `${name} ${String(index).padStart(2,'0')}`;
          const key = `${type}:${index}`;
          const div = document.createElement('article');
          div.className = 'casting-card';
          div.innerHTML = `<button type="button" class="casting-photo" aria-label="Ampliar ${label}"><img src="img/${type}/${folder}${index}.webp" alt="${label}" loading="lazy" decoding="async"><span class="casting-name">${label}<small>VER PERFIL ↗</small></span></button><button type="button" class="casting-fav" aria-pressed="false" aria-label="Seleccionar ${label}">♡</button>`;
          const img=div.querySelector('img');
          img.onerror=()=>{img.onerror=()=>{img.onerror=null;div.hidden=true;};img.src=`img/${type}/${folder}${index}.png`;};
          div.querySelector('.casting-photo').onclick=()=>openLightbox(index,type);
          const fav=div.querySelector('.casting-fav');
          fav.dataset.talentKey=key; fav.dataset.talentLabel=label;
          fav.onclick=()=>toggleFavorite(key);
          return div;
        }
        function updateCasting(){
          const n=selectedTalent.size;
          document.getElementById('casting-count').textContent=`${n} / 5 seleccionados`;
          if(viewerCountMain) viewerCountMain.textContent=`${n} / 5`;
          if(viewerCountSub) viewerCountSub.textContent=n===5?'listo para enviar':'seleccionados';
          viewerCount.classList.remove('count-alert');
          const labels=[...selectedTalent].map(k=>{const [type,id]=k.split(':');return `${type==='ellos'?'Elite':'Diosas'} ${String(id).padStart(2,'0')}`;});
          const href=n===5?`https://wa.me/525520737605?text=${encodeURIComponent('Hola, quiero consultar disponibilidad para mi evento. Mis cinco opciones son: '+labels.join(', '))}`:'#contact';
          [document.getElementById('casting-send'),viewerSend].forEach(link=>{
            link.setAttribute('aria-disabled',String(n!==5));link.href=href;
          });
          syncFavorites();
        }
        const galleryData = {
		  ellos: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,18,20,21,22,23,24,25,26,27,28],
		  ellas: [1,2,3,4,5,6,7,8,9,10,13,14,16,18,21,25,26,27,28,29,31,32,33]
		};
		
		
		
		galleryEllos.innerHTML = "";
		galleryEllas.innerHTML = "";


        // Populate Galleries
       // for(let i=1; i<=23; i++) galleryEllos.appendChild(createAccordionItem(i, 'ellos'));
       // for(let i=1; i<=29; i++) galleryEllas.appendChild(createAccordionItem(i, 'ellas'));

		galleryData.ellos.forEach(id => galleryEllos.appendChild(createAccordionItem(id, "ellos")));
		galleryData.ellas.forEach(id => galleryEllas.appendChild(createAccordionItem(id, "ellas")));
		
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
          document.body.style.overflow='hidden';
          document.getElementById('viewer-close').focus({preventScroll:true});
          viewerOpenTimer=setTimeout(()=>lightbox.classList.remove('opacity-0'),10);
        }
        function closeLightbox() {
          viewerLastTap=null;viewerTouch=null;
          clearTimeout(viewerOpenTimer);clearTimeout(viewerCloseTimer);
          lightbox.classList.add('opacity-0');
          if(viewerTrigger && viewerTrigger.isConnected) viewerTrigger.focus({preventScroll:true});
          lightbox.setAttribute('aria-hidden','true');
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
          const imageId=galleryData[currentLightboxCategory][currentLightboxPos];
          const folder=currentLightboxCategory==='ellos'?'h':'m';
          const name=currentLightboxCategory==='ellos'?'Elite':'Diosas';
          const label=`${name} ${String(imageId).padStart(2,'0')}`;
          lightboxImg.onerror=()=>{lightboxImg.onerror=null;lightboxImg.src=`img/${currentLightboxCategory}/${folder}${imageId}.png`;};
          lightboxImg.src=`img/${currentLightboxCategory}/${folder}${imageId}.webp`;
          lightboxImg.alt=label; lightboxCaption.textContent=label;
          viewerFlash.classList.remove('is-popping');updateCasting();
        }
        function nextImage(){const list=galleryData[currentLightboxCategory];currentLightboxPos=(currentLightboxPos+1)%list.length;updateLightbox();}
        function prevImage(){const list=galleryData[currentLightboxCategory];currentLightboxPos=(currentLightboxPos-1+list.length)%list.length;updateLightbox();}
        let viewerTouch=null;
        let viewerLastTap=null;
        let viewerLastTouchEnd=-Infinity;
        viewerStage.addEventListener('touchstart',e=>{
          if(e.touches.length!==1){viewerTouch=null;viewerLastTap=null;return;}
          viewerTouch={x:e.changedTouches[0].clientX,y:e.changedTouches[0].clientY,t:performance.now()};
        },{passive:true});
        viewerStage.addEventListener('touchend',e=>{
          const now=performance.now();
          viewerLastTouchEnd=now;
          if(!viewerTouch)return;
          const start=viewerTouch;
          viewerTouch=null;
          const x=e.changedTouches[0].clientX,y=e.changedTouches[0].clientY;
          const dx=x-start.x,dy=y-start.y;
          const adx=Math.abs(dx),ady=Math.abs(dy);
          const isSwipe=adx>50 && adx>ady*1.3;
          const isTap=adx<14 && ady<14 && now-start.t<300;
          if(isSwipe){
            viewerLastTap=null;
            if(dx<0)nextImage(); else prevImage();
          } else if(isTap){
            const key=currentTalentKey();
            if(viewerLastTap && now-viewerLastTap.t<320 && viewerLastTap.key===key && Math.hypot(x-viewerLastTap.x,y-viewerLastTap.y)<44){
              viewerLastTap=null;
              toggleFavorite(key,true);
            } else {
              viewerLastTap={t:now,x,y,key};
            }
          } else viewerLastTap=null;
        },{passive:true});
        viewerStage.addEventListener('touchcancel',()=>{viewerTouch=null;viewerLastTap=null;},{passive:true});
        viewerStage.addEventListener('dblclick',e=>{
          // Evita el dblclick sintético de un doble tap (no deshacer el like).
          if(e.sourceCapabilities?.firesTouchEvents || performance.now()-viewerLastTouchEnd<800)return;
          toggleFavorite(currentTalentKey(),true);
        });

        // --- Video Switcher ---
        // --- Video Playlist (20) ---
		const ASSET_VERSION = "20260530-02"; // cámbialo cada vez que subas/renombres videos o posters

		const v = (url) => `${url}?v=${ASSET_VERSION}`;
		
		
		
		const videoPlaylist = [
		  { title: "Show 1",  cat:"VIP",    src: v("video/video1.mp4"),   poster: v("video/v1.webp")  },
		  { title: "Show 2",  cat:"VIP",    src: v("video/video2.mp4"),   poster: v("video/v2.webp")  },
		  { title: "Show 3",  cat:"VIP",    src: v("video/video3.mp4"),   poster: v("video/v3.webp")  },
		  { title: "Show 4",  cat:"VIP",    src: v("video/video4.mp4"),   poster: v("video/v4.webp")  },
		  { title: "Show 5",  cat:"VIP",    src: v("video/video5.mp4"),   poster: v("video/v5.webp")  },
		  { title: "Show 6",  cat:"VIP",    src: v("video/video6.mp4"),   poster: v("video/v6.webp")  },
		  { title: "Show 7",  cat:"VIP",    src: v("video/video7.mp4"),   poster: v("video/v7.webp")  },
		  { title: "Show 8",  cat:"VIP",    src: v("video/video8.mp4"),   poster: v("video/v8.webp")  },
		  { title: "Show 9",  cat:"VIP",    src: v("video/video9.mp4"),   poster: v("video/v9.webp")  },
		  { title: "Show 10", cat:"VIP",    src: v("video/video10.mp4"),  poster: v("video/v10.webp") },
		  { title: "Show 11", cat:"VIP",    src: v("video/video21.mp4"),  poster: v("video/v10.webp") },

		  { title: "Fiesta 1",  cat:"FIESTA", src: v("video/video11.mp4"), poster: v("video/v11.webp") },
		  { title: "Fiesta 2",  cat:"FIESTA", src: v("video/video12.mp4"), poster: v("video/v12.webp") },
		  { title: "Fiesta 3",  cat:"FIESTA", src: v("video/video13.mp4"), poster: v("video/v13.webp") },
		  { title: "Fiesta 4",  cat:"FIESTA", src: v("video/video14.mp4"), poster: v("video/v14.webp") },
		  { title: "Fiesta 5",  cat:"FIESTA", src: v("video/video15.mp4"), poster: v("video/v15.webp") },
		  { title: "Fiesta 6",  cat:"FIESTA", src: v("video/video26.mp4"), poster: v("video/v16.webp") },
		  { title: "Fiesta 7",  cat:"FIESTA", src: v("video/video17.mp4"), poster: v("video/v17.webp") },
		  { title: "Fiesta 8",  cat:"FIESTA", src: v("video/video18.mp4"), poster: v("video/v18.webp") },
		  { title: "Fiesta 9",  cat:"FIESTA", src: v("video/video19.mp4"), poster: v("video/v19.webp") },
		  { title: "Fiesta 10", cat:"FIESTA", src: v("video/video20.mp4"), poster: v("video/v20.webp") }
		];


		
		const videoEl = document.getElementById("cinema-video");
		const sourceEl = document.getElementById("video-source");
		const titleEl = document.getElementById("video-title");
		const playBtn = document.getElementById("cinema-play-btn");

		let activeIndex = 0;

		const vipEl    = document.getElementById("playlist-vip");
		const fiestaEl = document.getElementById("playlist-fiesta");

		function cardTemplate(v, idx) {
		  return `
			<button
			  type="button"
			  class="vid-item snap-start shrink-0 w-[72vw] sm:w-[44vw] lg:w-[260px]
					 group border border-white/10 bg-black/30 hover:border-lux-gold transition-all text-left p-2"
			  data-index="${idx}"
			  aria-label="Reproducir: ${v.title}"
			>
			  <div class="relative aspect-video overflow-hidden border border-white/10">
				<img
				  src="${v.poster}"
				  alt="Video: ${v.title}"
				  loading="lazy"
				  onerror="this.src='video/poster-default.jpg'"
				  class="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
				/>
				<div class="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
			  </div>
			  <div class="mt-2">
				<p class="text-[10px] uppercase tracking-widest text-white/70 group-hover:text-lux-gold transition-colors line-clamp-2">
				  ${v.title}
				</p>
			  </div>
			</button>
		  `;
		}

		function renderRow(cat, el) {
		  el.innerHTML = videoPlaylist
			.map((v, idx) => ({ v, idx }))
			.filter(x => x.v.cat === cat)
			.map(x => cardTemplate(x.v, x.idx))
			.join("");
		}

		function renderAllPlaylists() {
		  renderRow("VIP", vipEl);
		  renderRow("FIESTA", fiestaEl);
		  setActiveUI(0);
		}



		function setActiveUI(i) {
			  activeIndex = i;
			  document.querySelectorAll(".vid-item").forEach((btn) => {
				const idx = Number(btn.dataset.index);
				const isActive = idx === i;
				btn.classList.toggle("border-lux-gold", isActive);
				btn.classList.toggle("shadow-glow-gold", isActive);
			  });
			}
			
			document.addEventListener("click", (e) => {
			  const btn = e.target.closest(".vid-item[data-index]");
			  if (!btn) return;
			  loadVideo(Number(btn.dataset.index), true);
			});
			
			function scrollCarousel(el, dir) {
				  el.scrollBy({ left: dir * (el.clientWidth * 0.9), behavior: "smooth" });
				}

				document.querySelectorAll("button[data-scroll]").forEach((b) => {
				  const el = document.getElementById(b.dataset.scroll);
				  const dir = Number(b.dataset.dir);
				  b.addEventListener("click", () => scrollCarousel(el, dir));
				});


		function loadVideo(i, autoplay = false) {
		  const v = videoPlaylist[i];
		  setActiveUI(i);

		  // Reset player UI
		  playBtn.style.display = "flex";
		  videoEl.pause();
		  videoEl.currentTime = 0;
		  videoEl.removeAttribute("controls");
		  videoEl.style.opacity = "0.6";

		  // Load selected
		  titleEl.textContent = v.title;
		  videoEl.setAttribute("poster", v.poster || "/img/video/poster-default.jpg");
		  sourceEl.src = v.src;
		  videoEl.load();

		  if (autoplay) playCinema();
		  track("video_select", { index: i, title: v.title, category: v.cat });

		}

		function playCinema() {
		  track("video_play", { title: titleEl.textContent });
		  if (!sourceEl.src) return; // por si alguien da play sin seleccionar
		  if (videoEl.paused) {
			videoEl.play();
			videoEl.setAttribute("controls", "controls");
			videoEl.style.opacity = "1";
			playBtn.style.display = "none";
		  }
		}

		

		// UX: pausa con ESC
		document.addEventListener("keydown", (e) => {
		  if (e.key === "Escape" && !videoEl.paused) {
			videoEl.pause();
			playBtn.style.display = "flex";
			videoEl.style.opacity = "0.6";
		  }
		});

		// Init
		renderAllPlaylists();
		loadVideo(0, false);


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