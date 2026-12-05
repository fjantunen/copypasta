// ==UserScript==
// @name         Gemini URL Prompt Prefill
// @namespace    https://github.com/fjantunen/copypasta
// @version      1.0.0
// @description  Prefills gemini.google.com/app from ?q= or ?prompt= URL parameters.
// @match        https://gemini.google.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const promptText = params.get('q') || params.get('prompt');
  if (!promptText) return;

  params.delete('q');
  params.delete('prompt');
  const qs = params.toString();
  history.replaceState({}, '', location.pathname + (qs ? '?' + qs : '') + location.hash);

  const SELECTORS = [
    'rich-textarea .ql-editor[contenteditable="true"]',
    'div.ql-editor[contenteditable="true"]',
    'div[contenteditable="true"][role="textbox"]',
    'textarea'
  ];

  const tryInject = () => {
    const el = SELECTORS.map(s => document.querySelector(s)).find(Boolean);
    if (!el) return false;
    el.focus();
    if (el.tagName === 'TEXTAREA') {
      el.value = promptText;
    } else {
      const ok = document.execCommand && document.execCommand('insertText', false, promptText);
      if (!ok) el.textContent = promptText;
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  };

  if (tryInject()) return;
  const start = Date.now();
  const timer = setInterval(() => {
    if (tryInject() || Date.now() - start > 10000) {
      clearInterval(timer);
    }
  }, 250);
})();
