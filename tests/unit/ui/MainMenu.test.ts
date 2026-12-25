// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MainMenu } from '../../../src/ui/MainMenu.js';
import { UIManager } from '../../../src/ui/UIManager.js';
import { t, setLocale, getLocale } from '../../../src/core/i18n/I18n.js';
import { TUTORIAL_STEPS } from '../../../src/ui/tutorialSteps.js';
import type { SaveBackend, SaveMeta } from '../../../src/core/state/SaveBackend.js';

describe('MainMenu (12.8)', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  it('is visible after show()', () => {
    const menu = new MainMenu(container);
    menu.show();
    expect(menu.visible).toBe(true);
    menu.dispose();
  });

  it('is hidden after hide()', () => {
    const menu = new MainMenu(container);
    menu.show();
    menu.hide();
    expect(menu.visible).toBe(false);
    menu.dispose();
  });

  it('does not call onNewCampaign when the (disabled) New Campaign button is clicked (#2276)', () => {
    const cb = vi.fn();
    const menu = new MainMenu(container);
    menu.setOnNewCampaign(cb);
    menu.show();
    const btn = Array.from(container.querySelectorAll<HTMLButtonElement>('button'))
      .find(b => b.textContent?.includes(t('menu.new_campaign')));
    expect(btn).toBeDefined();
    btn?.click();
    const calls = cb.mock.calls.length;
    menu.dispose(); // dispose before asserting: a failed expect must not leak the overlay into later suites
    expect(calls).toBe(0);
  });

  it('calls onSettings callback when settings button clicked', () => {
    const cb = vi.fn();
    const menu = new MainMenu(container);
    menu.setOnSettings(cb);
    menu.show();
    // Find settings button by text content
    const buttons = Array.from(container.querySelectorAll('button'));
    const settingsBtn = buttons.find(b => b.textContent?.toLowerCase().includes('setting'));
    settingsBtn?.click();
    expect(cb).toHaveBeenCalledOnce();
    menu.dispose();
  });

  it('shows the version injected at build time', () => {
    const menu = new MainMenu(container);
    menu.show();
    expect(container.textContent).toContain(`v${__APP_VERSION__} ·`);
    menu.dispose();
  });

  it('dispose() removes overlay from container', () => {
    const menu = new MainMenu(container);
    menu.show();
    menu.dispose();
    expect(container.querySelector('#bs-main-menu')).toBeNull();
  });

  it('renders tutorial button with correct text', () => {
    const menu = new MainMenu(container);
    menu.show();
    const buttons = Array.from(container.querySelectorAll('button'));
    const tutorialBtn = buttons.find(b => b.textContent?.includes('Tutorial'));
    expect(tutorialBtn).not.toBeNull();
    expect(tutorialBtn).not.toBeUndefined();
    menu.dispose();
  });

  it('tutorial button shows a real step-count hint from TUTORIAL_STEPS', () => {
    const menu = new MainMenu(container);
    menu.show();
    const buttons = Array.from(container.querySelectorAll('button'));
    const tutorialBtn = buttons.find(b => b.textContent?.includes(t('menu.tutorial')))!;
    expect(tutorialBtn.textContent).toContain(String(TUTORIAL_STEPS.length));
    menu.dispose();
  });

  it('tutorial button calls onTutorial callback when clicked', () => {
    const cb = vi.fn();
    const menu = new MainMenu(container);
    menu.setOnTutorial(cb);
    menu.show();
    const buttons = Array.from(container.querySelectorAll('button'));
    const tutorialBtn = buttons.find(b => b.textContent?.includes('Tutorial'));
    tutorialBtn?.click();
    expect(cb).toHaveBeenCalledOnce();
    menu.dispose();
  });

  it('buttons follow the design order: Continue, New Campaign, Sandbox, Tutorial, Load, Settings', () => {
    const menu = new MainMenu(container);
    menu.show();
    const buttons = Array.from(container.querySelectorAll('button'));
    const idxContinue = buttons.findIndex(b => b.textContent?.includes(t('menu.continue')));
    const idxCampaign = buttons.findIndex(b => b.textContent?.includes(t('menu.new_campaign')));
    const idxSandbox = buttons.findIndex(b => b.textContent?.includes(t('menu.sandbox')));
    const idxTutorial = buttons.findIndex(b => b.textContent?.includes(t('menu.tutorial')));
    const idxLoad = buttons.findIndex(b => b.textContent?.includes(t('menu.load')));
    const idxSettings = buttons.findIndex(b => b.textContent?.includes(t('menu.settings')));
    expect(idxContinue).toBeLessThan(idxCampaign);
    expect(idxCampaign).toBeLessThan(idxSandbox);
    expect(idxSandbox).toBeLessThan(idxTutorial);
    expect(idxTutorial).toBeLessThan(idxLoad);
    expect(idxLoad).toBeLessThan(idxSettings);
    menu.dispose();
  });
});

