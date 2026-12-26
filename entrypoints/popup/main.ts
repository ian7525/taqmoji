import './style.css';
import { browser } from 'wxt/browser';
import { categories } from '../../src/stickers';
import { copyText } from '../../src/clipboard';
import { addRecent, loadRecent } from '../../src/recent';
import { findSticker, searchStickers, stickerName } from '../../src/search';
import { localStorageArea } from '../../src/storage';
import { applyTheme, loadTheme, saveTheme } from '../../src/theme';
import { currentSeason, newYearNumber, type Season } from '../../src/season';
import { loadEffectsEnabled, saveEffectsEnabled } from '../../src/effects';
import { cellSpan } from '../../src/layout';
import type { Lang, Sticker } from '../../src/types';
import { buildLights, startSnow } from './snow';
import { startFireworks } from './fireworks';

const RECENT_TAB = 'recent';

const t = browser.i18n.getMessage;
const lang: Lang = t('uiLang') === 'zh' ? 'zh' : 'en';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const searchInput = $<HTMLInputElement>('search');
const tabsEl = $('tabs');
const gridEl = $('grid');
const mainEl = document.querySelector('main')!;
const emptyEl = $('empty');
const toastEl = $('toast');
const versionEl = $('version');
const themeToggle = $<HTMLInputElement>('theme-toggle');
const effectsToggle = $<HTMLInputElement>('effects-toggle');

// ---------- Light/dark theme (applied first, before anything renders) ----------
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
let theme = loadTheme(localStorage, systemDark.matches);
applyTheme(document.documentElement, theme);
themeToggle.checked = theme === 'dark';
themeToggle.setAttribute('aria-label', t('themeToggle'));
themeToggle.title = t('themeToggle');

themeToggle.addEventListener('change', () => {
  theme = themeToggle.checked ? 'dark' : 'light';
  applyTheme(document.documentElement, theme);
  saveTheme(localStorage, theme);
});

let recent: string[] = [];
let activeTab = categories[0]?.id ?? RECENT_TAB;
let visible: Sticker[] = [];

// ---------- Tabs ----------
function renderTabs() {
  const tabs = [
    { id: RECENT_TAB, icon: '🕘', label: t('tabRecent') },
    ...categories.map((c) => ({ id: c.id, icon: c.icon, label: c.name[lang] })),
  ];
  tabsEl.replaceChildren(
    ...tabs.map((tab) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.textContent = tab.icon;
      btn.title = tab.label; // Icon-only tabs: the name shows on hover.
      btn.setAttribute('aria-label', tab.label);
      btn.setAttribute('aria-selected', String(!isSearching() && tab.id === activeTab));
      btn.addEventListener('click', () => {
        activeTab = tab.id;
        searchInput.value = ''; // Picking a category leaves search mode.
        renderGrid();
      });
      return btn;
    }),
  );
  updateTabsFade();
}

/** More tabs than fit: fade the edge(s) with hidden tabs so it's clear the list scrolls. */
function updateTabsFade() {
  const { scrollTop, scrollHeight, clientHeight } = tabsEl;
  tabsEl.classList.toggle('more-above', scrollTop > 2);
  tabsEl.classList.toggle('more-below', scrollTop + clientHeight < scrollHeight - 2);
}
tabsEl.addEventListener('scroll', updateTabsFade);

// The chevron hints also scroll the list, three tabs per click.
const TAB_STEP = 38 * 3;
for (const [selector, dir] of [['.tabs-arrow.up', -1], ['.tabs-arrow.down', 1]] as const) {
  document.querySelector(selector)!.addEventListener('click', () => {
    tabsEl.scrollBy({ top: dir * TAB_STEP, behavior: 'smooth' });
  });
}

// ---------- Emoji grid ----------
function currentStickers(): Sticker[] {
  const query = searchInput.value;
  if (query.trim()) return searchStickers(categories, query);
  if (activeTab === RECENT_TAB) return recent.map((e) => findSticker(categories, e));
  return categories.find((c) => c.id === activeTab)?.items ?? [];
}

function isSearching(): boolean {
  return searchInput.value.trim() !== '';
}

function renderGrid() {
  const searching = isSearching();
  renderTabs(); // While searching, no tab is highlighted.
  visible = currentStickers();
  mainEl.scrollTop = 0;

  gridEl.replaceChildren(
    ...visible.map((s, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = s.emoji;
      btn.title = stickerName(s, lang);
      btn.dataset.index = String(i);
      // Kaomoji and decorations are wider than one emoji: give them 2, 4 or 8 columns.
      const span = cellSpan(s.emoji);
      if (span > 1) {
        btn.classList.add('wide');
        btn.style.gridColumn = `span ${span}`;
      }
      btn.addEventListener('click', () => void copy(s.emoji));
      return btn;
    }),
  );

  emptyEl.hidden = visible.length > 0;
  emptyEl.textContent = searching
    ? t('emptySearch')
    : activeTab === RECENT_TAB
      ? t('emptyRecent')
      : t('emptyCategory');
}

