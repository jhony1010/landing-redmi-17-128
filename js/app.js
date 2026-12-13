'use strict';

const CONFIG = {
  whatsappNumber: '573000000000',
  price: 760000,
  currency: 'COP',
  heroSliderIntervalMs: 4200,
  toastIntervalMs: 35000,      // Cada 35 segundos
  toastDurationMs: 15000,      // 15 segundos visible
};

const COLOR_ORDER = ['morado', 'negro', 'verde'];

const COLOR_CATALOG = {
  morado: {
    label: 'Morado Celestial',
    front: 'img/XIAOMI%20REDMI%20NOTE%2017%204-128GB-Morado-5-SF.png',
    side: 'img/XIAOMI%20REDMI%20NOTE%2017%204-128GB-Morado-6-SF.png',
  },
  negro: {
    label: 'Negro',
    front: 'img/XIAOMI%20REDMI%20NOTE%2017%204-128GB-Negro-1-SF.png',
    side: 'img/XIAOMI%20REDMI%20NOTE%2017%204-128GB-Negro-2-SF.png',
  },
  verde: {
    label: 'Verde Azulado',
    front: 'img/XIAOMI%20REDMI%20NOTE%2017%204-128GB-verde-1-SF.png',
    side: 'img/XIAOMI%20REDMI%20NOTE%2017%204-128GB-verde-2-SF.png',
  },
};

const PAYMENT_LABELS = {
  pse_nequi: 'PSE / Nequi / Bancolombia',
  tarjetas_wompi: 'Tarjetas / Cuotas con Wompi',
};

const RECENT_BUYERS = [
  { name: 'Sebastián Torres', place: 'Zipaquirá, Cundinamarca', color: 'Morado Celestial', ago: 'Hace 2 minutos' },
  { name: 'Valentina Morales', place: 'Envigado, Antioquia', color: 'Verde Azulado', ago: 'Hace 4 minutos' },
  { name: 'Andrés Felipe Gómez', place: 'Pereira, Risaralda', color: 'Negro', ago: 'Hace 1 minuto' },
  { name: 'Camila Herrera', place: 'Villa de Leyva, Boyacá', color: 'Morado Celestial', ago: 'Hace 5 minutos' },
  { name: 'Juan Pablo Rojas', place: 'Chía, Cundinamarca', color: 'Negro', ago: 'Hace 3 minutos' },
  { name: 'Mariana Castillo', place: 'Bucaramanga, Santander', color: 'Verde Azulado', ago: 'Hace 2 minutos' },
  { name: 'Diego Ramírez', place: 'Popayán, Cauca', color: 'Negro', ago: 'Hace 6 minutos' },
  { name: 'Sofía Vargas', place: 'Manizales, Caldas', color: 'Morado Celestial', ago: 'Hace 1 minuto' },
  { name: 'Mateo Quintero', place: 'Rionegro, Antioquia', color: 'Verde Azulado', ago: 'Hace 3 minutos' },
  { name: 'Daniela Ospina', place: 'Santa Marta, Magdalena', color: 'Morado Celestial', ago: 'Hace 4 minutos' },
  { name: 'Esteban Muñoz', place: 'Ibagué, Tolima', color: 'Negro', ago: 'Hace 2 minutos' },
  { name: 'Paula Andrea Ruiz', place: 'Tunja, Boyacá', color: 'Verde Azulado', ago: 'Hace 5 minutos' },
  { name: 'Nicolás Benítez', place: 'Neiva, Huila', color: 'Negro', ago: 'Hace 3 minutos' },
  { name: 'Juliana Cárdenas', place: 'Armenia, Quindío', color: 'Morado Celestial', ago: 'Hace 1 minuto' },
];

const state = {
  heroColorIndex: 0,
  color: 'morado',
  view: 'front',
  payment: 'pse_nequi',
};

const formatCOP = (amount) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: CONFIG.currency,
    maximumFractionDigits: 0,
  }).format(amount);

const trackPixelEvent = (eventName, params = {}) => {
  if (typeof window.fbq === 'function') {
    window.fbq('track', eventName, params);
  }
};