// ── CONTINUE: live save summary from backend meta (redesign P8) ──────────────

function fakeBackend(saves: SaveMeta[]): SaveBackend {
  return {
    save: vi.fn(),
    load: vi.fn(),
    delete: vi.fn(),
    list: vi.fn().mockResolvedValue(saves),
  };
}

describe('MainMenu — CONTINUE live save summary (redesign P8)', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    setLocale('en');
  });

  afterEach(() => {
    setLocale('en');
  });

  it('CONTINUE stays hidden until a backend is set', () => {
    const menu = new MainMenu(container);
    menu.show();
    const continueBtn = Array.from(container.querySelectorAll<HTMLButtonElement>('button'))
      .find(b => b.textContent?.includes(t('menu.continue')));
    expect(continueBtn?.style.display).toBe('none');
    menu.dispose();
  });

  it('CONTINUE stays hidden when the backend has no saves', async () => {
    const menu = new MainMenu(container);
    menu.setBackend(fakeBackend([]));
    await new Promise(r => setTimeout(r, 0));
    menu.show();
    const continueBtn = Array.from(container.querySelectorAll<HTMLButtonElement>('button'))
      .find(b => b.textContent?.includes(t('menu.continue')));
    expect(continueBtn?.style.display).toBe('none');
    menu.dispose();
  });

  it('CONTINUE shows the campaign level name and the real campaignSummary for the most recent save', async () => {
    const menu = new MainMenu(container);
    menu.setBackend(fakeBackend([
      { slotId: 'slot_1', name: 'Slot 1', timestamp: 1000, version: 7, campaignSummary: '$40,000 — Day 3', levelId: 'dusty_hollow' },
      { slotId: 'auto', name: 'Auto', timestamp: 5000, version: 7, campaignSummary: '$184,300 — Day 11', levelId: 'dusty_hollow' },
    ]));
    await new Promise(r => setTimeout(r, 0));
    menu.show();

    const text = container.textContent ?? '';
    expect(text).toContain(t('level.dusty_hollow.name'));
    expect(text).toContain('$184,300 — Day 11'); // the newer (timestamp 5000) save, not the older one
    expect(text).not.toContain('$40,000 — Day 3');
    menu.dispose();
  });

  it('CONTINUE falls back to the sandbox label when the most recent save has no levelId', async () => {
    const menu = new MainMenu(container);
    menu.setBackend(fakeBackend([
      { slotId: 'slot_1', name: 'Slot 1', timestamp: 1000, version: 7, campaignSummary: '$9,000 — Day 2', levelId: null },
    ]));
    await new Promise(r => setTimeout(r, 0));
    menu.show();

    const text = container.textContent ?? '';
    expect(text).toContain(t('menu.sandbox'));
    menu.dispose();
  });

  it('the Continue button carries id bs-menu-continue, distinct from Resume (#1326)', async () => {
    const menu = new MainMenu(container);
    menu.setBackend(fakeBackend([
      { slotId: 'slot_1', name: 'Slot 1', timestamp: 1000, version: 7, campaignSummary: '$9,000 — Day 2', levelId: 'dusty_hollow' },
    ]));
    await new Promise(r => setTimeout(r, 0));
    menu.show();
    const continueBtn = Array.from(container.querySelectorAll<HTMLButtonElement>('button'))
      .find(b => b.textContent?.includes(t('menu.continue')))!;
    expect(continueBtn.id).toBe('bs-menu-continue');
    expect(continueBtn.id).not.toBe('bs-menu-resume');
    menu.dispose();
  });

  it('clicking CONTINUE routes to onContinue with the most recent save\'s slotId', async () => {
    const menu = new MainMenu(container);
    const cb = vi.fn();
    menu.setOnContinue(cb);
    menu.setBackend(fakeBackend([
      { slotId: 'slot_1', name: 'Slot 1', timestamp: 1000, version: 7, campaignSummary: '$9,000 — Day 2', levelId: 'dusty_hollow' },
      { slotId: 'slot_2', name: 'Slot 2', timestamp: 9000, version: 7, campaignSummary: '$20,000 — Day 5', levelId: 'dusty_hollow' },
    ]));
    await new Promise(r => setTimeout(r, 0));
    menu.show();

    const continueBtn = Array.from(container.querySelectorAll<HTMLButtonElement>('button'))
      .find(b => b.textContent?.includes(t('menu.continue')))!;
    continueBtn.click();
    expect(cb).toHaveBeenCalledWith('slot_2');
    menu.dispose();
  });

  it('show() refreshes CONTINUE for a save made after construction (#1326)', async () => {
    const saves: SaveMeta[] = [];
    const backend = fakeBackend(saves);
    (backend.list as ReturnType<typeof vi.fn>).mockImplementation(async () => [...saves]);
    const menu = new MainMenu(container);
    menu.setBackend(backend);
    await new Promise(r => setTimeout(r, 0));
    const continueBtn = container.querySelector<HTMLButtonElement>('#bs-menu-continue')!;
    expect(continueBtn.style.display).toBe('none');

    saves.push({ slotId: 'slot_1', name: 'Slot 1', timestamp: 1000, version: 7, campaignSummary: '$9,000 — Day 2', levelId: 'dusty_hollow' });
    menu.show();
    await new Promise(r => setTimeout(r, 0));
    expect(continueBtn.style.display).toBe('flex');
    expect(container.textContent).toContain('$9,000 — Day 2');
    menu.dispose();
  });

  it('an older, slower list() resolving last does not overwrite the newer result', async () => {
    const older: SaveMeta = { slotId: 'old', name: 'Old', timestamp: 1000, version: 7, campaignSummary: 'OLDER-SUMMARY', levelId: 'dusty_hollow' };
    const newer: SaveMeta = { slotId: 'new', name: 'New', timestamp: 2000, version: 7, campaignSummary: 'NEWER-SUMMARY', levelId: 'dusty_hollow' };
    const resolvers: Array<(m: SaveMeta[]) => void> = [];
    const backend = fakeBackend([]);
    (backend.list as ReturnType<typeof vi.fn>).mockImplementation(
      () => new Promise<SaveMeta[]>(res => { resolvers.push(res); }),
    );
    const menu = new MainMenu(container);
    menu.setBackend(backend); // list call #1 (slow)
    menu.show();              // list call #2 (fast)
    expect(resolvers).toHaveLength(2);

    resolvers[1]!([newer]);
    await new Promise(r => setTimeout(r, 0));
    resolvers[0]!([older]);
    await new Promise(r => setTimeout(r, 0));

    expect(container.textContent).toContain('NEWER-SUMMARY');
    expect(container.textContent).not.toContain('OLDER-SUMMARY');
    menu.dispose();
  });

  it('dispose() while list() is in flight leaves the menu untouched when it resolves', async () => {
    let resolve!: (m: SaveMeta[]) => void;
    const backend = fakeBackend([]);
    (backend.list as ReturnType<typeof vi.fn>).mockImplementation(
      () => new Promise<SaveMeta[]>(res => { resolve = res; }),
    );
    const menu = new MainMenu(container);
    menu.setBackend(backend);
    const continueBtn = container.querySelector<HTMLButtonElement>('#bs-menu-continue')!;

    menu.dispose();
    resolve([{ slotId: 'slot_1', name: 'Slot 1', timestamp: 1000, version: 7, campaignSummary: 'LATE-SUMMARY', levelId: 'dusty_hollow' }]);
    await new Promise(r => setTimeout(r, 0));

    expect(continueBtn.style.display).toBe('none');
    expect(continueBtn.textContent).not.toContain('LATE-SUMMARY');
  });

  it('LOAD button hints the real save count once resolved', async () => {
    const menu = new MainMenu(container);
    menu.setBackend(fakeBackend([
      { slotId: 'slot_1', name: 'Slot 1', timestamp: 1000, version: 7, campaignSummary: '', levelId: null },
      { slotId: 'slot_2', name: 'Slot 2', timestamp: 2000, version: 7, campaignSummary: '', levelId: null },
    ]));
    await new Promise(r => setTimeout(r, 0));
    menu.show();

    const loadBtn = Array.from(container.querySelectorAll<HTMLButtonElement>('button'))
      .find(b => b.textContent?.includes(t('menu.load')))!;
    expect(loadBtn.textContent).toContain('2');
    menu.dispose();
  });
});