// ---------- Copy ----------
let toastTimer: number | undefined;
function showToast(text: string) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 1200);
}

async function copy(emoji: string) {
  const ok = await copyText(emoji);
  if (!ok) {
    showToast(t('copyFailed'));
    return;
  }
  showToast(t('copied', emoji));
  recent = await addRecent(localStorageArea, emoji);
  if (activeTab === RECENT_TAB && !searchInput.value.trim()) renderGrid();
}

// ---------- Keyboard ----------
searchInput.addEventListener('input', renderGrid);
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && visible.length > 0) {
    e.preventDefault();
    void copy(visible[0]!.emoji);
  } else if (e.key === 'ArrowDown' && visible.length > 0) {
    e.preventDefault();
    focusCell(0);
  }
});

gridEl.addEventListener('keydown', (e) => {
  const target = e.target as HTMLElement;
  const index = Number(target.dataset.index);
  if (Number.isNaN(index)) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    focusCell(Math.min(Math.max(index + (e.key === 'ArrowLeft' ? -1 : 1), 0), visible.length - 1));
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault();
    const next = cellInNextRow(target, e.key === 'ArrowDown');
    if (next) next.focus();
    else if (e.key === 'ArrowUp') searchInput.focus();
  }
});

/**
 * The cell in the row above/below whose center is closest horizontally. Cells have
 * different widths (emoji vs. kaomoji), so rows are found by position, not by index.
 */
function cellInNextRow(from: HTMLElement, down: boolean): HTMLElement | undefined {
  const cells = [...gridEl.children] as HTMLElement[];
  const rowTops = cells.map((c) => c.offsetTop).filter((top) => (down ? top > from.offsetTop : top < from.offsetTop));
  if (rowTops.length === 0) return undefined;
  const rowTop = down ? Math.min(...rowTops) : Math.max(...rowTops);
  const center = (c: HTMLElement) => c.offsetLeft + c.offsetWidth / 2;
  return cells
    .filter((c) => c.offsetTop === rowTop)
    .reduce((best, c) => (Math.abs(center(c) - center(from)) < Math.abs(center(best) - center(from)) ? c : best));
}

function focusCell(i: number) {
  (gridEl.children[i] as HTMLElement | undefined)?.focus();
}

// ---------- Seasonal decorations ----------
let stopEffects: (() => void) | null = null;

function startSeason(now: Date) {
  const season = currentSeason(now);
  if (!season) return; // No season: the effects switch stays hidden.
  document.body.dataset.season = season;

  // The footer switch lets the user turn the effects off; the choice is remembered.
  effectsToggle.checked = loadEffectsEnabled(localStorage);
  // The wrapping <label> gives the switch its accessible name.
  $('effects-label').textContent = t('effectsToggle');
  effectsToggle.addEventListener('change', () => {
    saveEffectsEnabled(localStorage, effectsToggle.checked);
    setEffects(season, now, effectsToggle.checked);
  });
  setEffects(season, now, effectsToggle.checked);
}

/** Starts or stops the seasonal animation; CSS hides the canvas and lights when off. */
function setEffects(season: Season, now: Date, on: boolean) {
  document.body.dataset.effects = on ? 'on' : 'off';
  stopEffects?.();
  stopEffects = null;
  if (!on) return;

  const canvas = $<HTMLCanvasElement>('effects');
  if (season === 'christmas') {
    buildLights($('lights'));
    stopEffects = startSnow(canvas);
  } else {
    // The year in the message updates by itself: late December 2027 shows 2028, and so on.
    const year = String(newYearNumber(now));
    // Launch from just above the footer; burst large over the emoji area (360x360 popup:
    // launch ≈ (242, 332); highest burst ≈ (218, 176), random ±61 px sideways and up to
    // 61 px lower; sparks reach ≈ 90 px).
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    stopEffects = startFireworks(canvas, {
      launchX: width * 0.67,
      launchY: document.querySelector('footer')!.offsetTop,
      burstX: width * 0.605,
      burstY: height * 0.49,
      spreadX: width * 0.17,
      spreadDown: height * 0.17,
      radius: width * 0.25,
      message: ['Happy New Year', year],
    });
  }
}

// ---------- Startup ----------
async function init() {
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  searchInput.placeholder = t('searchPlaceholder');
  versionEl.textContent = `v${browser.runtime.getManifest().version}`;

  startSeason(new Date());

  recent = await loadRecent(localStorageArea);
  if (recent.length > 0) activeTab = RECENT_TAB;
  renderGrid();
  searchInput.focus();
}

void init();
