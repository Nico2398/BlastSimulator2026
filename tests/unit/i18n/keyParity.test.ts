// BlastSimulator2026 — en.json / fr.json key parity + self-reference + value
// parity invariants (issue #492, section 1).
//
// Three independent checks over the raw locale JSON, not `t()`:
//   1. Key-set parity — en.json and fr.json declare exactly the same keys.
//      This is expected to already hold (both files are documented as
//      key-complete at 3219 keys each, after the issue #492 orphan-key
//      removal); it is pinned here as a regression guard, not a new
//      requirement.
//   2. Self-reference — no value equals its own dotted key path, the classic
//      "t() fell back to the key name" bug. Expected to already hold.
//   3. EN/FR value parity — no fr.json value is byte-identical to the
//      corresponding en.json value unless the key is on
//      LOCALE_SHARED_VALUE_ALLOWLIST (proper nouns, numeric/format-only
//      strings, endonyms, true cognates — see that file's admission rules).
//      Expected to already hold: issue #457 closed this gap and the
//      allowlist is the maintained record of legitimate exceptions.
//
// All three are expected to PASS on this branch already — they lock in
// existing-good behavior so it cannot silently regress while section 1's
// glossary/wording fixes land. The RED assertions for this issue live in
// glossaryConformance.test.ts and textAccuracy.test.ts.

import { describe, it, expect } from 'vitest';
import enLocale from '../../../src/core/i18n/locales/en.json' assert { type: 'json' };
import frLocale from '../../../src/core/i18n/locales/fr.json' assert { type: 'json' };
import { LOCALE_SHARED_VALUE_ALLOWLIST } from '../../../src/core/i18n/localeSharedValuesAllowlist.js';

const en: Record<string, string> = enLocale as Record<string, string>;
const fr: Record<string, string> = frLocale as Record<string, string>;

describe('sandbox kit keys (#1891)', () => {
  it('kit keys exist in both locales with distinct translations', () => {
    for (const k of ['sandbox.field.kit', 'sandbox.kit.digger', 'sandbox.kit.full', 'sandbox.unknown_kit']) {
      expect(en[k], `en ${k}`).toBeTruthy();
      expect(fr[k], `fr ${k}`).toBeTruthy();
    }
    expect(en['sandbox.field.kit']).toBe('Starting kit');
    expect(fr['sandbox.field.kit']).toBe('Équipement de départ');
  });

  it('the old difficulty keys are removed from both locales', () => {
    const gone = ['sandbox.field.difficulty', 'sandbox.difficulty.easy', 'sandbox.difficulty.normal', 'sandbox.difficulty.hard', 'sandbox.unknown_difficulty'];
    for (const k of gone) {
      expect(k in en, `en ${k}`).toBe(false);
      expect(k in fr, `fr ${k}`).toBe(false);
    }
  });

  it('no sandbox.* player text mentions difficulty', () => {
    for (const [k, v] of Object.entries(en)) if (k.startsWith('sandbox.')) expect(v, k).not.toMatch(/difficult/i);
    for (const [k, v] of Object.entries(fr)) if (k.startsWith('sandbox.')) expect(v, k).not.toMatch(/difficult/i);
  });
});