// ── show() re-reads the save backend (issue #1317) ───────────────────────────

describe('MainMenu — show() refreshes CONTINUE and the LOAD hint (issue #1317)', () => {
  let container: HTMLDivElement;
  let saves: SaveMeta[];
  let listImpl: () => Promise<SaveMeta[]>;
  let backend: SaveBackend;

  const flush = () => new Promise<void>(r => setTimeout(r, 0));
  const meta = (slotId: string, timestamp: number, campaignSummary: string, levelId: string | null = 'dusty_hollow'): SaveMeta =>
    ({ slotId, name: slotId, timestamp, version: 7, campaignSummary, levelId });
  const btn = (key: string) => Array.from(container.querySelectorAll<HTMLButtonElement>('button'))
    .find(b => b.textContent?.includes(t(key)))!;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    setLocale('en');
    saves = [];
    listImpl = () => Promise.resolve(saves);
    backend = {
      save: vi.fn(),
      load: vi.fn(),
      delete: vi.fn(),
      list: vi.fn(() => listImpl()),
    };
  });

  afterEach(() => {
    setLocale('en');
    container.remove(); // a failing test skips dispose(); do not leak overlays into later suites
  });

  it('CONTINUE appears when a save exists by the time show() is called again', async () => {
    const menu = new MainMenu(container);
    menu.setBackend(backend);
    await flush();
    menu.show();
    await flush();
    expect(btn('menu.continue').style.display).toBe('none');

    saves = [meta('slot_1', 1000, '$5,000 — Day 1')];
    menu.show();
    await flush();
    expect(btn('menu.continue').style.display).toBe('flex');
    menu.dispose();
  });

  it('summary text reflects a newer save after show() is called again', async () => {
    saves = [meta('slot_1', 1000, '$40,000 — Day 3')];
    const menu = new MainMenu(container);
    menu.setBackend(backend);
    await flush();
    menu.show();
    expect(container.textContent).toContain('$40,000 — Day 3');

    saves = [...saves, meta('auto', 5000, '$184,300 — Day 11', null)];
    menu.show();
    await flush();
    const text = container.textContent ?? '';
    expect(text).toContain('$184,300 — Day 11');
    expect(text).toContain(t('menu.sandbox'));
    expect(text).not.toContain('$40,000 — Day 3');
    menu.dispose();
  });

  it('LOAD hint count updates on show()', async () => {
    saves = [meta('slot_1', 1000, 'a')];
    const menu = new MainMenu(container);
    menu.setBackend(backend);
    await flush();
    menu.show();
    expect(btn('menu.load').textContent).toContain(t('ui.menu.hint_saves', { n: 1 }));

    saves = [...saves, meta('slot_2', 2000, 'b'), meta('slot_3', 3000, 'c')];
    menu.show();
    await flush();
    expect(btn('menu.load').textContent).toContain(t('ui.menu.hint_saves', { n: 3 }));
    menu.dispose();
  });

  it('a deleted save hides CONTINUE and clears the LOAD hint on show()', async () => {
    saves = [meta('slot_1', 1000, '$9,000 — Day 2')];
    const menu = new MainMenu(container);
    menu.setBackend(backend);
    await flush();
    menu.show();
    expect(btn('menu.continue').style.display).toBe('flex');

    saves = [];
    menu.show();
    await flush();
    expect(btn('menu.continue').style.display).toBe('none');
    expect(btn('menu.load').textContent).not.toContain(t('ui.menu.hint_saves', { n: 1 }));
    expect(btn('menu.load').textContent?.trim()).toBe(t('menu.load'));
    menu.dispose();
  });

  it('show() with no backend does not throw and CONTINUE stays hidden', async () => {
    const menu = new MainMenu(container);
    expect(() => menu.show()).not.toThrow();
    await flush();
    expect(btn('menu.continue').style.display).toBe('none');
    menu.dispose();
  });

  it('a rejecting list() leaves no unhandled rejection, CONTINUE hidden and LOAD hint empty', async () => {
    saves = [meta('slot_1', 1000, '$9,000 — Day 2')];
    const unhandled: unknown[] = [];
    const onUnhandled = (e: unknown) => { unhandled.push(e); };
    process.on('unhandledRejection', onUnhandled);
    try {
      const menu = new MainMenu(container);
      menu.setBackend(backend);
      await flush();
      menu.show();
      expect(btn('menu.continue').style.display).toBe('flex');

      listImpl = () => Promise.reject(new Error('idb down'));
      menu.show();
      await flush();
      await flush();
      expect(btn('menu.continue').style.display).toBe('none');
      expect(btn('menu.load').textContent?.trim()).toBe(t('menu.load'));
      expect(unhandled).toEqual([]);
      menu.dispose();
    } finally {
      process.off('unhandledRejection', onUnhandled);
    }
  });

  it('a slow stale list() resolving after a newer one does not overwrite the UI', async () => {
    const menu = new MainMenu(container);
    menu.setBackend(backend);
    await flush();

    let resolveSlow: ((m: SaveMeta[]) => void) | undefined;
    listImpl = () => new Promise<SaveMeta[]>(r => { resolveSlow = r; });
    menu.show(); // first call: slow, will return old data

    listImpl = () => Promise.resolve([meta('slot_2', 9000, '$99,000 — Day 20')]);
    menu.show(); // second call: fast, new data
    await flush();
    expect(container.textContent).toContain('$99,000 — Day 20');

    resolveSlow?.([meta('slot_1', 1000, '$1,000 — Day 1')]);
    await flush();
    const text = container.textContent ?? '';
    expect(text).toContain('$99,000 — Day 20');
    expect(text).not.toContain('$1,000 — Day 1');
    expect(btn('menu.load').textContent).toContain(t('ui.menu.hint_saves', { n: 1 }));
    menu.dispose();
  });

  it('dispose() before list() resolves ignores the late result', async () => {
    const menu = new MainMenu(container);
    menu.setBackend(backend);
    await flush();
    const continueBtn = btn('menu.continue');

    let resolveLate: ((m: SaveMeta[]) => void) | undefined;
    listImpl = () => new Promise<SaveMeta[]>(r => { resolveLate = r; });
    menu.show();
    menu.dispose();
    resolveLate?.([meta('slot_1', 1000, '$7,000 — Day 4')]);
    await flush();
    expect(continueBtn.style.display).toBe('none');
    expect(continueBtn.textContent).not.toContain('$7,000 — Day 4');
  });
});

