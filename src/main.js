import './style.css';
import { gsap } from 'gsap';

document.addEventListener('DOMContentLoaded', () => {
  // 1. DOM Elements
  const introLayer = document.querySelector('#intro-sequence');
  const title = document.querySelector('.capricorn-title');
  const subtitle = document.querySelector('.capricorn-subtitle');
  
  const uiLayer = document.querySelector('#ui-layer');
  const navContainer = document.querySelector('#main-nav');
  const heroContent = document.querySelector('#hero-content');
  const cards = document.querySelectorAll('.element-card');
  const pages = document.querySelectorAll('.content-page');
  const backButtons = document.querySelectorAll('.btn-back');

  let waterScene = null;

  // Load Unicorn Studio SDK via CDN (using the exact URL provided)
  const loadUnicornSDK = () => {
    return new Promise((resolve, reject) => {
      // Check if already loaded
      if (window.UnicornStudio) return resolve(window.UnicornStudio);
      
      const script = document.createElement('script');
      script.src = "https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@2.1.4/dist/unicornStudio.umd.js";
      script.async = true;
      script.onload = () => {
        console.log("Unicorn SDK Script Loaded");
        resolve(window.UnicornStudio);
      };
      script.onerror = (err) => {
        console.error("Failed to load Unicorn SDK:", err);
        reject(err);
      };
      document.head.appendChild(script);
    });
  };

  // 2. Intro Sequence
  const introTl = gsap.timeline({
    onComplete: () => {
      introLayer.classList.add('hidden');
      uiLayer.style.pointerEvents = 'auto';
      
      gsap.fromTo(heroContent,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out' }
      );

      gsap.fromTo(cards, 
        { y: 100, opacity: 0, rotateX: -20 },
        { y: 0, opacity: 1, rotateX: 0, duration: 1.5, stagger: 0.2, delay: 0.3, ease: 'power3.out' }
      );
    }
  });

  gsap.set(title, { autoAlpha: 0, y: 50 });
  gsap.set(subtitle, { autoAlpha: 0, y: 30 });

  introTl.to(title, { autoAlpha: 1, y: 0, duration: 2, ease: 'power2.out', delay: 0.5 })
         .to(subtitle, { autoAlpha: 1, y: 0, duration: 1.5, ease: 'power2.out' }, "-=1")
         .to([title, subtitle], { autoAlpha: 0, scale: 1.1, duration: 1.5, delay: 1 })
         .to(introLayer, { opacity: 0, duration: 1.5 }, "-=0.5");

  // 3. Hover Parallax
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      gsap.to(card, { rotateY: x * 15, rotateX: -y * 15, duration: 0.5, ease: 'power2.out' });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.5, ease: 'power2.out' });
    });
    card.addEventListener('click', () => {
      const target = card.getAttribute('data-target');
      openPage(target);
    });
  });

  // 4. Page Routing
  async function openPage(elementId) {
    const page = document.querySelector(`#page-${elementId}`);
    if(!page) {
      console.warn(`Page not found: #page-${elementId}`);
      return;
    }

    // Start UI Transition immediately
    gsap.to(navContainer, {
      opacity: 0,
      scale: 0.9,
      duration: 0.8,
      ease: 'power3.inOut',
      onComplete: () => {
        navContainer.classList.add('hidden');
        page.classList.remove('hidden');
        gsap.fromTo(page, 
          { opacity: 0, scale: 1.1 },
          { opacity: 1, scale: 1, duration: 1, ease: 'power3.out' }
        );
        const pTitle = page.querySelector('.page-title');
        const pText = page.querySelector('.page-text');
        gsap.fromTo([pTitle, pText],
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, stagger: 0.2, delay: 0.3, ease: 'power2.out' }
        );
      }
    });

    // Load extra page-specific logic for Water
    if (elementId === 'water' && !waterScene) {
      console.log("Initializing Water Scene from Unicorn Studio...");
      try {
        const US = await loadUnicornSDK();
        if (US) {
          // Based on the user's snippet parameters
          waterScene = await US.init({
            projectId: "NY2ODCEBEpN7uLkpO9DS",
            parent: document.querySelector('#unicorn-water-container'),
            dpi: 1.5,
            scale: 1,
            // the SDK typically handles dimensions via the parent container in its init call
          });
          console.log("Water Scene Initialized Successfully");
        }
      } catch (err) {
        console.error("Unicorn Studio Initialization Error:", err);
      }
    }
  }

  function closePage(page) {
    gsap.to(page, {
      opacity: 0,
      scale: 0.95,
      duration: 0.8,
      ease: 'power3.in',
      onComplete: () => {
        page.classList.add('hidden');
        navContainer.classList.remove('hidden');
        gsap.fromTo(navContainer,
          { opacity: 0, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 1, ease: 'power3.out' }
        );
        gsap.fromTo(cards, { z: -50 }, { z: 0, duration: 1, ease: 'back.out(1.5)', stagger: 0.1 });
      }
    });
  }

  backButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const page = e.target.closest('.content-page');
      closePage(page);
    });
  });
});