describe('en.json / fr.json — key-set parity', () => {
  it('every key in en.json is present in fr.json', () => {
    const enKeys = Object.keys(en);
    const frKeys = new Set(Object.keys(fr));
    const missing = enKeys.filter((k) => !frKeys.has(k)).sort();
    expect(missing, `keys present in en.json but missing from fr.json:\n${missing.join('\n')}`).toEqual([]);
  });

  it('every key in fr.json is present in en.json', () => {
    const frKeys = Object.keys(fr);
    const enKeys = new Set(Object.keys(en));
    const missing = frKeys.filter((k) => !enKeys.has(k)).sort();
    expect(missing, `keys present in fr.json but missing from en.json:\n${missing.join('\n')}`).toEqual([]);
  });

  it('both locale files declare exactly the same key count, pinned to the current key-complete baseline', () => {
    // Baseline is now 4620 (up from 4608): #2145 added 12 `economy.contract.auto_*` / `ui.contracts.auto_*` keys, translated in fr.json.
    // Baseline is now 4580 (up from 4579): #2100 added `ui.blast_workshop.fire.tag_fetched`, translated in fr.json.
    // Baseline is now 4554 (up from 4552): #2082 added 2 `mining.crater_access.*` keys (no_start, too_shallow), translated in fr.json.
    // Baseline is now 4528 (up from 4521): #1957 added 7 held-detonation / rain-warning keys (including `ui.blast_workshop.preflight.held_title`), translated in fr.json. #1943: +4 wall warning keys: 4532.
    // Baseline is now 4481 (up from 4479): #2021 added 2 `ui.blast_workshop.preflight.warn_building*` keys (warn_building, warn_building_stocked), translated in fr.json.
    // Baseline is now 4239 (up from 4235): #1960 added 4 `ui.blast_workshop.footer.*` keys (est_ore_unknown, margin_unknown, survey_hint, coverage_share).
    // Baseline is now 4494 (up from 4486): #1931 added 8 `ui.contracts.market_*` / locked_tier* / buyer_badge_aria keys, all translated in fr.json.
    // Baseline is now 4461 (up from 4454): #1929 added 7 keys (economy.buyer.* names and progression.unlock.buyer.* lines), all translated in fr.json.
    // Baseline is now 4095 (up from 4087): #1808 added 8 `research.queue_*` keys, all translated in fr.json.
    // Before that, baseline was 3241 (up from 3235): the Saved Plans block in the Drill step
    // (gap G6, `blast_plan save|load` had no UI at all) added 6 new
    // `ui.blast_workshop.drill.*` keys — saved_section, save_plan, plan_name,
    // load_plan, saved_plan_summary, no_saved_plans — all translated in
    // fr.json, not carried over in English.
    // Before that, baseline was 3235 (up from 3233): the vehicle "Move Here" selection-bar
    // action (gap G4, `vehicle move <id> to:<x,z>` had no button) added 2 new
    // keys — shell.selection.move_here and shell.selection.no_move_target —
    // both translated in fr.json, not carried over in English.
    // Before that, baseline was 3233 (up from 3228): the per-hole charge controls (gap G3,
    // `charge hole:<id> …` had no button) added 5 new
    // `ui.blast_workshop.charge.*` keys — holes_section, charge_hole,
    // hole_charged, hole_uncharged, no_holes — all translated in fr.json, not
    // carried over in English.
    // Before that, baseline was 3228 (down from 3234): the sandbox setup screen collapse
    // (#504) removed 10 `sandbox.*` keys for the deleted controls and added
    // 4 new ones — sandbox.field.difficulty, sandbox.difficulty.easy,
    // sandbox.difficulty.normal, sandbox.difficulty.hard — net -6, both
    // locale files updated together.
    // Before that, baseline was 3234 (up from 3232): the survey-overlay visibility toggle
    // (#496) added 2 new keys — ui.survey.overlay_toggle_tip and
    // shortcuts.survey_overlay — both already translated in fr.json, not
    // just carried over in English.
    // Before that, baseline was 3232 (up from 3221): the loading screen redesign (#493)
    // added 11 new `loading.*` keys for the eyebrow, subtitle, briefing,
    // stage row, and tip block — eyebrow_site, eyebrow_sandbox,
    // brief.starting_cash, brief.target, brief.explosives, sandbox_subtitle,
    // stage_label, stage_meta, tip_label, tip_next, tip_next_hint — all
    // already translated in fr.json, not just carried over in English.
    // Before that, baseline was 3221 (up from 3219): merging origin/main
    // (#489/#501, the tutorial-completability fix) brought in two new keys —
    // shell.placement.outside_region and shell.placement.pick_first — both
    // already translated in fr.json, not just carried over in English.
    // Before that, baseline was 3219 (down from 3231) after 12 dead/orphaned
    // keys were removed as part of the issue #492 glossary sweep — see
    // ORPHAN_KEYS in src/core/i18n/glossary.ts. Baseline was 3244 (up from
    // 3241): #558 added shell.placement.refused_protected_ground,
    // refused_expansion_disabled and refused_too_far — the specific reasons a
    // site-claim preview can refuse a placement tile, both locales translated.
    // Baseline is now 3252 (up from 3244): #548 added the Operations panel
    // Work Queue section's 8 ui.operations.work_queue* keys (header, empty
    // state, unclaimed/unknown holder labels, the three status labels, and
    // the cancel control), both locales translated.
    // Baseline is now 3254 (up from 3252): #550 added ui.crew.task_driving_to_task
    // and ui.crew.tag_driving_task for the vehicle-gated "driving to task"
    // activity state, both locales translated.
    // Baseline is now 3253 (down from 3254): #552 retired the Fleet panel's
    // manual Haul button (hauling is self-dispatching now) and removed its
    // now-dead ui.vehicles.haul key from both locales. tutorial.stage.vehicle_haul
    // was renamed to tutorial.stage.vehicle_watch in the same change, a 1-for-1
    // swap that leaves the count unaffected.
    // Baseline is now 3254 (up from 3253): #553 added
    // ui.blast_workshop.drill.status_ordered — the ORDERED status chip for a
    // hole still in state.plannedDrillHoles, awaiting its drill_hole action —
    // both locales translated.
    // Baseline is now 3263 (up from 3254): #553's tutorial fix adds three new
    // tutorial steps (build-driving-center, train-driller, buy-drill-rig-assign;
    // train-driller's keys were removed again by #1339 -- drillers arrive licensed)
    // closing the deadlock where drill_hole's vehicle gate left the driller
    // hired but never licensed/equipped to drive a drill_rig — 9 new keys
    // (3 step text + 3 step title + 3 stage hint), both locales translated.
    // Baseline is now 3264 (up from 3263): train-driller's own stage sequence
    // jumped straight from opening the Crew panel to .bs-train-btn, but that
    // control only renders once CrewPanel's single-expansion model has the
    // driller's own row open -- an unreachable gate, not a difficulty setting.
    // tutorial.stage.expand_driller names the real intermediate click, in
    // both locales.
    // Baseline is now 3266 (up from 3264): #554 (charging is real work) added
    // ui.blast_workshop.charge.hole_ordered (the Loading… row state for a
    // charge still queued as a `charge_hole` action) and
    // ui.blast_workshop.preflight.warn_charge_loading (the Preflight modal's
    // warning when a targeted hole's charge is still loading), both locales
    // translated.
    // Baseline is now 3268 (up from 3266): #555 (ramp excavation is real
    // work) added ui.build.ramp_ordered (the ordering confirmation message
    // for a queued ramp) and ui.crew.action_dig_ramp_segment (the crew
    // panel's action label while an employee excavates a ramp segment),
    // both locales translated.
    // Baseline is now 3275 (up from 3268): #555's tutorial fix adds two new
    // tutorial steps (train-digger, buy-rock-digger-assign) closing the
    // box-cut deadlock the same way #553 closed drill-plan's -- their card
    // title/body keys (tutorial.step_traindigger[.title],
    // tutorial.step_buyrockdigger[.title]) plus three tutorial rail hint keys
    // (tutorial.stage.expand_digger, tutorial.stage.train_excavator,
    // tutorial.stage.vehicle_buy_rock_digger), both locales translated.
    // (#1339 later removed the train-digger step's keys -- drivers arrive with
    // the excavator licence.)
    // Baseline is now 3274 (down from 3275): removed the orphaned
    // ui.build.ramp_built key (#637 review) -- buildRampCommand switched to
    // ui.build.ramp_ordered when ordering a ramp became queued excavation
    // work instead of an instant carve, and nothing ever came to reference
    // ramp_built's "Ramp carved." text afterward.
    // Baseline is now 3273 (down from 3274): #618 retired the Fleet panel's
    // manual Break button (fragment_debris/boulder-breaking is self-dispatching
    // since #552, same as hauling) and removed its now-dead ui.vehicles.break
    // key from both locales.
    // Baseline is now 3283 (up from 3277): #681 added 6 new keys for the
    // build-living-quarters/set-early-policy tutorial steps
    // (tutorial.step_livingquarters/.title, tutorial.step_earlypolicy/.title,
    // tutorial.stage.build_living_quarters, tutorial.stage.policy_continuous),
    // both locales translated. Before that, #633 added 4 new
    // blast.validation.* keys (charge_loading, missing_charge, missing_delay,
    // protected_position) so ValidationError.issue in BlastPlan.ts can carry
    // translation keys instead of raw English prose, both locales translated.
    // Baseline is now 3307 (up from 3283): #795 wired the last raw-literal
    // console command guard/usage/report strings through t() — 3 console.*
    // keys (no_game_loaded, no_employees, invalid_staffed_flag) and 21
    // mining.* keys (drill_plan.usage, drill_plan.none,
    // charge.missing_explosive, charge.none_set, sequence.usage,
    // sequence.none_set, blast.report_header, blast.preview_header,
    // blast.no_drill_plan, blast_plan.usage, blast_plan.none_saved,
    // blast_plan.invalid_plan_header, blast_plan.validation_issues_header,
    // preview.usage, build_ramp.cancel_usage, weather.set_usage,
    // survey.usage, survey.unknown_method, survey.none_pending,
    // survey.ore_report_header, survey.ore_report_unavailable) — 24 new keys
    // total, both locales translated.
    // Baseline is now 3322 (up from 3307): #797 added 15 new keys covering
    // the remaining hardcoded strings in the mining, economy, policy, and
    // state console command modules — mining.drill_plan.invalid_grid,
    // mining.blast.execution_failed, mining.blast_plan.valid,
    // mining.build_ramp.invalid_length, mining.survey.invalid_coordinates,
    // mining.survey.no_surveyor, mining.survey.failed,
    // economy.contract.usage_accept, economy.contract.usage_decline,
    // economy.contract.usage_deliver, economy.contract.usage_negotiate,
    // economy.contract.usage_combined, economy.fragments.usage,
    // policy.usage, state.usage — both locales translated.
    // Baseline is now 3323 (up from 3322): #556 added 2 new ui.build.* keys
    // (ordered, under_construction_count) for the order-then-build
    // construction-site flow, both locales translated, and removed the
    // orphaned ui.build.placed key — BuildMenu.ts uses ui.build.ordered
    // instead, and nothing in src/ referenced ui.build.placed anymore.
    // Baseline is now 3328 (up from 3323): #557 added 5 new keys for the
    // evacuate-zone tutorial step and its tutorial-only blast refusal —
    // tutorial.step_evacuate(.title), tutorial.stage.sound_horn,
    // ui.blast_workshop.footer.fire_reason_zone_occupied, and
    // mining.blast.refused_zone_occupied — both locales translated.
    // Baseline is now 3357 (up from 3323, merged with #557's own +5 above):
    // #821 wired the last raw-literal console command strings in
    // corruption.ts, mafia.ts, time.ts, eventResolution.ts, tick.ts and
    // economy.ts through t() — 29 new keys total: console.insufficient_funds
    // (shared), 5 corruption.* keys, 6 mafia.* keys, 5 time.* keys,
    // 9 eventResolution.* keys (the command's own guard/usage text — event.*
    // singular is occupied by per-event content), and 3 tick.* keys.
    // economy.ts's two empty-contract-list strings reuse the pre-existing
    // ui.contracts.none/none_active keys instead of adding new ones.
    // Baseline is now 3384 (up from 3357): #861 wired i18n keys for the
    // campaign.ts/sandbox.ts/world.ts/siteExpansion.ts console command
    // modules — 26 module-local keys + 1 shared console.staffed_suffix key,
    // both locales translated.
    // Baseline is now 3391 (up from 3384): #862 reshaped MafiaActions.ts's
    // MafiaActionResult from a hardcoded `message: string` to
    // `outcomeKey`/`outcomeParams`, wired through mafia.ts's 3 call sites via
    // t(). 7 new mafia.* keys — target_not_found, accident_success,
    // accident_failed, frame_started, frame_no_ready, frame_success,
    // frame_detected — both locales translated.
    // Baseline is now 3422 (up from 3391): #883 wired the last raw-literal
    // console command strings in src/console/commands/employees.ts through
    // t() — 31 new employees.* keys covering hire/raise/fire usage and
    // success, the shared employee_not_found rejection (4 call sites),
    // assign_skill's dead-employee and success messages, dispatch's
    // not_available/injured/in_training/target_unqualified/no_skill_holder/
    // no_eligible/success messages, train's no_school/building_no_teach/
    // no_building_on_site/already_master/insufficient_funds/success
    // messages, cancel's not_cancellable/action_not_found/refund_suffix/
    // success messages, and the default-subcommand usage string — both
    // locales translated. employees.ts's hire guard reuses the pre-existing
    // console.insufficient_funds key, already covered by
    // insufficient-funds-guards.test.ts, so no new key was needed there.
    // Baseline is now 3428 (up from 3422): #885 adds 6 new mafia.status_*
    // keys (status_unlocked_yes, status_unlocked_no, status_exposure,
    // status_smuggling_active, status_smuggling_inactive,
    // status_pending_frames) so mafia.ts's 'status' case can route through
    // t() instead of building its output from hardcoded English literals,
    // both locales translated.
    // Baseline is now 3464 (up from 3428): #887 wired the last raw-literal
    // console command strings in src/console/commands/entities.ts (17 new
    // entities.* keys) and src/console/commands/vehicle.ts (19 new vehicle.*
    // keys) through t() — both locales translated. entities.ts's build
    // destroy/upgrade/move and vehicle.ts's vehicle buy reuse the
    // pre-existing shared console.insufficient_funds key; vehicle.ts's
    // top-level guard was switched from a hand-rolled literal to
    // requireGame(ctx), reusing console.no_game_loaded — no new keys needed
    // for either reuse.
    // Baseline is now 3465 (up from 3464): #715 adds one new key,
    // ui.fleet.walking_to_board -- the Fleet panel's own driver-assign
    // picker used to filter eligibility on vehicle.driverId alone, which
    // stays null for a driver's whole walk to the vehicle, so a vehicle
    // someone had already claimed still fell through to the "pick a driver"
    // picker (and, once that picker's own eligibility check was fixed to
    // exclude them, to a misleading "nobody is licensed" warning). A
    // dedicated pending-driver row needed its own translated string; both
    // locales translated.
    // Baseline is now 3466 (up from 3465): #788 point 3 moved the ramp
    // length bound (finite/positive + MAX_RAMP_LENGTH) from
    // buildRampCommand into core's validateRampOrder so every caller of
    // buildRamp gets it, not just the console command. validateRampOrder
    // now returns a translation key (messageKey/messageParams) alongside
    // its plain-English message fallback, mirroring BlastPlan.ts's
    // ValidationError.issue pattern (#633) — the console command translates
    // via t() so the length-bound guard stays locale-sensitive exactly as
    // #797 required, even though the check itself now lives in core. 1 new
    // key — mining.build_ramp.too_long (the MAX_RAMP_LENGTH rejection,
    // previously an untranslated literal built inline in the console
    // command) — both locales translated; the pre-existing
    // mining.build_ramp.invalid_length key is unchanged.
    // Baseline is now 3468 (up from 3466): #905 adds the toggle-survey-overlay
    // tutorial step, inserted after 'survey' -- 2 new keys,
    // tutorial.step_overlaytoggle.title and tutorial.step_overlaytoggle, both
    // locales translated.
    // Baseline is now 3467 (down from 3468, 2026-09-01): #921 removes the
    // player-facing vehicle driver assign/unassign controls -- drops
    // ui.fleet.assign and ui.fleet.unassign (2 keys), adds
    // ui.fleet.unmanned (1 key) for the display-only "nobody currently
    // driving" state. Net -1, both locales.
    // Baseline is now 3466 (down from 3467, 2026-09-01): #921 code review
    // follow-up removes tutorial.stage.vehicle_assign -- its only hintKey
    // reference (the assign-click sub-stage of the vehicle-buy-assign
    // tutorial stage) was deleted along with the assign control itself, so
    // the key was orphaned. Both locales.
    // Baseline is now 3467 (up from 3466, 2026-09-01): #926 landed
    // concurrently on a separate branch, off the pre-#921 3468 baseline, and
    // is merged in here -- adds an intermediate 'sequence' tutorial stage
    // letting the player open the Blast Workshop's Sequence tab themselves
    // when the panel's own auto-advance hasn't gotten there yet -- 1 new
    // key, tutorial.stage.open_sequence_tab, both locales translated. Net
    // effect of #921 + #926 together: 3468 -2 +1 = 3467.
    // Baseline is now 3470 (up from 3467): #923 removes the standalone
    // 'time-speed' tutorial step's copy (tutorial.step1, tutorial.step1.title,
    // tutorial.stage.speed -- 3 keys) and replaces it with the
    // speed-up-for-dig/speed-normal-after-dig pair taught inside the box-cut
    // ramp-dig wait instead (tutorial.step_speedupdig(.title),
    // tutorial.step_speednormalafterdig(.title), tutorial.stage.speed_up_dig,
    // tutorial.stage.speed_normal_after_dig -- 6 keys). Net +3, both locales.
    // Baseline is now 3461 (down from 3470): #928 removes the hunger and
    // breakNeed employee needs, keeping only fatigue -- drops 9 keys with
    // no replacement (ui.crew.need_hunger, ui.crew.need_break,
    // ui.policy.hunger, need.breakNeed, need.hunger,
    // event.employee_collapsed.breakNeed.desc,
    // event.employee_collapsed.hunger.desc,
    // event.need_warning.breakNeed.desc, event.need_warning.hunger.desc).
    // Several other keys keep their names but had hunger/breakNeed prose
    // stripped from their values (e.g. ui.policy.note_shift_8h,
    // tutorial.step19) -- those are edits, not removals, and don't affect
    // the count. Net -9, both locales.
    // Baseline is now 3501 (up from 3495): #1101 adds 6 mount.* keys —
    // mount.alight_failed, mount.employee_not_found, mount.too_far_to_board,
    // mount.vehicle_full, mount.vehicle_no_driver, mount.vehicle_not_found —
    // both locales translated.
    // Update this baseline only alongside a deliberate key addition/removal,
    // not silently.
    // Baseline is now 3464 (up from 3461): #947 adds 3 keys for the zone-clear
    // driver gate (ui.blast_workshop.fire.tag_stranded,
    // ui.blast_workshop.fire.check_zone_occupied_stranded,
    // vehicle.move_no_driver), both locales.
    // Baseline is now 3475 (up from 3464): #959 adds 11 keys for the
    // sell-ore tutorial step and the closing sequence's per-defeat-reason
    // copy — tutorial.step_sellore + tutorial.step_sellore.title,
    // tutorial.stage.sell_ore, and tutorial.defeat.{bankruptcy,arrest,
    // ecological_shutdown,worker_revolt}.{title,text} (4 reasons x 2 fields
    // = 8), both locales.
    // Baseline is now 3476 (up from 3475): #1008 adds 1 key,
    // shell.placement.refused_uneven_ground, for the flat-footprint
    // placement refusal message, both locales.
    // Baseline is now 3484 (up from 3476): #1009 adds 8 keys for the
    // ground-levelling order feature — ui.crew.action_level_ground,
    // ui.build.level_ground, ui.build.level_ground_ordered,
    // ui.build.level_ground_instruction, mining.level_ground.cancel_usage,
    // mining.level_ground.invalid_area, mining.level_ground.too_large,
    // mining.level_ground.refused_building_overlap — both locales translated.
    // Baseline is now 3485 (up from 3484): #1009's review-fix pass adds 1 key,
    // mining.level_ground.already_flat, for the already-flat order-completion
    // message, both locales.
    // Baseline is now 3494 (up from 3485): #1014's skeleton phase adds 9 keys
    // for the tutorial waiting-state card — tutorial.waiting_chip,
    // tutorial.waiting_tooltip, and tutorial.waiting.{building,drilling,
    // charging,surveying,excavating,hauling,delivering} — both locales.
    // Baseline is now 3488 (down from 3494): #1015's skeleton phase removes
    // the 6 keys the speed-up-for-dig/speed-normal-after-dig steps used —
    // tutorial.step_speedupdig(.title), tutorial.step_speednormalafterdig(.title),
    // tutorial.stage.speed_up_dig, tutorial.stage.speed_normal_after_dig —
    // both locales.
    // Baseline is now 3495 (up from 3488): #1061 adds 7 keys for blocked-order
    // notifications — notification.title.order_blocked,
    // notification.order_blocked_no_employee, notification.order_blocked_no_staff,
    // notification.order_blocked_no_vehicle, notification.order_blocked_no_driver,
    // notification.pip.blocked_orders_label, notification.pip.blocked_orders_tip —
    // both locales translated.
    // Baseline is now 3500 (up from 3495): #1103's review-fix pass adds 5 keys
    // for MoveTo.ts's error strings — move_to.employee_not_found,
    // move_to.vehicle_not_found, move_to.vehicle_unavailable,
    // move_to.no_route_to_vehicle, move_to.no_route_available — both locales.
    // Baseline is now 3506 (up from 3500): merging main brings #1101's 6 keys
    // for Mount.ts's error strings — mount.alight_failed,
    // mount.employee_not_found, mount.too_far_to_board, mount.vehicle_full,
    // mount.vehicle_no_driver, mount.vehicle_not_found — both locales.
    // Baseline is now 3510 (up from 3506): #1091's review-fix pass adds 4 keys
    // for haul/break claim-failure strings — haul.no_action_queued,
    // haul.claim_failed, break.no_action_queued, break.claim_failed —
    // both locales.
    // Baseline is now 3514 (up from 3510): #1092 phase 6 nets +4. Out go the
    // 5 keys of the deleted assign/move subcommands — vehicle.assign_usage,
    // vehicle.assign_success, vehicle.move_usage, vehicle.move_success,
    // vehicle.move_no_driver. In come 4 for the console `reposition` command
    // — vehicle.reposition_usage, vehicle.reposition_reserved,
    // vehicle.reposition_no_driver, vehicle.reposition_success — and 5 for
    // the Fleet panel's Reposition control — ui.fleet.reposition,
    // ui.fleet.reposition_hint, ui.fleet.reposition_busy,
    // ui.fleet.reposition_pick_target, ui.fleet.reposition_pick_instruction —
    // both locales.
    // Baseline is now 3509 (down from 3514): #1138 refactor removes the 5
    // orphaned vehicle_state.* keys (idle/moving/working/waiting/broken) —
    // their last call sites migrated to describeStatus() — both locales.
    // Baseline is now 3510 (up from 3509): #1144 review-fix pass adds
    // mining.level_ground.ordered — the order-confirmation message's voxel
    // estimate and cost now go through i18n instead of a hardcoded template
    // literal — both locales.
    // Baseline is now 3512 (up from 3510): #1152 adds
    // mining.build_ramp.slope_too_steep (validateRampOrder's new slope-cap
    // rejection) and ui.build.ramp_needs_length (the ramp tool's ghost-preview
    // hint) — both locales.
    // Baseline is now 3514 (up from 3512): #1181 adds
    // world.terrain_version_mismatch (the save-load refusal when a save's
    // embedded terrain generator version doesn't match this build's) and
    // world.terrain_save_corrupt (the save-load refusal when a save's
    // embedded terrain data is corrupt) — both locales.
    // Baseline is now 3513 (down from 3514): #1210 removes
    // ui.build.ramp_needs_length (confirmed unused anywhere in the
    // codebase) as part of the box-cut ramp fix — both locales, parity
    // preserved.
    // Baseline is now 3520 (up from 3513): #1202 adds the building case of
    // the occupancy model's refusals — mount.building_not_found,
    // mount.not_on_foot, mount.too_far_to_enter,
    // mount.building_takes_no_people, mount.not_inside,
    // move_to.building_not_found and move_to.alight_first — both locales.
    // Baseline is now 3524 (up from 3520): #1203 adds the training walk-in's
    // occupancy refusal and UI strings — employees.train_school_full,
    // ui.crew.training_walking, ui.crew.training_school_full and
    // ui.crew.task_training — both locales.
    // Baseline is now 3526 (up from 3524): #1205 adds building.occupancy
    // (the "<inside>/<capacity>" billboard label and HoverTag/SelectionBar
    // text) and shell.selection.building_occupants (the SelectionBar's
    // "Inside: <names>" occupant listing) — both locales translated.
    // Baseline is now 3530 (up from 3526): #1206 adds the `debug occupancy`
    // console command's status output and the agent_occupancy new_game/
    // sandbox flag's strings — both locales translated.
    // Baseline is now 3531 (up from 3530): #1226 adds world.invalid_size,
    // the refusal message for newGameCommand's `size` validation — both
    // locales translated.
    // Baseline is now 3532 (up from 3531): #1231 adds
    // notification.order_blocked_target_unreachable, the blocked-order
    // message for a debris/hauling target sitting outside ground crew's
    // climb-reachable region — both locales translated.
    // #1208 adds 6 net keys (jam options, widen results, banner): 3546.
    // #1302 adds 2 keys (debris_out_of_reach summary pip): 3548.
    // #1313 adds 1 key (tick.level_ended): 3549.
    // #1420 adds 1 key (blast.overlay.delay_ms hole delay label): 3550.
    // #1314 adds 5 keys (site-map return, Resume, restart confirm): 3555.
    // #1315 adds 1 key (saveload.load_refused): 3556.
    // #1320 adds 3 keys (ui.level_end.campaign_complete.headline, ui.level_end.campaign_complete.body, campaign.status_complete): 3559.
    // Baseline is now 3528 (down from 3532): #1207 flips
    // AGENT_OCCUPANCY_ENABLED_DEFAULT to true and deletes the flag along
    // with the now-dead `debug occupancy` console command — drops 4 keys
    // with no replacement (console.debug_usage, console.debug_occupancy_on,
    // console.debug_occupancy_off, console.invalid_agent_occupancy_flag),
    // both locales.
    expect(Object.keys(en).length).toBe(Object.keys(fr).length);
    // #1342: +2 keys (mining.blast_plan.loaded, mining.blast_plan.load_nothing_new), both locales.
    // #1343: +1 key (village vibration), both locales.
    // #1329: +1 key (tutorial.stage.earn_profit), both locales.
    // #1400: -3 keys (shell.selection.haul, shell.selection.unassign, shell.selection.no_haul_target), both locales.
    // #1346: +2 keys (mining.blast.cancelled_drill_orders, ui.blast_workshop.preflight.warn_undrilled), both locales: 3576.
    // #1337: +1 key (tutorial.stage.open_fire_tab), both locales: 3577.
    // #1348: +3 keys (ui.blast_workshop.report.wet_holes_fizzled, ui.blast_workshop.report.wet_holes_ok, mining.blast.wet_holes), both locales: 3580.
    // #1421: worker_revolt tip key replaced by 3 cause keys (net +2): 3582.
    // #1351: +1 key (mining.tubing.install_usage), both locales: 3583.
    // #1396: +1 key (shell.placement.refused_occupied), both locales: 3584.
    // #1399: +3 keys (demolish confirm title/body/loses_explosives), both locales: 3587.
    // #1357: +1 key (mining.charge.explosive_not_available), both locales: 3588.
    // #1359: +4 keys (mining.drill_plan.refused_footprint, mining.drill_plan.grid_skipped, mining.drill_plan.grid_all_blocked, ui.blast_workshop.drill.grid_skipped_preview), both locales: 3592.
    // #1366: +2 keys (economy.negotiation.already_negotiated, ui.contracts.negotiate_used), both locales: 3594.
    // #1366 refactor: +1 key (economy.negotiation.not_found), both locales: 3595.
    // #1361: +2 keys (mining.charge.column_exceeds_hole, ui.blast_workshop.charge.too_much_for_hole), both locales: 3597.
    // #1368: +1 key (ui.contracts.deliver_failed), both locales: 3598.
    // #1368 review fixes: +5 keys total in latest commit, both locales: 3603 (merged with origin/main).
    // #1369: +2 keys (notification.order_blocked_no_warehouse, notification.order_blocked_storage_full), both locales: 3605.
    // #1408: +1 key (ui.finances.category.smuggling), both locales: 3606.
    // #1380: +2 keys (unqualified-task res0_alt, res1_alt), both locales: 3608 (merged with origin/main).
    // #1422: +3 keys (ui.crew.locate, ui.fleet.locate, ui.survey.locate), both locales: 3611 (merged with #1380).
    // #1416: +4 keys (score pill tooltips), both locales: 3615
    // #1383: +1 key (ui.crew.pay_raises), both locales: 3616
    // #1415: +7 keys (arrest warning, wellbeing/exposure pips): 3623
    // #1390: +2 keys (shell.placement.refused_ramp, shell.placement.refused_hole), both locales: 3625
    // #1394: +3 keys (secondary blast report lines, lost-explosives demolish warning), both locales: 3628
    // #1417: +16 keys (duration units, notification pips/alerts, saveload summary), both locales: 3644
    // #1397: +11 keys (localized console refusals), both locales: 3655.
    // #1397 refactor: +3 keys (vehicle.mid_haul, employees.train_already_enrolled, employees.train_injured): 3658.
    // #1386: +1 key (notification.order_blocked_no_dual_employee), both locales: 3659 (merged with #1397).
    // #1387: +11 keys (crew notifications), both locales: 3670.
    // #1424: +1 key (ui.minimap.vehicle), both locales: 3677.
    // #1328: -9 keys (set-policy/tick-advance/victory cards, 3 stage hints), +4 (free_play x2, goal_chip x2): 3672.
    // #1338: +1 key (economy.contract.none_fillable), both locales: 3673.
    // #1311: +1 key (best_note), both locales: 3674.
    // #1312: +7 keys (campaign.reset_success, replay and new-campaign confirm dialogs), both locales: 3681.
    // #1321: +1 key (ui.level_end.back_to_sandbox), both locales: 3682.
    // #1332: +5 keys (tutorial.exit*), #1333: +2 keys (tutorial auto-save slot labels), both locales: 3689.
    // #1349: +8 keys per locale (4 ui + 4 console rating cap keys): 3697.
    // #1334: +3 keys (tutorial scores/finances/needs card text), both locales: 3700.
    // #1335: -3 keys (removed contract-accept step text)
    // #1339: -2 keys (-8 train-driller/train-digger card+stage keys, +4 train-fragmenter, +2 rock_fragmenter course/skill)
    // #1375: +8 keys (operating cost/runway, vehicle_maintenance category), -1 (runway_growing): 3702.
    // #1377: +31 keys (build/fleet catalog card purpose lines, tooltips, per-hour format, capacity units): 3733.
    // #1358: +1 key (weak-explosive charge warning): 3734.
    // #1340: +4 keys (economy.negotiation.no_manager, ui.contracts.negotiate_no_manager, ui.crew.manager_effect, ui.crew.manager_effect_hint), both locales: 3738.
    // #1382: +1 key (ui.crew.injured_back_in): 3739; the unused ui.crew.tag_injured dropped: 3738.
    // #1411: +24 keys (corruption/mafia consequence notifications, investigation event, tick lines, exposure outcome chip): 3762.
    // #1392: +4 keys (demolition/upgrade order notifications and rebuilding label), both locales: 3766.
    // #1364: +1 key (ui.contracts.not_on_site, off-site contract badge), both locales: 3767.
    // #1363: +2 keys (ui.finances.operating_profit, _tip), both locales: 3753 (after #1344's -16).
    // #1344: -16 keys (detonation sequencing removed: blast.validation.missing_delay,
    // blast.overlay.delay_ms, mining.sequence.*, ui.crew.action_set_sequence,
    // ui.blast_workshop.step.sequence, ui.blast_workshop.sequence.*,
    // tutorial.stage.open_sequence_tab, tutorial.stage.auto_sequence,
    // tutorial.step7, tutorial.step7.title), both locales: 3751.
    // #1391: +7 keys (ui.build.cutoff_* placement cutoff warning), both locales: 3758.
    // #1363: +2 keys (ui.finances.operating_profit, _tip), both locales: 3760.
    // #1385: +9 keys (hiring candidate pools), both locales: 3769.
    // #1345: +14 keys (pattern-level charge settings), both locales: 3783.
    // #1367: +14 keys (contract auto-delivery, hold toggle, partial expiry), both locales: 3797.
    // #1350: +14 keys (hole water, drain), both locales: 3811.
    // #1374: +1 key (shell.topbar.objective), both locales: 3812.
    // #1388: net -4 keys (custom shift mode removed, course copy reworded), both locales: 3808.
    // #1407: +16 keys (bribe protections, Shady panel protection rows, corruption meter) and #1362: +12 keys (detonation flow), -5 (horn, zone-occupied refusal), +1 (unknown blast subcommand), both locales: 3832.
    // #1372: +5 keys (contract needs warehouse, warehouse stock lost warnings and notification), both locales: 3837.
    // #1393: net -2 keys (vehicle depot building removed, repair skill and repair order added), both locales: 3835.
    // #1401: +10 keys (vehicle upgrade command, Fleet panel upgrade button, SelectionBar upgrade_vehicle), both locales: 3845.
    // #1414: +53 keys (event effect texts, modifier chips), both locales: 3898.
    // #1524: +4 keys (licence tier gating: dealership level text, licence-level-too-low), both locales: 3902.
    // #1524 review: licence_required + licence_holders merged into one ui.fleet.licence_line, net -1: 3901.
    // #1538: +44 keys (resN_alt texts for employee_leaves/employee_injured/cancel_contract options), both locales: 3945.
    // #1530: +4 keys (spoil heap names, description, no_spoil_heap blocked notification), both locales: 3949.
    // #1568: +1 key (employees.train_school_closed)
    // #1593: +1 key (tutorial.stage.picker_cancel_tip)
    // #1632: +5 keys (waiting.training, blast_report_close, overlay_toggle, policy_apply, policy_fatigue_range), -1 (stage.blast_confirm), net +4: 3965.
    // #1645: +5 keys (charging_truck tier1..3, desc, vehicle_type), both locales.
    // #1647: +3 keys (ui.level_end.keep_playing, campaign.keep_playing_success, campaign.keep_playing_refused): 3973.
    // #1648: +3 keys (tutorial buy-charging-truck step): 3976.
    // #1662: +1 key (ui.settings.audio.credits): 3977.
    // #1675: +4 keys (rating_cap_fizzled_failure / _fizzled_partial in ui.blast_workshop.report and mining.blast): 3981.
    // #1676: depth_full + depth_surface removed, depth_metres added, net -1: 3980. #1678: +6 explosive-stock keys: 3986. #1679: +4 drill-reach keys: 3990. #1686: +10 sandbox keys: 4000. #1683: +4 survey-depth keys: 4004. #1683: +1 depth-log row key: 4005. #1685: +14 explosive-stock UI keys: 4019. #1684: +5 survey ore-row keys: 4024. #1684: +4 compact-number keys (ui.survey.compact_lt1/k/m/b): 4028. #1714: +1 order-blocked key: 4029. #1731: +2 sandbox detail depth keys: 4031. #1726: +5 training-level keys, -1 unused (train_already_qualified): 4035. #1724: +3 breakout report keys: 4038. #1752: -1 hovertag no_survey key: 4037. #1751: -1 shell.topbar.paused: 4036. #1771: +2 survey blocker keys (blocked_title, hire_surveyor): 4038. #1756: +33 inspector.* keys, -15 shell.selection.* keys: 4056. #1758: +20 inspector building status/action keys: 4076, -1 unused inspector.rebuilding: 4075. #1762: +10 employee-inspector crew keys: 4085, +1 inspector.command_failed: 4086.
    // #1808: +8 research.queue_* keys (main baseline 4097 after other merges). #1757: +10 inspector storage-contents keys: 4107. #1816: +2 protection-lingering keys: 4109. #1759: +12 ui.build.row.* / site_section keys: 4121. #1760: +19 inspector occupants/research keys: 4140. #1760 refactor: -1 unused inspector.inside key: 4139. #1765: -2 inspector.action.detail/train keys: 4137. #1830: +1 shell.placement.refused_occupied_by: 4138. #1766: +4 inspector.move_pick.* keys, -3 (inspector.no_move_target, ui.fleet.reposition_pick_*): 4139. #1768: -2 ui.build.upgrade / ui.build.demolished: 4137. #1761: +32 inspector.vehicle.* keys: 4169. #1767: -3 ui.fleet.reposition* keys: 4166. #1769: +31 inspector.fragment.* / hole.* / ramp.* keys, -3 (inspector.status_hole, status_fragment, description): 4194. #1809: +3 start-level leave-confirm keys: 4197. #1852: +4 ui.build.ramp_foot_* keys: 4201. #1810: +5 blocked-orders keys: 4206. #1820: +5 inspector money/prerequisite/wait keys: 4211. #1850: +2 ui.fleet.row_no_licensed / inspector.vehicle.speed_value_one keys: 4213. #1872: +3 union frame refusal keys: 4216. #1871: +1 logistics.insufficient_rubble: 4217. #1873: +2 union trade-off keys: 4219. #1875: +1 net in-place upgrade keys: 4220. #1891: sandbox difficulty keys (field.difficulty, difficulty.easy/normal/hard, unknown_difficulty) -5, kit keys (field.kit, kit.digger, kit.full, unknown_kit) +4: 4219. #1890: +3 union grievance keys: 4222. #1892: +5 spoil-heap-full / rubble card keys, -1 inspector.spoil_no_cap: 4226. #1893: +1 ui.event.effect_lasting: 4227. #1895: +4 explosives-in-transit keys: 4231. #1897 + #1908 merged with #1895 branch: 4235. #1936: +6 research status keys (research.status_header/no_center/task_active/task_pending/idle, inspector.research_speed): 4241. #1958: +3 keys per locale (res<i>_alt texts): 4244. #1960: +4 ui.blast_workshop.footer.* keys (est_ore_unknown, margin_unknown, survey_hint, coverage_share): 4248. #1921: +33 permit.* keys and ui.finances.category.permits: 4281. #1966: +5 delivery-wait day/hour and charge_awaiting_delivery keys: 4286. #1924: +14 permit panel keys (ui.permit.*, permit.* refusal/target texts): 4300. #1923: +6 permit limit keys: 4292. Merged with main: 4306. #1938: +5 ramp grade/tiers and ramp-too-steep keys: 4311. Merged with main (#1925 branch): 4311. #1925: +7 workshop permit keys: 4318. #1970: +2 contracts _count keys, -2 unused ui.contracts.available/active: 4318. Merged #1927 branch with main: #1927: +22 permit event keys: 4340. #1972: +15 ui.operations.work_queue_debris_* keys: 4355. #1932: +1 key (sandbox.invalid_ore_grade): 4356. #1983: +1 ui.contracts.active_summary: 4357. #1946: +21 board keys: 4378. #1987: -4 cancel-all/confirm keys, +1 debris note: 4375. #1977: +1 ui.build.tip.score: 4376. #1993: +1 ui.contracts.active_deadline: 4377. #1939: +21 multi-leg ramp keys, +1 mining.build_ramp.ordered: 4399. #1934: +4 hole-diameter keys (drill_plan.invalid_diameter, refused_diameter and two panel keys): 4403. #1926: +25 grade-up ceremony keys: 4428. #1947: +22 vanity project keys: 4450. #2008: +13 per-reason blocked keys (blocked_phrase x6, blocked_kind x6, debris blocked_reason), -1 pip.blocked_orders_tip: 4462. #1937: +4 buried-hole keys: 4466. #2012: +2 buried blocked_phrase/blocked_kind keys: 4468. #1929: +7 buyer-tier keys: 4475. #1928: +4 vehicle tier lock keys: 4479. #2018: +2 barren overflow keys: 4481. #1930: +5 ore-market keys: 4486. #2021: +2 building-risk keys: 4488. #1931: +8 ui.contracts market strip keys: 4496. #1940: +11 ramp spiral keys: 4507. #2029: +1 flying-rock building-destroyed key: 4508. #1942: +10 ramp tool grade/readout/spiral keys: 4518. #1941: +3 wall slump keys: 4521. #1957: +7 held-detonation / rain-warning keys (incl. preflight.held_title): 4528. #1943: +4 wall warning keys: 4532. #1968: +6 preview forecast keys: 4538. #2003: +12 breakout warning / sealed ore keys: 4550. #1949: +3 shareholder summit keys (level name/desc, volcanic biome label): 4553. #2053: +1 ui.blast_workshop.footer.sealed_value key: 4554. #2052: +1 entities.build_vanity_needs_board, -3 (entities.build_vanity_locked, ui.build.vanity.locked, progression.unlock.vanity): 4552. #2045: ramp tier keys (ramp_tiers_check/_max, shell.selection.ramp_tiers/_all/_none) -5, climbable keys (ui.build.ramp_climbable/_not_climbable, shell.selection.ramp_climbable/_not_climbable) +4: 4551. Merged with main (#2082 crater-access keys +2): 4553. #2095: +6 cut-off alert keys (notification.title.cut_off, cut_off_vehicle_name, cut_off_vehicle, cut_off_employee, pip.cut_off_label, pip.cut_off_tip): 4559. #2045 flush ramp ends: -3 foot-miss keys (ui.build.ramp_foot_miss/_above/_below): 4556. #2045 ramp repair: +9 keys (mining.repair_ramp.* x6, inspector.ramp.repair/_short_funds/_in_progress, inspector.action.repair): 4566. One-way ramps: +12 keys (mining.ramp_flow.usage/not_found/set_both/set_down/set_up, inspector.ramp.traffic/_both/_down/_up/_switch/_hint, inspector.action.traffic): 4578. #2099: +7 grouped blocked-order toast keys (notification.order_blocked_group_*): 4585. #2102: +1 ui.finances.category.events: 4586. #2100: +1 ui.blast_workshop.fire.tag_fetched: 4587. #2118: +1 sandbox.detail.stock: 4588. Contract accept wins:true: +1 economy.contract.none_winning: 4589. Tutorial explosive warehouse + stock steps: +6 keys (tutorial.step_explosivewarehouse(.title), step_stockexplosives(.title), stage.build_explosive_warehouse, stage.stock_buy): 4595. #2138: +13 building role keys: 4608. #2143: -9 delivery-wait keys, +5 pay-on-fill keys: 4604. #2149: +3 charge tubing _one plural keys: 4607. #2158: +48 loading quip and tip keys: 4655. #2145: +12 auto-contract keys: 4667. Access-ramp offer: +10 keys: 4677. Merged with main: 4683. #2155: -4 awaiting-funds keys: 4679. #2159: +8 filter/sort bar keys: 4687. #2153: -30 explosive-stock and secondary-blast keys, +1 mining.buy.explosive_at_loading: 4658. #2154: -18 explosive warehouse keys: 4640. #2160: +12 hiring filter keys: 4652. #2161: +24 crew and fleet filter keys: 4676. #2162: +11 ledger and survey filter keys: 4687. #2163: +8 ui.explain.* keys: 4695. #2164: +2 candidate sheet keys: 4697. #2172: +22 star, difficulty and level-end stat explanation keys: 4719. #2170: +30 ui.explain.* panel explanation keys: 4749. #2166: +3 keys (ok_wet_resistant, check_wet_resistant, permit.preview.consequence): 4752. #2169: +28 ui.hud_explain.* keys, -1 shell.topbar.board_tip: 4779. #2171: +14 building explanation keys (ui.build.row.title, ui.explain.building_*): 4793. #2167: +1 permit.preview.kg_warning key: 4794. #2168: +14 ui.explain.* workshop and report explanation keys: 4808. #2197: +2 breaks-nothing warning keys, -1 charge.too_weak_for_rock: 4809. #2200: +17 energy heatmap keys (toggle, legend, section, readout, hover text, five blast.band.* names and effects): 4826. #2201: +24 net software tier line-up keys (preview rows, explanations, shows_*, preflight forecast explanations; -2 energy rows): 4850. #2202: +13 blast report band, dud and hole-reason keys: 4863. #2202 review: +1 hole_reason_no_energy key: 4864. #2203: +7 powder factor, recommended range and card readout keys: 4871. #2204: +19 charge optimizer keys (mining.optimize.* x9, ui.blast_workshop.optimizer.* x10): 4890. Blast legibility review: +3 coarse band keys (blast.band.coarse, blast.band.coarse.effect, ui.blast_workshop.report.stat_band_coarse): 4893.
    // Blast design rework (fill-to-stemming charges, burden/staggered grid, drilling cost, permit by area): +2 permit area keys (permit.preview.area, ui.blast_workshop.drill.permit_area), +2 drill readout keys (ui.blast_workshop.drill.drill_readout, ui.finances.category.drilling), +10 burden/staggered grid keys (ui.blast_workshop.drill.mesh/burden/layout_button/layout_square/layout_staggered, mining.drill_plan.invalid_spacing/invalid_pattern, ui.explain.drill_field_burden/_mesh/_pattern), +8 fill-charge keys (ui.blast_workshop.charge.per_hole/per_hole_explain/per_metre_card/per_metre_explain/no_room_reason/pattern_line_fill, mining.charge.no_room/pattern_set_fill), -4 removed kg-stepper/holes keys (ui.blast_workshop.charge.amount/kg_range/too_much_for_hole, permit.preview.holes): 4911.
    // Same rework: +2 charge refusals (mining.charge.all_covered, mining.charge.invalid_amount): 4913.
    // Same rework: +3 standalone fragment status keys (inspector.fragment.status.on_ground/in_transit/stored): 4916.
    // #2233: +1 preflight hide-waiting key: 4917.
    // UI rework (#2241-#2243): +79 keys — crew and fleet key figures, staff coverage tiles,
    // the contract delivery outlook and timeline, and the window section labels.
    // #2267: +5 water-fix keys (ui.blast_workshop.water_fix.*): 5001.
    // #2265: +3 keys (cancel ramp, cancel all, cancel-all console report): 5004.
    // #2269: +7 keys (tube-as-drilled console and Drill step).
    // #2266: +12 keys (order inspector view, hole orders section): 5023.
    // #2277: +17 tier keys (grade names, tier labels and perks, refusal, console, notice), -7 keys of the old grades 4 and 5: 5032.
    // #2276: +1 (coming_soon badge).
    // #2278: +15 keys (ore stock lines, spoil send confirmation, console spoil, auto-sold ores line): 5049.
    // #2279: +2 keys (survey method lock refusal and card label): 5051.
    // #2287: +2 keys (meteoritic rock name, description).
    // #2286: +4 keys (long-range prospection card, note, island row, empty list): 5057.
    // #2280: +28 keys (quests, explosive tier locks, progression panel, notification): 5085.
    // #2283: Research Center and research UI removed (-55 keys), building-tier quests added (+12) on top of #2282's 5091: 5048.
    // #2285: +15 keys (travel vehicle names, quest, locks, fleet panel lines): 5063.
    // #2288: +2 keys (ramp line naming the vehicle roles that can climb the planned grade): 5065. #2291: +5 (meteorite detector): 5070.
    // #2290: +1 key (ui.crew.task_riding, passenger activity line): 5071.
    // #2318: -1 key (mining.charge.explosive_not_available, the legacy level-list refusal), both locales: 5070.
    // -1 key (game.version, unused: the version is injected at build time): 5069.
    expect(Object.keys(en).length).toBe(5069);
  });

  it('carries the weak-explosive warning key no more, and the breaks-nothing keys in both locales (#2197)', () => {
    expect('ui.blast_workshop.charge.too_weak_for_rock' in en).toBe(false);
    expect('ui.blast_workshop.charge.too_weak_for_rock' in fr).toBe(false);
    for (const key of ['ui.blast_workshop.fire.check_breakout_nothing', 'ui.blast_workshop.preflight.warn_breakout_nothing']) {
      expect(en[key], `en ${key}`).toBeTruthy();
      expect(fr[key], `fr ${key}`).toBeTruthy();
      expect(fr[key], `fr differs ${key}`).not.toBe(en[key]);
    }
  });

  it('carries none of the keys of the removed detonation-sequence feature (#1344)', () => {
    const removed = [
      'blast.validation.missing_delay',
      'blast.overlay.delay_ms',
      'mining.sequence.usage',
      'mining.sequence.none_set',
      'ui.crew.action_set_sequence',
      'ui.blast_workshop.step.sequence',
      'ui.blast_workshop.sequence.section',
      'ui.blast_workshop.sequence.auto',
      'ui.blast_workshop.sequence.delay_step',
      'ui.blast_workshop.sequence.callout',
      'ui.blast_workshop.sequence.no_holes',
      'ui.blast_workshop.sequence.row',
      'tutorial.stage.open_sequence_tab',
      'tutorial.stage.auto_sequence',
      'tutorial.step7',
      'tutorial.step7.title',
    ];
    for (const key of removed) {
      expect(key in en, `en.json still has ${key}`).toBe(false);
      expect(key in fr, `fr.json still has ${key}`).toBe(false);
    }
  });
});