// ── Bug 3: hardcoded English subtitle bypasses t() (issue #457) ───────────────

describe('MainMenu — subtitle goes through i18n (issue #457)', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    setLocale('en');
  });

  afterEach(() => {
    setLocale('en');
  });

  it('subtitle text matches t(\'menu.subtitle\') rather than a hardcoded literal', () => {
    const menu = new MainMenu(container);
    menu.show();
    // The known bug: subtitle.textContent = 'dig  ·  blast  ·  profit' is set
    // directly in the constructor, never going through t(). Once fixed, the
    // rendered text must equal t('menu.subtitle') for the active locale.
    const text = container.textContent ?? '';
    expect(text).toContain(t('menu.subtitle'));
    menu.dispose();
  });

  it('subtitle switches to the French translation when locale is fr', () => {
    setLocale('en');
    const enMenu = new MainMenu(container);
    enMenu.show();
    const englishText = container.textContent ?? '';
    const englishSubtitle = t('menu.subtitle');
    enMenu.dispose();

    setLocale('fr');
    const menu = new MainMenu(container);
    menu.show();
    const text = container.textContent ?? '';
    expect(text).toContain(t('menu.subtitle'));
    // The English subtitle must not leak into the French render.
    expect(t('menu.subtitle')).not.toBe(englishSubtitle);
    expect(text).not.toContain(englishSubtitle);
    expect(englishText).toContain(englishSubtitle);
    menu.dispose();
    setLocale('en');
  });
});

