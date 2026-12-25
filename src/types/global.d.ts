import type { probeUiActions, probeSelector } from '../ui/uiActionProbe.js';

declare global {
  /** The released version, injected by Vite (scripts/lib/app-version.ts). */
  const __APP_VERSION__: string;

  interface Window {
    __gameConsole: (cmd: string) => import('../console/ConsoleRunner.js').CommandResult;
    __gameState: () => Record<string, unknown> | null;
    __uiState: () => Record<string, unknown>;
    __cameraOrbit: (yaw?: number, pitch?: number) => void;
    __cameraFocus: (x: number, z: number, distance: number) => void;
    __cameraReset: () => void;
    __skipBlastPlayback: () => void;
    __seekBlastPlayback: (t: number) => void;
    __blastPlaybackDuration: () => number;
    /** Terrain chunks a blast queued and has not swapped in yet (#1603) — 0 once its crater is on screen. */
    __terrainRemeshPending: () => number;
    __startTutorial: () => void;
    __uiActions: () => ReturnType<typeof probeUiActions>;
    __probeSelector: (selector: string) => ReturnType<typeof probeSelector>;
    __tutorialState: () => { active: boolean; stepIndex: number; stepId: string | null; title: string; total: number; stageIndex: number; stageTotal: number; stageTarget: string | null; clockHeld: boolean };
    __resetTickAccumulator: () => void;
    __setAutoTick: (enabled: boolean) => void;
    __setTutorialClockFollowsTimer: (enabled: boolean) => void;
    __setRenderEnabled: (enabled: boolean) => void;
    __renderFrame: () => void;
    /** Settle pending work and refresh world matrices without drawing (clicks and projections need nothing more). */
    __syncScene: () => void;
    /** Landscape chunks the per-frame streamer still owes the current camera — 0 once it has converged. Harnesses check this before capturing. */
    __landscapePending: () => number;
    /** Build every landscape chunk still owed, bypassing the per-frame budget; returns how many were built. Harnesses call this before capturing. */
    __landscapeFlush: () => number;
    /** Settles when the model preload started at boot is done — see ModelLoader.preloadModels. */
    __modelsReady: () => Promise<{ loaded: number; failed: string[] }>;
    __debugGridInfo: () => Record<string, unknown>;
    __entityWorldPosition: (kind: 'building' | 'vehicle' | 'employee' | 'fragment' | 'hole' | 'order', id: number) => { x: number; z: number } | null;
    /** The entity a click at the canvas centre would select, or null for bare ground. */
    __pickAtCanvasCentre: () => { kind: string; id: number } | null;
    /** Scenario-harness hooks for the P3 in-scene placement tool — see PlacementController.paintRect for why this bypasses real pointer events. */
    __placement: {
      isArmed: () => boolean;
      /**
       * 'confirmed' is the 220ms confirm-flash window (PlacementController's
       * CONFIRM_FLASH_MS) between a successful confirm() and its scheduled
       * disarm() — isArmed() is still true throughout it, indistinguishable
       * from a fresh, correctly-staying-armed tool without this. The
       * interaction harness polls this to wait out that specific window
       * before arming a different build type, instead of racing a setTimeout
       * with a fixed frame count that cannot see it.
       */
      currentPhase: () => string;
      paintRect: (x1: number, z1: number, x2: number, z2: number) => void;
      confirm: () => void;
      cancel: () => void;
    };
    /** World tile → screen pixel, for interaction mode's real clicks on the P3 placement canvas (unlike __placement, which scenario-mode uses directly). */
    __worldToScreen: (x: number, z: number) => { px: number; py: number; onScreen: boolean; tileConfirmed: boolean; failureReason?: 'grazing-angle-cycle' } | null;
    /**
     * Preview the loading screen without running a real (multi-second,
     * main-thread-blocking) level load — the visual-testing scenario has no
     * other deterministic way to see it (#493). `kind` picks a campaign level
     * or a sandbox site; `locale` optionally renders it in the other
     * language, restored once the synchronous `show()` call returns.
     */
    __loadingScreenPreview: (kind?: 'level' | 'sandbox', locale?: 'en' | 'fr') => void;
    __loadingScreenHide: () => void;
    /** Present only with `?audioLog=1`: every sound request the game made, oldest first (capped) — read by `npm run audio:smoke`. */
    __audioLog?: import('../audio/debug/playLog.js').PlayRecord[];
    /** Present only with `?audioLog=1`: whether the engine is ready, its preload done, the context state and the assets that failed to load. */
    __audioStatus?: () => import('../audio/debug/audioDebug.js').AudioStatus;
  }
}

export {};