describe('en.json / fr.json — no value self-references its own key', () => {
  it('no en.json value equals its own dotted key path', () => {
    const selfReferencing = Object.entries(en)
      .filter(([key, value]) => value === key)
      .map(([key]) => key)
      .sort();
    expect(
      selfReferencing,
      `en.json key(s) whose value is literally the key name (t() fallback leaked into content):\n${selfReferencing.join('\n')}`,
    ).toEqual([]);
  });

  it('no fr.json value equals its own dotted key path', () => {
    const selfReferencing = Object.entries(fr)
      .filter(([key, value]) => value === key)
      .map(([key]) => key)
      .sort();
    expect(
      selfReferencing,
      `fr.json key(s) whose value is literally the key name (t() fallback leaked into content):\n${selfReferencing.join('\n')}`,
    ).toEqual([]);
  });
});

describe('en.json / fr.json — no untranslated (byte-identical) value outside the allowlist', () => {
  /** Keys present in both locale files whose values are byte-identical. */
  function computeUntranslatedKeys(): string[] {
    const enKeys = new Set(Object.keys(en));
    const frKeys = new Set(Object.keys(fr));
    const shared = [...enKeys].filter((k) => frKeys.has(k));
    return shared.filter((k) => en[k] === fr[k]).sort();
  }

  it('every byte-identical en/fr key is on LOCALE_SHARED_VALUE_ALLOWLIST', () => {
    const untranslated = computeUntranslatedKeys();
    const allowlistSet = new Set(LOCALE_SHARED_VALUE_ALLOWLIST);
    const notAllowlisted = untranslated.filter((k) => !allowlistSet.has(k));

    expect(
      notAllowlisted,
      `${notAllowlisted.length} key(s) have byte-identical en/fr values but are not on ` +
        `LOCALE_SHARED_VALUE_ALLOWLIST — translate fr.json for these, or add them to the ` +
        `allowlist if legitimately shared (proper noun, number, symbol, endonym, true cognate):\n` +
        notAllowlisted.slice(0, 50).map((k) => `  ${k}: "${en[k]}"`).join('\n') +
        (notAllowlisted.length > 50 ? `\n  ...and ${notAllowlisted.length - 50} more` : ''),
    ).toEqual([]);
  });

  it('LOCALE_SHARED_VALUE_ALLOWLIST holds only keys that are actually still byte-identical', () => {
    const untranslatedSet = new Set(computeUntranslatedKeys());
    const staleEntries = LOCALE_SHARED_VALUE_ALLOWLIST.filter((k) => !untranslatedSet.has(k));
    expect(
      staleEntries,
      `key(s) on LOCALE_SHARED_VALUE_ALLOWLIST whose en/fr values now differ — remove from the allowlist:\n${staleEntries.join('\n')}`,
    ).toEqual([]);
  });
});