// ── Bug 1: MainMenu re-renders after a language switch triggered from Settings (issue #457) ─

describe('MainMenu — refreshLocale() wired through UIManager\'s language handler (issue #457)', () => {
  let container: HTMLDivElement;
  let uiManager: UIManager;
  let menu: MainMenu;

  beforeEach(() => {
    setLocale('en');
    container = document.createElement('div');
    document.body.appendChild(container);
    uiManager = new UIManager(container);
    menu = new MainMenu(container);
    // Same flow as src/main.ts: opening Settings from the main menu shows
    // UIManager's settings panel, and the language handler must also refresh
    // MainMenu — UIManager does not own MainMenu, so it cannot refresh it on
    // its own.
    menu.setOnSettings(() => uiManager.showPanel('settings'));
    uiManager.setLanguageChangeHandler(() => { menu.refreshLocale(); });
    menu.show();
  });

  afterEach(() => {
    menu.dispose();
    uiManager.dispose();
    container.remove();
    setLocale('en');
  });

  function openSettingsFromMainMenu(): void {
    const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>('button'));
    const settingsBtn = buttons.find((b) => b.textContent === t('menu.settings'));
    if (!settingsBtn) throw new Error('main menu Settings button not found');
    settingsBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }

  function clickFrenchButton(): void {
    const settingsPanel = container.querySelector('#bs-settings-panel');
    if (!settingsPanel) throw new Error('#bs-settings-panel not found');
    const frBtn = Array.from(settingsPanel.querySelectorAll<HTMLButtonElement>('button'))
      .find((b) => b.textContent === t('ui.settings.french'));
    if (!frBtn) throw new Error('French language button not found');
    frBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }

  it('main menu tagline switches to French after Settings → FR, opened via the main menu Settings button', () => {
    // The wordmark itself ("BLASTSIM 2026") is a brand lockup, not translated —
    // the tagline underneath it is the persistent, locale-bound text.
    const before = container.textContent ?? '';
    expect(before).toContain(t('menu.subtitle')); // English baseline

    openSettingsFromMainMenu();
    clickFrenchButton();

    expect(getLocale()).toBe('fr');
    const after = container.textContent ?? '';
    expect(after).toContain(t('menu.subtitle'));
    expect(after).not.toContain('dig');
  });

  it('main menu button labels (New Campaign, Continue, Load, Settings) switch to French', () => {
    const before = Array.from(container.querySelectorAll<HTMLButtonElement>('button')).map((b) => b.textContent);

    openSettingsFromMainMenu();
    clickFrenchButton();

    const newCampaignBtn = container.querySelector<HTMLButtonElement>('#bs-menu-new-campaign');
    expect(newCampaignBtn, 'New Campaign button must show the French label').not.toBeNull();
    expect(newCampaignBtn!.textContent).toContain(t('menu.new_campaign'));
    expect(before).not.toEqual(
      Array.from(container.querySelectorAll<HTMLButtonElement>('button')).map((b) => b.textContent),
    );
  });
});

