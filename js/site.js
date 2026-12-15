
 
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
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active', 'text-lux-gold', 'border-b-2', 'border-lux-gold'));
            const activeBtn = document.getElementById('tab-' + tabName);
            activeBtn.classList.add('active', 'text-lux-gold', 'border-b-2', 'border-lux-gold');
            activeBtn.classList.remove('text-gray-600');

            ['ellos', 'ellas', 'mixto'].forEach(t => {
                document.getElementById('details-' + t).classList.add('hidden-view');
                document.getElementById('details-' + t).classList.remove('fade-enter-active');
            });
            const selectedView = document.getElementById('details-' + tabName);
            selectedView.classList.remove('hidden-view');
            void selectedView.offsetWidth; 
            selectedView.classList.add('fade-enter-active');
        }

        function toggleCard(card) {
            document.querySelectorAll('.card-reveal').forEach(c => {
                if(c !== card) c.classList.remove('active');
            });
            card.classList.toggle('active');
        }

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
          div.querySelector('.casting-fav').onclick=()=>{
            const btn=div.querySelector('.casting-fav');
            if(selectedTalent.has(key)) selectedTalent.delete(key);
            else if(selectedTalent.size<5) selectedTalent.add(key);
            else {document.getElementById('casting-count').textContent='Máximo 5 opciones';return;}
            btn.setAttribute('aria-pressed',String(selectedTalent.has(key)));btn.textContent=selectedTalent.has(key)?'♥':'♡';updateCasting();
          };return div;
        }
        function updateCasting(){
          const n=selectedTalent.size;document.getElementById('casting-count').textContent=`${n} / 5 seleccionados`;
          const link=document.getElementById('casting-send');link.setAttribute('aria-disabled',String(n!==5));
          const labels=[...selectedTalent].map(k=>{const [type,id]=k.split(':');return `${type==='ellos'?'Elite':'Diosas'} ${String(id).padStart(2,'0')}`;});
          link.href=n===5?`https://wa.me/525520737605?text=${encodeURIComponent('Hola, quiero consultar disponibilidad para mi evento. Mis cinco opciones son: '+labels.join(', '))}`:'#contact';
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
        document.getElementById('casting-clear').onclick=()=>{selectedTalent.clear();document.querySelectorAll('.casting-fav').forEach(b=>{b.setAttribute('aria-pressed','false');b.textContent='♡';});updateCasting();};
        document.getElementById('casting-send').onclick=e=>{if(selectedTalent.size!==5){e.preventDefault();return;}track('whatsapp_click',{link_text:'casting_selection'});trackAdsConversion();};
        // Lightbox Functions
        function openLightbox(imageId, category) {
		  currentLightboxCategory = category;
		  const list = galleryData[category];
		  currentLightboxPos = Math.max(0, list.indexOf(imageId));

		  updateLightbox();
		  lightbox.classList.remove('hidden');
		  setTimeout(() => lightbox.classList.remove('opacity-0'), 10);
		  document.body.style.overflow = 'hidden';
		}

        function closeLightbox() {
            lightbox.classList.add('opacity-0');
            setTimeout(() => {
                lightbox.classList.add('hidden');
                document.body.style.overflow = ''; 
            }, 300);
        }
		
		// ✅ Cerrar lightbox con ESC
		document.addEventListener('keydown', (e) => {
		  if (e.key === 'Escape' && !lightbox.classList.contains('hidden')) {
			closeLightbox();
		  }
		});
		

		function updateLightbox() {
		  const list = galleryData[currentLightboxCategory];
		  const imageId = list[currentLightboxPos];

		  const folder = currentLightboxCategory === "ellos" ? "h" : "m";
		  const catFolder = currentLightboxCategory === "ellos" ? "ellos" : "ellas";
		  const name = currentLightboxCategory === "ellos" ? "Elite" : "Diosas";

		  const webp = `img/${catFolder}/${folder}${imageId}.webp`;
		  const png  = `img/${catFolder}/${folder}${imageId}.png`;

		  lightboxImg.src = webp;
		  lightboxImg.onerror = () => {
			lightboxImg.onerror = null;
			lightboxImg.src = png;
		  };

		  lightboxCaption.textContent = `${name} ${String(imageId).padStart(2, "0")}`;
		}


       function nextImage() {
		  const list = galleryData[currentLightboxCategory];
		  currentLightboxPos = (currentLightboxPos + 1) % list.length;
		  updateLightbox();
		}

		function prevImage() {
		  const list = galleryData[currentLightboxCategory];
		  currentLightboxPos = (currentLightboxPos - 1 + list.length) % list.length;
		  updateLightbox();
		}

        // Swipe Detection for Mobile
        let touchStartX = 0;
        lightbox.addEventListener('touchstart', e => {
            touchStartX = e.changedTouches[0].screenX;
        }, {passive: true});

        lightbox.addEventListener('touchend', e => {
            const touchEndX = e.changedTouches[0].screenX;
            if (touchEndX < touchStartX - 50) nextImage(); // Swipe Left -> Next
            if (touchEndX > touchStartX + 50) prevImage(); // Swipe Right -> Prev
        }, {passive: true});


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

function getWhatsAppUrl(phone) {
  const msg = buildWhatsAppMessage();
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

document.querySelectorAll(".whatsapp-link").forEach(link => {
  const phone = link.dataset.phone;
  link.href = getWhatsAppUrl(phone);
  link.setAttribute("target", "_blank");
  link.setAttribute("rel", "noopener");
});