const buildWhatsAppUrl = (message) =>
  `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;

document.addEventListener('DOMContentLoaded', () => {
  // Hero slider elements
  const heroSection = document.getElementById('inicio');
  const heroSlider = document.getElementById('heroSlider');
  const heroSlides = document.querySelectorAll('.hero-slide');
  const heroColorPills = document.querySelectorAll('.hero-color-pill');
  const heroActiveColorLabel = document.getElementById('heroActiveColorLabel');
  const heroPrevBtn = document.getElementById('heroPrevBtn');
  const heroNextBtn = document.getElementById('heroNextBtn');
  const heroOrderCta = document.getElementById('heroOrderCta');

  // Configurator elements
  const viewerMainImg = document.getElementById('viewerMainImg');
  const thumbFrontImg = document.getElementById('thumbFrontImg');
  const thumbSideImg = document.getElementById('thumbSideImg');
  const selectedColorName = document.getElementById('selectedColorName');
  const summaryColor = document.getElementById('summaryColor');
  const summaryPayment = document.getElementById('summaryPayment');
  const colorButtons = document.querySelectorAll('.color-card');
  const thumbButtons = document.querySelectorAll('.thumb-btn');
  const paymentButtons = document.querySelectorAll('.payment-card');
  const whatsappHelpBtn = document.getElementById('whatsappHelpBtn');
  const orderForm = document.getElementById('orderForm');
  const formFeedback = document.getElementById('formFeedback');
  const mobileStickyBar = document.getElementById('mobileStickyBar');
  const buySection = document.getElementById('comprar');

  /* ------------------------------------------------------------------------
     HERO COLOR SLIDER
     ------------------------------------------------------------------------ */
  let sliderTimer = null;

  const setHeroSlide = (index) => {
    const safeIndex = ((index % COLOR_ORDER.length) + COLOR_ORDER.length) % COLOR_ORDER.length;
    state.heroColorIndex = safeIndex;
    const activeColor = COLOR_ORDER[safeIndex];

    if (heroSection) {
      heroSection.dataset.themeColor = activeColor;
    }

    if (heroActiveColorLabel) {
      heroActiveColorLabel.textContent = COLOR_CATALOG[activeColor].label;
    }

    heroSlides.forEach((slide) => {
      slide.classList.toggle('is-active', slide.dataset.slideColor === activeColor);
    });

    heroColorPills.forEach((pill) => {
      const isActive = pill.dataset.heroColor === activeColor;
      pill.classList.toggle('is-active', isActive);
      pill.setAttribute('aria-selected', String(isActive));
    });
  };

  const stopSliderAutoplay = () => {
    if (sliderTimer) {
      window.clearInterval(sliderTimer);
      sliderTimer = null;
    }
  };

  const startSliderAutoplay = () => {
    stopSliderAutoplay();
    sliderTimer = window.setInterval(() => {
      setHeroSlide(state.heroColorIndex + 1);
    }, CONFIG.heroSliderIntervalMs);
  };

  if (heroPrevBtn) {
    heroPrevBtn.addEventListener('click', () => {
      setHeroSlide(state.heroColorIndex - 1);
      startSliderAutoplay();
    });
  }

  if (heroNextBtn) {
    heroNextBtn.addEventListener('click', () => {
      setHeroSlide(state.heroColorIndex + 1);
      startSliderAutoplay();
    });
  }

  heroColorPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const idx = COLOR_ORDER.indexOf(pill.dataset.heroColor);
      if (idx !== -1) {
        setHeroSlide(idx);
        startSliderAutoplay();
      }
    });
  });

  if (heroSlider) {
    heroSlider.addEventListener('mouseenter', stopSliderAutoplay);
    heroSlider.addEventListener('mouseleave', startSliderAutoplay);
    heroSlider.addEventListener('touchstart', stopSliderAutoplay, { passive: true });
    heroSlider.addEventListener('touchend', startSliderAutoplay, { passive: true });
  }

  /* ------------------------------------------------------------------------
     CONFIGURADOR Y RESUMEN EN VIVO
     ------------------------------------------------------------------------ */
  const updateLiveSummary = () => {
    const colorName = COLOR_CATALOG[state.color].label;
    const paymentName = PAYMENT_LABELS[state.payment];

    if (summaryColor) {
      summaryColor.textContent = `Redmi Note 17 · ${colorName}`;
    }
    if (summaryPayment) {
      summaryPayment.textContent = paymentName;
    }
  };

  const updateWhatsAppHelpLink = () => {
    const colorName = COLOR_CATALOG[state.color].label;
    const paymentName = PAYMENT_LABELS[state.payment];
    const text =
      `Hola, tengo una duda sobre el Xiaomi Redmi Note 17 (4+128GB) por ${formatCOP(CONFIG.price)} ` +
      `en color ${colorName} con pago vía ${paymentName}. ¿Me pueden asesorar?`;
    whatsappHelpBtn.href = buildWhatsAppUrl(text);
  };

  const renderViewer = (animate = true) => {
    const colorData = COLOR_CATALOG[state.color];
    const targetSrc = colorData[state.view];
    const viewLabel = state.view === 'front' ? 'frontal y trasera' : 'perfil y perspectiva';

    selectedColorName.textContent = colorData.label;
    thumbFrontImg.src = colorData.front;
    thumbSideImg.src = colorData.side;

    if (!animate) {
      viewerMainImg.src = targetSrc;
      viewerMainImg.alt = `Xiaomi Redmi Note 17 ${colorData.label} vista ${viewLabel}`;
      return;
    }

    viewerMainImg.classList.add('is-switching');
    window.setTimeout(() => {
      viewerMainImg.src = targetSrc;
      viewerMainImg.alt = `Xiaomi Redmi Note 17 ${colorData.label} vista ${viewLabel}`;
      viewerMainImg.classList.remove('is-switching');
    }, 140);
  };

  const selectConfiguratorColor = (chosenColor, animate = true) => {
    if (!COLOR_CATALOG[chosenColor]) return;

    state.color = chosenColor;
    colorButtons.forEach((item) => {
      const active = item.dataset.color === chosenColor;
      item.classList.toggle('is-selected', active);
      item.setAttribute('aria-checked', String(active));
    });

    renderViewer(animate);
    updateLiveSummary();
    updateWhatsAppHelpLink();
  };

  if (heroOrderCta) {
    heroOrderCta.addEventListener('click', () => {
      const heroColor = COLOR_ORDER[state.heroColorIndex];
      selectConfiguratorColor(heroColor, false);
    });
  }

  colorButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosenColor = btn.dataset.color;
      if (!COLOR_CATALOG[chosenColor] || chosenColor === state.color) return;
      selectConfiguratorColor(chosenColor, true);
    });
  });

  thumbButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosenView = btn.dataset.view;
      if (chosenView === state.view) return;

      state.view = chosenView;
      thumbButtons.forEach((item) => {
        const active = item.dataset.view === chosenView;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });

      renderViewer(true);
    });
  });

  paymentButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosenPayment = btn.dataset.payment;
      if (!PAYMENT_LABELS[chosenPayment] || chosenPayment === state.payment) return;

      state.payment = chosenPayment;
      paymentButtons.forEach((item) => {
        const active = item.dataset.payment === chosenPayment;
        item.classList.toggle('is-selected', active);
        item.setAttribute('aria-checked', String(active));
      });

      updateLiveSummary();
      updateWhatsAppHelpLink();
    });
  });

  // Scroll suave para enlaces con data-scroll-to
  document.querySelectorAll('[data-scroll-to]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('data-scroll-to');
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      event.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Validación del formulario y envío por WhatsApp
  orderForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const fullNameInput = document.getElementById('fullName');
    const whatsappInput = document.getElementById('whatsapp');
    const cityInput = document.getElementById('city');
    const addressInput = document.getElementById('address');

    const fields = [fullNameInput, whatsappInput, cityInput, addressInput];
    fields.forEach((input) => input.classList.remove('is-invalid'));
    formFeedback.classList.remove('is-success');
    formFeedback.textContent = '';

    const fullName = fullNameInput.value.trim();
    const rawPhone = whatsappInput.value.replace(/\D/g, '');
    const city = cityInput.value.trim();
    const address = addressInput.value.trim();

    if (fullName.length < 3) {
      fullNameInput.classList.add('is-invalid');
      formFeedback.textContent = 'Por favor ingresa tu nombre completo.';
      fullNameInput.focus();
      return;
    }

    if (rawPhone.length < 10) {
      whatsappInput.classList.add('is-invalid');
      formFeedback.textContent = 'Ingresa un número de WhatsApp válido (10 dígitos en Colombia).';
      whatsappInput.focus();
      return;
    }

    if (city.length < 3) {
      cityInput.classList.add('is-invalid');
      formFeedback.textContent = 'Indica tu ciudad y departamento para el envío.';
      cityInput.focus();
      return;
    }

    if (address.length < 6) {
      addressInput.classList.add('is-invalid');
      formFeedback.textContent = 'Ingresa tu dirección completa y barrio.';
      addressInput.focus();
      return;
    }

    const colorName = COLOR_CATALOG[state.color].label;
    const paymentName = PAYMENT_LABELS[state.payment];

    trackPixelEvent('InitiateCheckout', {
      content_name: `Xiaomi Redmi Note 17 4+128GB - ${colorName}`,
      value: CONFIG.price,
      currency: CONFIG.currency,
    });

    trackPixelEvent('Purchase', {
      content_name: `Xiaomi Redmi Note 17 4+128GB - ${colorName}`,
      value: CONFIG.price,
      currency: CONFIG.currency,
    });

    const summaryMessage = [
      '*NUEVO PEDIDO - XIAOMI REDMI NOTE 17 (4+128GB)*',
      `*Color:* ${colorName}`,
      `*Medio de pago:* ${paymentName}`,
      `*Total:* ${formatCOP(CONFIG.price)} (Envío GRATIS + Cargador 45W + Cable Tipo C + Funda Protectora)`,
      '',
      '*Datos de envío:*',
      `- *Nombre:* ${fullName}`,
      `- *WhatsApp:* ${whatsappInput.value.trim()}`,
      `- *Ciudad:* ${city}`,
      `- *Dirección:* ${address}`,
      '',
      'Quiero confirmar mi pedido y recibir el enlace de pago.',
    ].join('\n');

    formFeedback.classList.add('is-success');
    formFeedback.textContent = '¡Pedido listo! Abriendo WhatsApp para confirmar tu despacho...';

    window.open(buildWhatsAppUrl(summaryMessage), '_blank', 'noopener,noreferrer');
  });

  // Acordeón FAQ
  document.querySelectorAll('.faq-question').forEach((button) => {
    button.addEventListener('click', () => {
      const isExpanded = button.getAttribute('aria-expanded') === 'true';
      const answer = button.nextElementSibling;

      button.setAttribute('aria-expanded', String(!isExpanded));
      if (answer) {
        answer.hidden = isExpanded;
      }
    });
  });

  // Ocultar barra flotante móvil cuando el usuario llega a #comprar
  if (mobileStickyBar && buySection && 'IntersectionObserver' in window) {
    const buyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          mobileStickyBar.classList.toggle('is-hidden', entry.isIntersecting);
        });
      },
      { threshold: 0.12 }
    );
    buyObserver.observe(buySection);
  }

  // Animación suave de entrada al hacer scroll
  const revealItems = document.querySelectorAll('.reveal');
  if (revealItems.length && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     HOOK: NOTIFICACIÓN DE COMPRA EN VIVO (DERECHA)
     1) Aparece el carrito | 2) Despliega rectángulo | 3) Emite haz de luz
     4) Se recoge el rectángulo y luego desaparece el carrito (cada 35s).
     ------------------------------------------------------------------------ */
  const purchaseToast = document.getElementById('purchaseToast');
  const toastBuyerLine = document.getElementById('toastBuyerLine');
  const toastProductLine = document.getElementById('toastProductLine');
  const toastTimeLine = document.getElementById('toastTimeLine');
  const toastCloseBtn = document.getElementById('toastCloseBtn');

  if (purchaseToast && toastBuyerLine && toastProductLine && toastTimeLine) {
    let nextToastTimer = null;
    let expandTimer = null;
    let shineTimer = null;
    let hideTimer = null;
    let fadeOutTimer = null;
    let lastBuyerIndex = -1;

    const clearToastTimers = () => {
      if (expandTimer) window.clearTimeout(expandTimer);
      if (shineTimer) window.clearTimeout(shineTimer);
      if (hideTimer) window.clearTimeout(hideTimer);
      if (fadeOutTimer) window.clearTimeout(fadeOutTimer);
    };

    const pickNextBuyer = () => {
      let nextIdx = Math.floor(Math.random() * RECENT_BUYERS.length);
      if (nextIdx === lastBuyerIndex) {
        nextIdx = (nextIdx + 1) % RECENT_BUYERS.length;
      }
      lastBuyerIndex = nextIdx;
      return RECENT_BUYERS[nextIdx];
    };

    const scheduleNextToast = () => {
      if (nextToastTimer) window.clearTimeout(nextToastTimer);
      nextToastTimer = window.setTimeout(showPurchaseToast, CONFIG.toastIntervalMs);
    };

    const hidePurchaseToast = () => {
      clearToastTimers();

      // Paso 4a: Primero se recoge el rectángulo y cesa el brillo
      purchaseToast.classList.remove('is-shining', 'is-expanded');

      // Paso 4b: Luego desaparece el carrito de compras con desvanecido suave
      fadeOutTimer = window.setTimeout(() => {
        purchaseToast.classList.remove('is-visible');
        purchaseToast.setAttribute('aria-hidden', 'true');
        scheduleNextToast();
      }, 520);
    };

    const showPurchaseToast = () => {
      clearToastTimers();
      const buyer = pickNextBuyer();
      toastBuyerLine.textContent = `${buyer.name} en ${buyer.place}`;
      toastProductLine.textContent = `Compró un Redmi Note 17 · ${buyer.color}`;
      toastTimeLine.textContent = `${buyer.ago} · Compra verificada`;

      // Paso 1: Aparece primero el carrito en el lado derecho
      purchaseToast.classList.remove('is-expanded', 'is-shining');
      purchaseToast.classList.add('is-visible');
      purchaseToast.setAttribute('aria-hidden', 'false');

      // Paso 2: Despliega el rectángulo con la información
      expandTimer = window.setTimeout(() => {
        purchaseToast.classList.add('is-expanded');
      }, 480);

      // Paso 3: Todo el conjunto emite un haz de luz / brillo
      shineTimer = window.setTimeout(() => {
        purchaseToast.classList.add('is-shining');
      }, 980);

      // Paso 4: Permanece 15 segundos visible y luego se recoge y desaparece
      hideTimer = window.setTimeout(hidePurchaseToast, CONFIG.toastDurationMs);
    };

    if (toastCloseBtn) {
      toastCloseBtn.addEventListener('click', hidePurchaseToast);
    }

    // Inicia el ciclo con el intervalo de 35 segundos
    scheduleNextToast();
  }

  // Lightbox compartido para ampliar imagen de accesorios y fotografía del visor
  const accessoriesZoomBtn = document.getElementById('accessoriesZoomBtn');
  const viewerZoomBtn = document.getElementById('viewerZoomBtn');
  const imageLightbox = document.getElementById('imageLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');

  if (imageLightbox && lightboxImg) {
    const openLightbox = (src, alt) => {
      if (src) lightboxImg.src = src;
      if (alt) lightboxImg.alt = alt;
      imageLightbox.classList.add('is-open');
      imageLightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
      imageLightbox.classList.remove('is-open');
      imageLightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    if (accessoriesZoomBtn) {
      accessoriesZoomBtn.addEventListener('click', () => {
        const img = accessoriesZoomBtn.querySelector('img');
        openLightbox(img?.src, img?.alt);
      });
    }

    if (viewerZoomBtn && viewerMainImg) {
      viewerZoomBtn.addEventListener('click', () => {
        openLightbox(viewerMainImg.src, viewerMainImg.alt);
      });
    }

    if (lightboxCloseBtn) {
      lightboxCloseBtn.addEventListener('click', closeLightbox);
    }

    imageLightbox.addEventListener('click', (event) => {
      if (event.target === imageLightbox) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && imageLightbox.classList.contains('is-open')) {
        closeLightbox();
      }
    });
  }

  // Efecto Parallax suave con requestAnimationFrame
  const parallaxNodes = document.querySelectorAll('[data-parallax-speed]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (parallaxNodes.length && !prefersReducedMotion) {
    let parallaxTicking = false;

    const updateParallax = () => {
      const viewportHeight = window.innerHeight;
      const viewportCenter = viewportHeight / 2;
      const mobileFactor = window.innerWidth < 768 ? 0.45 : 1;

      parallaxNodes.forEach((node) => {
        const rect = node.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > viewportHeight + 120) return;

        const speed = parseFloat(node.dataset.parallaxSpeed) || 0;
        const elementCenter = rect.top + rect.height / 2;
        const rawOffset = (elementCenter - viewportCenter) * speed * mobileFactor;
        const clampedOffset = Math.max(-48, Math.min(48, rawOffset));

        node.style.transform = `translate3d(0, ${clampedOffset.toFixed(2)}px, 0)`;
      });

      parallaxTicking = false;
    };

    const onParallaxScroll = () => {
      if (!parallaxTicking) {
        window.requestAnimationFrame(updateParallax);
        parallaxTicking = true;
      }
    };

    window.addEventListener('scroll', onParallaxScroll, { passive: true });
    window.addEventListener('resize', onParallaxScroll, { passive: true });
    updateParallax();
  }

  // Inicialización
  setHeroSlide(0);
  startSliderAutoplay();
  renderViewer(false);
  updateLiveSummary();
  updateWhatsAppHelpLink();
});