// ── Language pill initial state (#492 section 2) ─────────────────────────────
// Bug: updateLangPills() toggles the `active` class correctly, but is only
// ever called from refreshLocale() — never from the constructor. A fresh
// MainMenu shows neither pill selected even though the game already has a
// current locale (default 'en', or whatever setLocale() left it at).

describe('MainMenu — language pill initial state (#492 section 2)', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    setLocale('en');
  });

  afterEach(() => {
    setLocale('en');
  });

  function langPills(root: ParentNode): { enPill: HTMLButtonElement; frPill: HTMLButtonElement } {
    const pills = Array.from(root.querySelectorAll<HTMLButtonElement>('.bsx-menu-lang-pill'));
    const enPill = pills.find((p) => p.textContent === 'EN');
    const frPill = pills.find((p) => p.textContent === 'FR');
    if (!enPill || !frPill) throw new Error('MainMenu language pills not found');
    return { enPill, frPill };
  }

  it('EN pill is active on construction when the locale defaults to en', () => {
    const menu = new MainMenu(container);
    const { enPill, frPill } = langPills(container);
    expect(enPill.classList.contains('active')).toBe(true);
    expect(frPill.classList.contains('active')).toBe(false);
    menu.dispose();
  });

  it('FR pill is active on construction when the locale is already fr — initial state tracks the real current locale, not hardcoded EN', () => {
    setLocale('fr');
    const menu = new MainMenu(container);
    const { enPill, frPill } = langPills(container);
    expect(frPill.classList.contains('active')).toBe(true);
    expect(enPill.classList.contains('active')).toBe(false);
    menu.dispose();
  });
});

describe('MainMenu — RESUME live game (#1314)', () => {
  let container: HTMLDivElement;
  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });
  afterEach(() => { container.remove(); setLocale('en'); });
  const resumeBtn = () => container.querySelector<HTMLButtonElement>('#bs-menu-resume');
  const shown = () => resumeBtn() !== null && resumeBtn()!.style.display !== 'none';

  it('is hidden by default', () => {
    const menu = new MainMenu(container);
    menu.show();
    expect(shown()).toBe(false);
    menu.dispose();
  });

  it('is visible only when the probe reports a live game, re-evaluated on every show()', () => {
    let live = false;
    const menu = new MainMenu(container);
    menu.setLiveGameProbe(() => live);
    menu.show();
    expect(shown()).toBe(false);
    live = true;
    menu.show();
    expect(shown()).toBe(true);
    live = false;
    menu.show();
    expect(shown()).toBe(false);
    menu.dispose();
  });

  it('click fires onResume', () => {
    const cb = vi.fn();
    const menu = new MainMenu(container);
    menu.setLiveGameProbe(() => true);
    menu.setOnResume(cb);
    menu.show();
    resumeBtn()!.click();
    expect(cb).toHaveBeenCalledOnce();
    menu.dispose();
  });

  it('label uses menu.resume', () => {
    const menu = new MainMenu(container);
    menu.setLiveGameProbe(() => true);
    menu.show();
    expect(resumeBtn()!.textContent).toContain(t('menu.resume'));
    expect(t('menu.resume')).not.toBe('menu.resume');
    menu.dispose();
  });
});

