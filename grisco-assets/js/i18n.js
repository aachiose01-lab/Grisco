/**
 * i18n.js - Internationalization system for Grisco
 * Supports Romanian (ro) and English (en) with no page reload
 */

(function() {
  'use strict';

  const i18n = {
    currentLang: 'ro', // Default language
    translations: {},
    
    /**
     * Initialize the i18n system
     */
    async init() {
      // Get saved language or default to 'ro'
      this.currentLang = localStorage.getItem('grisco_lang') || 'ro';
      
      // Load translations
      await this.loadTranslations(this.currentLang);
      
      // Apply translations
      this.applyTranslations();
      
      // Render language switcher
      this.renderLanguageSwitcher();
      
      // Update HTML lang attribute
      document.documentElement.lang = this.currentLang;
    },
    
    /**
     * Load translation JSON file
     */
    async loadTranslations(lang) {
      try {
        // Determine base path based on current location
        const basePath = window.location.pathname.includes('/pages/') ? '../grisco-assets/js/' : 'grisco-assets/js/';
        const response = await fetch(`${basePath}${lang}.json`);
        if (!response.ok) throw new Error(`Failed to load ${lang}.json`);
        this.translations = await response.json();
      } catch (error) {
        console.error('Translation loading error:', error);
        // Fallback to Romanian if loading fails
        if (lang !== 'ro') {
          this.currentLang = 'ro';
          await this.loadTranslations('ro');
        }
      }
    },
    
    /**
     * Get translation by key (supports nested keys like "header.logo")
     */
    t(key) {
      const keys = key.split('.');
      let value = this.translations;
      
      for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
          value = value[k];
        } else {
          console.warn(`Translation key not found: ${key}`);
          return key;
        }
      }
      
      return value;
    },
    
    /**
     * Apply translations to all elements with data-i18n attribute
     */
    applyTranslations() {
      const elements = document.querySelectorAll('[data-i18n]');
      
      elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        const translation = this.t(key);
        
        // Handle different element types
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          if (el.hasAttribute('placeholder')) {
            el.placeholder = translation;
          }
        } else if (el.tagName === 'IMG') {
          el.alt = translation;
        } else if (el.hasAttribute('aria-label')) {
          el.setAttribute('aria-label', translation);
        } else {
          el.textContent = translation;
        }
      });
      
      // Handle special attributes
      const ariaElements = document.querySelectorAll('[data-i18n-aria]');
      ariaElements.forEach(el => {
        const key = el.getAttribute('data-i18n-aria');
        el.setAttribute('aria-label', this.t(key));
      });
      
      const titleElements = document.querySelectorAll('[data-i18n-title]');
      titleElements.forEach(el => {
        const key = el.getAttribute('data-i18n-title');
        el.setAttribute('title', this.t(key));
      });
    },
    
    /**
     * Switch language
     */
    async switchLanguage(lang) {
      if (lang === this.currentLang) return;
      
      this.currentLang = lang;
      localStorage.setItem('grisco_lang', lang);
      
      await this.loadTranslations(lang);
      this.applyTranslations();
      this.updateLanguageSwitcher();
      
      // Update HTML lang attribute
      document.documentElement.lang = lang;
      
      // Dispatch custom event for other scripts to react
      window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang } }));
    },
    
    /**
     * Render the language switcher UI
     */
    renderLanguageSwitcher() {
      const container = document.getElementById('lang-switcher');
      if (!container) return;
      
      container.innerHTML = `
        <button class="lang-btn ${this.currentLang === 'ro' ? 'active' : ''}" 
                data-lang="ro" 
                aria-label="Română"
                type="button">RO</button>
        <span class="lang-divider" aria-hidden="true">|</span>
        <button class="lang-btn ${this.currentLang === 'en' ? 'active' : ''}" 
                data-lang="en" 
                aria-label="English"
                type="button">EN</button>
      `;
      
      // Add event listeners
      const buttons = container.querySelectorAll('.lang-btn');
      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          const lang = btn.getAttribute('data-lang');
          this.switchLanguage(lang);
        });
      });
    },
    
    /**
     * Update active state of language switcher
     */
    updateLanguageSwitcher() {
      const buttons = document.querySelectorAll('.lang-btn');
      buttons.forEach(btn => {
        const lang = btn.getAttribute('data-lang');
        btn.classList.toggle('active', lang === this.currentLang);
      });
    }
  };
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => i18n.init());
  } else {
    i18n.init();
  }
  
  // Expose i18n globally
  window.GriscoI18n = i18n;
})();