describe('inspector occupants keys (#1760)', () => {
  const keys = [
    'inspector.section.residents', 'inspector.section.trainees', 'inspector.section.courses',
    'inspector.beds', 'inspector.seats', 'inspector.resident_rest', 'inspector.housing_effect',
    'inspector.overcapacity_warning', 'inspector.no_residents', 'inspector.no_trainees', 'inspector.trainee_row',
    'inspector.walking_in', 'inspector.course_row', 'inspector.course_superseded',
  ];
  it.each(keys)('%s exists in en and fr with non-empty text', key => {
    expect(en[key], `en ${key}`).toBeTruthy();
    expect(fr[key], `fr ${key}`).toBeTruthy();
  });
});

describe('inspector fragment/hole/ramp keys (#1769)', () => {
  const keys = [
    'inspector.fragment.section.rock', 'inspector.fragment.section.location', 'inspector.fragment.mass',
    'inspector.fragment.rock', 'inspector.fragment.barren', 'inspector.fragment.on_ground',
    'inspector.fragment.in_transit', 'inspector.fragment.bound_for', 'inspector.fragment.stored',
    'inspector.fragment.status.on_ground', 'inspector.fragment.status.in_transit', 'inspector.fragment.status.stored',
    'inspector.hole.section.charge', 'inspector.hole.diameter', 'inspector.hole.state',
    'inspector.hole.state_drilled', 'inspector.hole.state_ordered', 'inspector.hole.explosive',
    'inspector.hole.charge_kg', 'inspector.hole.stemming',
    'inspector.hole.uncharged', 'inspector.hole.charge_ordered', 'inspector.hole.ground',
    'inspector.hole.ground_dry', 'inspector.hole.ground_wet', 'inspector.hole.ground_tubed',
    'inspector.hole.workshop_note',
    'inspector.ramp.width', 'inspector.ramp.depth', 'inspector.ramp.length',
    'inspector.ramp.widen', 'inspector.ramp.widen_in_progress', 'inspector.ramp.widen_short_funds',
  ];
  it.each(keys)('%s exists in en and fr with non-empty text', key => {
    expect(en[key], `en ${key}`).toBeTruthy();
    expect(fr[key], `fr ${key}`).toBeTruthy();
  });
});

describe('rubble clearance and full spoil heap keys (#1892)', () => {
  const keys = [
    'ui.contracts.stock_spoil_heaps', 'ui.contracts.rubble_pays', 'ui.contracts.rubble_costs',
    'ui.contracts.rubble_removes', 'notification.order_blocked_spoil_heap_full',
  ];
  it.each(keys)('%s exists in en and fr with non-empty, different text', key => {
    expect(en[key], `en ${key}`).toBeTruthy();
    expect(fr[key], `fr ${key}`).toBeTruthy();
    expect(fr[key], `fr differs ${key}`).not.toBe(en[key]);
  });
});