// ── Locale persistence (#1324) ───────────────────────────────────────────────

describe('MainMenu — locale persistence (#1324)', () => {
  let container: HTMLDivElement;
  beforeEach(() => {
    localStorage.clear();
    setLocale('en');
    container = document.createElement('div');
    document.body.appendChild(container);
  });
  afterEach(() => {
    localStorage.clear();
    setLocale('en');
    container.remove();
  });

  it('clicking the FR pill persists locale fr', () => {
    const menu = new MainMenu(container);
    const fr = Array.from(container.querySelectorAll<HTMLButtonElement>('.bsx-menu-lang-pill'))
      .find((p) => p.textContent === 'FR')!;
    fr.click();
    expect(JSON.parse(localStorage.getItem('bs_settings_v1') ?? '{}').locale).toBe('fr');
    menu.dispose();
  });

  it('clicking the EN pill after FR persists locale en', () => {
    const menu = new MainMenu(container);
    const pill = (l: string) => Array.from(container.querySelectorAll<HTMLButtonElement>('.bsx-menu-lang-pill'))
      .find((p) => p.textContent === l)!;
    pill('FR').click();
    pill('EN').click();
    expect(JSON.parse(localStorage.getItem('bs_settings_v1') ?? '{}').locale).toBe('en');
    menu.dispose();
  });

  it('constructing after setLocale(fr) renders French', () => {
    setLocale('fr');
    const menu = new MainMenu(container);
    menu.show();
    expect(container.textContent).toContain(t('menu.subtitle'));
    expect(container.textContent).not.toContain('dig');
    expect(getLocale()).toBe('fr');
    menu.dispose();
  });
});

// ── New Campaign is disabled and badged "Coming soon" (#2276) ────────────────

describe('MainMenu — New Campaign disabled with a Coming soon badge (#2276)', () => {
  let container: HTMLDivElement;
  let menu: MainMenu;

  beforeEach(() => {
    setLocale('en');
    container = document.createElement('div');
    document.body.appendChild(container);
    menu = new MainMenu(container);
  });

  afterEach(() => {
    menu.dispose();
    container.remove();
    setLocale('en');
  });

  const campaignBtn = () => container.querySelector<HTMLButtonElement>('#bs-menu-new-campaign');
  const badgeOf = (b: HTMLElement | null) => b?.querySelector<HTMLElement>('.bsx-menu-badge') ?? null;

  it('stays rendered in the menu', () => {
    menu.show();
    expect(campaignBtn()).not.toBeNull();
    expect(campaignBtn()!.textContent).toContain(t('menu.new_campaign'));
  });

  it('is disabled and aria-disabled', () => {
    menu.show();
    expect(campaignBtn()!.disabled).toBe(true);
    expect(campaignBtn()!.getAttribute('aria-disabled')).toBe('true');
  });

  it('is disabled before show() is called, from construction', () => {
    expect(campaignBtn()!.disabled).toBe(true);
    expect(campaignBtn()!.getAttribute('aria-disabled')).toBe('true');
  });

  it('carries a .bsx-menu-badge inside the button with the Coming soon text', () => {
    menu.show();
    const badge = badgeOf(campaignBtn());
    expect(badge).not.toBeNull();
    expect(badge!.textContent).toBe(t('ui.menu.coming_soon'));
    expect(badge!.textContent).toBe('Coming soon');
  });

  it('badge text follows a language switch to French and back', () => {
    menu.show();
    const frPill = Array.from(container.querySelectorAll<HTMLButtonElement>('.bsx-menu-lang-pill'))
      .find((p) => p.textContent === 'FR')!;
    const enPill = Array.from(container.querySelectorAll<HTMLButtonElement>('.bsx-menu-lang-pill'))
      .find((p) => p.textContent === 'EN')!;

    frPill.click();
    expect(getLocale()).toBe('fr');
    expect(badgeOf(campaignBtn())!.textContent).toBe(t('ui.menu.coming_soon'));
    expect(badgeOf(campaignBtn())!.textContent).toBe('Bientôt disponible');
    // still disabled after the re-render
    expect(campaignBtn()!.disabled).toBe(true);

    enPill.click();
    expect(badgeOf(campaignBtn())!.textContent).toBe('Coming soon');
  });

  it('badge shows French text when constructed under the fr locale', () => {
    menu.dispose();
    setLocale('fr');
    menu = new MainMenu(container);
    menu.show();
    expect(badgeOf(campaignBtn())!.textContent).toBe('Bientôt disponible');
  });

  it('refreshLocale() keeps the badge and the disabled state', () => {
    menu.show();
    menu.refreshLocale();
    expect(badgeOf(campaignBtn())).not.toBeNull();
    expect(campaignBtn()!.disabled).toBe(true);
  });

  it('click() never invokes the onNewCampaign callback', () => {
    const cb = vi.fn();
    menu.setOnNewCampaign(cb);
    menu.show();
    campaignBtn()!.click();
    expect(cb).not.toHaveBeenCalled();
  });

  it('a dispatched click event never invokes the callback', () => {
    const cb = vi.fn();
    menu.setOnNewCampaign(cb);
    menu.show();
    campaignBtn()!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(cb).not.toHaveBeenCalled();
  });

  it('clicking the badge itself never invokes the callback', () => {
    const cb = vi.fn();
    menu.setOnNewCampaign(cb);
    menu.show();
    const badge = badgeOf(campaignBtn());
    expect(badge).not.toBeNull();
    badge!.click();
    badge!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(cb).not.toHaveBeenCalled();
  });

  it('a callback registered after show() or re-registered is still never invoked', () => {
    menu.show();
    const first = vi.fn();
    const second = vi.fn();
    menu.setOnNewCampaign(first);
    menu.setOnNewCampaign(second);
    campaignBtn()!.click();
    expect(first).not.toHaveBeenCalled();
    expect(second).not.toHaveBeenCalled();
  });

  it('Sandbox still invokes its callback, is enabled and has no badge', () => {
    const cb = vi.fn();
    menu.setOnSandbox(cb);
    menu.show();
    const btn = container.querySelector<HTMLButtonElement>('#bs-menu-sandbox')!;
    expect(btn.disabled).toBe(false);
    expect(btn.getAttribute('aria-disabled')).not.toBe('true');
    expect(badgeOf(btn)).toBeNull();
    btn.click();
    expect(cb).toHaveBeenCalledOnce();
  });

  it('Tutorial still invokes its callback, is enabled and has no badge', () => {
    const cb = vi.fn();
    menu.setOnTutorial(cb);
    menu.show();
    const btn = container.querySelector<HTMLButtonElement>('#bs-menu-tutorial')!;
    expect(btn.disabled).toBe(false);
    expect(btn.getAttribute('aria-disabled')).not.toBe('true');
    expect(badgeOf(btn)).toBeNull();
    btn.click();
    expect(cb).toHaveBeenCalledOnce();
  });

  it('Load and Settings stay enabled, badge-free and clickable', () => {
    const onLoad = vi.fn();
    const onSettings = vi.fn();
    menu.setOnLoad(onLoad);
    menu.setOnSettings(onSettings);
    menu.show();
    const load = container.querySelector<HTMLButtonElement>('#bs-menu-load')!;
    const settings = Array.from(container.querySelectorAll<HTMLButtonElement>('button'))
      .find((b) => b.textContent?.includes(t('menu.settings')))!;
    for (const b of [load, settings]) {
      expect(b.disabled).toBe(false);
      expect(badgeOf(b)).toBeNull();
    }
    load.click();
    settings.click();
    expect(onLoad).toHaveBeenCalledOnce();
    expect(onSettings).toHaveBeenCalledOnce();
  });

  it('the badge is the only .bsx-menu-badge in the menu', () => {
    menu.show();
    expect(container.querySelectorAll('.bsx-menu-badge')).toHaveLength(1);
  });

  it('Continue still routes to onContinue with the most recent save (unchanged)', async () => {
    const cb = vi.fn();
    menu.setOnContinue(cb);
    menu.setBackend(fakeBackend([
      { slotId: 'slot_1', name: 'Slot 1', timestamp: 1000, version: 7, campaignSummary: '$9,000 — Day 2', levelId: 'dusty_hollow' },
    ]));
    await new Promise(r => setTimeout(r, 0));
    menu.show();
    const btn = container.querySelector<HTMLButtonElement>('#bs-menu-continue')!;
    expect(btn.disabled).toBe(false);
    btn.click();
    expect(cb).toHaveBeenCalledWith('slot_1');
  });
});
