# Test Cases for spm3papp → UI5 v1.136.0
Generated: 2026-03-12 02:35:44 UTC
Summary: Unit: 4 | Integration: 4 | Regression: 4 | Manual: 1 | Total: 13

> **Scope:** AIFIX issues (58) + MANUAL/TODO:Retrofit items (1) across 4 rule(s).
> **Usage:** Execute each test case after deploying the remediated application.

---
## Changes Overview

### Controller (`webapp/controller/Object.controller.js`)
- **Fragment instantiation**: `sap.ui.xmlfragment` (lines 842, 857, 1027, 1037) → `Fragment.load()` via imported `sap/ui/core/Fragment`
- **Delayed calls**: `jQuery.sap.delayedCall` (lines 848, 863, 1043) → `setTimeout` (native) or `sap/base/util/...` equivalent
- **Global variable access**: `sap.m.Label`, `sap.ui.model.Sorter`, `sap.ui.xmlfragment` (lines 988–1037) → module-imported equivalents

### Model (`webapp/model/formatter.js`, `webapp/model/models.js`)
- **Formatting API**: `sap.ui.core.Configuration.getFormatSettings().getDatePattern()` → `Formatting.getDatePattern()` via `sap/base/i18n/Formatting`
- **Object path utility**: `jQuery.sap.getObject(...)` → `ObjectPath.get(...)` via `sap/base/util/ObjectPath`

### View (`webapp/view/Object.view.xml`, `webapp/view/Worklist.view.xml`, `webapp/view/NotFound.view.xml`, `webapp/view/ObjectNotFound.view.xml`)
- **Event handlers**: 18 unambiguous event handlers missing dot-prefix notation (e.g., `onFileSizeExceed`, `onConditionInfo`, `onApproveBtnPress`) → prefixed with `.`
- **UploadCollection → UploadSet**: `sap/m/UploadCollection` and `sap/m/UploadCollectionItem` (lines 526, 535) → `sap.m.upload.UploadSet` / `sap.m.upload.UploadSetItem`
- **Table properties**: `visibleRowCount` (lines 177, 324) → `rowMode` aggregation; `showColumnVisibilityMenu` (lines 176, 323) → `ColumnMenu` in `headerMenu`
- **SimpleForm**: deprecated `minWidth` property (line 133) → alternative layout
- **MultiInput**: deprecated `valueHelpOnly` (line 139) → removed/replaced
- **Currency type bindings**: `sap.ui.model.type.Currency` global string (lines 113, 119, 268, 282, 290, 298, 306) → `core:require` with local `CurrencyType`
- **MessagePage**: `sap/m/MessagePage` (NotFound.view.xml line 6 — TODO:Retrofit manual) → `sap.m.IllustratedMessage`
- **SmartTable**: `useExportToExcel` (line 46) → `enableExport`; `dataReceived` (line 47) → `beforeRebindTable`
- **SmartFilterBar**: `considerSelectionVariants` (line 11 — remaining open issue)

### Manifest (`webapp/manifest.json`)
- `_version` must be set to `2.0.0` or higher (remaining open issue, line 2)
- `minUI5Version` must be `1.136.0` or higher (remaining open issue, line 62)

### Other (`webapp/Component.js`, `webapp/test.html`)
- **jQuery global**: `jQuery(document.body)` → imported `jQuery` via `sap/ui/thirdparty/jquery`
- **Theme**: `sap_belize` → `sap_horizon` in `test.html`

---

## Unit Tests (4)

### [UT-001] Fragment.load Replaces sap.ui.xmlfragment in Object Controller
Files: `webapp/controller/Object.controller.js`
Fix Type: copilot

**Steps:**
1. Open the app and navigate to an Object detail page that triggers fragment loading (e.g., open a condition info dialog and the approver selection dialog).
2. Open browser DevTools console and observe network requests and JS errors during fragment instantiation.
3. Confirm fragments load and render (dialog/popover appears on screen).
4. Check console for any `sap.ui.xmlfragment is deprecated` or `sap.ui.xmlfragment is not a function` errors.

**Expected:**
- All fragments (condition info, approver selection) open correctly using `Fragment.load()` API
- No console errors referencing `sap.ui.xmlfragment` or deprecated fragment instantiation
- Dialog/popover content renders identically to the pre-migration behavior
- `Fragment` module is declared in the `sap.ui.define` dependency array at line 34

---

### [UT-002] setTimeout Replaces jQuery.sap.delayedCall in Object Controller
Files: `webapp/controller/Object.controller.js`
Fix Type: copilot

**Steps:**
1. Trigger all three delayed-call code paths: the two at lines 848/863 (e.g., post-dialog-open UI update) and the one at line 1043 (e.g., post-upload action).
2. Verify the deferred behavior executes after the expected delay by observing UI state changes (e.g., button re-enable, message toast appearance).
3. Search the compiled/served controller source for the string `jQuery.sap.delayedCall` and confirm it is absent.

**Expected:**
- Deferred callbacks fire correctly with the same timing behavior as the original `jQuery.sap.delayedCall` calls
- No `jQuery.sap.delayedCall` references remain in the controller
- No console warnings about deprecated `jQuery.sap` namespace

---

### [UT-003] Formatting.getDatePattern Replaces Configuration.getFormatSettings in formatter.js
Files: `webapp/model/formatter.js`
Fix Type: copilot

**Steps:**
1. Navigate to any Object view that displays a formatted date field (e.g., document date, posting date).
2. Change the browser/OS locale or set the SAP UI5 locale parameter to a non-default locale (e.g., `?sap-language=DE`).
3. Confirm the date displayed matches the expected medium-length date pattern for the selected locale.
4. Open DevTools console and confirm no errors referencing `sap.ui.core.Configuration`, `getConfiguration`, or `getFormatSettings`.

**Expected:**
- `Formatting.getDatePattern("medium")` returns the correct locale-aware date pattern
- Dates render in the correct format for the active locale
- No deprecation warnings for `Core.getConfiguration()` or `Configuration.getFormatSettings()`
- `sap/ui/core/Configuration` is no longer listed in the `sap.ui.define` dependency array

---

### [UT-004] ObjectPath.get Replaces jQuery.sap.getObject in models.js
Files: `webapp/model/models.js`
Fix Type: copilot

**Steps:**
1. Launch the app in a SAP Fiori Launchpad (FLP) environment where `sap.ushell.Container.getUser` is available.
2. Verify the user-dependent model initializes correctly (e.g., user name or cozy/compact density is resolved).
3. Also launch the app outside FLP to confirm the fallback behavior when `sap.ushell.Container.getUser` is not present.
4. Check the console for any `jQuery.sap.getObject` deprecation warnings.

**Expected:**
- `ObjectPath.get("sap.ushell.Container.getUser")` resolves the function correctly in FLP context
- Returns `undefined` gracefully (no error) in non-FLP context, matching pre-migration behavior
- `sap/base/util/ObjectPath` is imported in the `sap.ui.define` array
- No `jQuery.sap` namespace warnings in the console

---

## Integration Tests (4)

### [IT-001] Approve and Reject Workflow — Event Handler Dot-Prefix and Fragment Loading
Files: `webapp/view/Object.view.xml`, `webapp/view/Worklist.view.xml`, `webapp/controller/Object.controller.js`
Fix Type: copilot

**Steps:**
1. Open the Worklist view and select one or more purchase order items.
2. Click the **Approve** button (bound to `.onApproveBtnPress`) — verify a confirmation dialog or direct approval action fires.
3. Click the **Reject** button (bound to `.onRejectBtnPress`) — verify a rejection dialog appears and requires a reason entry.
4. Complete the rejection with a reason and submit; verify the item status updates in the list.
5. Navigate into an Object detail page and repeat approve/reject from the Object view footer buttons (lines 617, 619).
6. Check console for any "event handler must be prefixed" lint warnings surfacing at runtime, or handler-not-found errors.

**Expected:**
- Both `.onApproveBtnPress` and `.onRejectBtnPress` resolve to controller methods without runtime errors
- Approval and rejection dialogs open and close correctly
- Item status updates correctly in both Worklist and Object views after action
- No "handler not found" or ambiguous handler runtime warnings in console

---

### [IT-002] Attachment Upload/Download Workflow — UploadCollection → UploadSet Migration
Files: `webapp/view/Object.view.xml`, `webapp/controller/Object.controller.js`
Fix Type: copilot

**Steps:**
1. Open an Object detail page that contains the attachment section.
2. Upload a new file using the upload control — observe `onBeforeUploadStarts`, `onUploadComplete` events fire (verify via console log or debug breakpoint).
3. Attempt to upload a file exceeding the size limit — verify `onFileSizeExceed` fires and shows an error message.
4. Attempt a filename exceeding the length limit — verify `onFilenameLengthExceed` fires.
5. Rename an existing attachment — verify `onFileRenamed` fires and the new name persists.
6. Download an attachment — verify `onDownloadItem` fires and the file downloads.
7. Delete an attachment — verify `onDeleteItem` fires and the item is removed from the list.
8. Terminate an in-progress upload — verify `onUploadTerminated` fires correctly.

**Expected:**
- `sap.m.upload.UploadSet` renders with all items visible, replacing `sap/m/UploadCollection`
- All eight attachment event handlers (now dot-prefixed) fire correctly and produce the expected UI feedback
- No console errors referencing deprecated `UploadCollection` or `UploadCollectionItem` modules
- File operations (upload, download, rename, delete) complete successfully

---

### [IT-003] Condition Info Dialog and Approver Selection — Fragment + Label + Sorter
Files: `webapp/view/Object.view.xml`, `webapp/controller/Object.controller.js`
Fix Type: copilot

**Steps:**
1. Open an Object detail page containing condition line items.
2. Click the condition info icon/button on multiple rows (event handler `.onConditionInfo` at lines 448, 457, 466, 475, 484) — a dialog/popover should open.
3. Verify the dialog contains labels rendered via the imported `Label` module (not global `sap.m.Label`).
4. Verify the dialog list is sorted correctly using the imported `Sorter` (not global `sap.ui.model.Sorter`).
5. Open the approver selection (`.handleApprover` at line 561) — verify the approver fragment loads via `Fragment.load()` and displays the approver list with correct sorting.
6. Close both dialogs and confirm no memory leaks (dialog instances not duplicated on re-open).

**Expected:**
- Condition info popover/dialog opens correctly for all condition rows
- Labels render with correct text via module-imported `sap.m.Label`
- List items are sorted correctly via module-imported `sap.ui.model.Sorter`
- Approver selection dialog loads and displays correctly
- No global variable access warnings (`sap.m.Label`, `sap.ui.model.Sorter`) in console

---

### [IT-004] Worklist SmartTable Export and Filter — useExportToExcel → enableExport, dataReceived → beforeRebindTable
Files: `webapp/view/Worklist.view.xml`, `webapp/manifest.json`
Fix Type: copilot + auto

**Steps:**
1. Open the Worklist view.
2. Apply a filter via the SmartFilterBar (e.g., filter by company code or document type).
3. Verify that the SmartTable refreshes/rebinds using the `beforeRebindTable` event handler (confirm via breakpoint or log that the handler fires, not `dataReceived`).
4. Click the **Export to Excel** button (now enabled via `enableExport` property).
5. Verify the export file downloads with all visible columns and filtered data.
6. Update `manifest.json` `_version` to `2.0.0` and `minUI5Version` to `1.136.0`, then reload and repeat steps 2–5.

**Expected:**
- SmartTable data loads correctly after filter application via `beforeRebindTable` event
- Export to Excel produces a valid `.xlsx` file with correct data
- No console warnings for deprecated `useExportToExcel` or `dataReceived` properties
- After manifest version update, no `no-outdated-manifest-version` or `no-legacy-ui5-version-in-manifest` linter errors

---

## Regression Tests (4)

### [RT-001] Object View Layout Regression — Table rowMode, SimpleForm, MultiInput, Currency Bindings
Files: `webapp/view/Object.view.xml`
Fix Type: copilot

**Steps:**
1. Open an Object detail page with data loaded.
2. Visually inspect the two `sap.ui.table.Table` instances (lines 177, 324): confirm row count renders correctly using the `rowMode` aggregation (replacing `visibleRowCount`) and the correct number of rows is displayed.
3. Confirm column visibility menu behavior: click a table column header and verify the column visibility menu (now via `ColumnMenu`/`headerMenu`) appears and functions correctly.
4. Inspect the `SimpleForm` (line 133): confirm the layout renders without the deprecated `minWidth` property and fields align correctly across XL/L/M/S breakpoints.
5. Interact with the `MultiInput` field (line 139): confirm value help opens via the value help icon (not driven by deprecated `valueHelpOnly`) and tokens can be added/removed.
6. Check all currency-formatted fields (lines 113, 119, 268, 282, 290, 298, 306): verify currency amounts display with correct currency symbol and decimal formatting via `core:require` CurrencyType.

**Expected:**
- Tables display the correct number of rows matching pre-migration behavior
- Column visibility menu is accessible and functional
- SimpleForm fields are properly aligned and responsive across all screen sizes
- MultiInput value help opens and tokens work correctly
- All currency fields display correct amounts and currency codes
- No console errors referencing deprecated property names

---

### [RT-002] Worklist View Layout Regression — SmartTable and SmartFilterBar Properties
Files: `webapp/view/Worklist.view.xml`
Fix Type: copilot

**Steps:**
1. Open the Worklist view on desktop (1280px+ width) and mobile (375px width).
2. Verify the SmartTable renders all expected columns with proper widths and the toolbar displays export and settings buttons.
3. Apply multiple filters using the SmartFilterBar and verify the table rebinds correctly.
4. Verify the `considerSelectionVariants` open issue (line 11) does not cause a runtime crash — note this as a known linter warning requiring separate attention.
5. Confirm the approve/reject buttons in each table row are clickable and visually styled correctly.
6. Switch between cozy and compact density modes (`?sap-ui-density=compact`) and verify the table layout adapts.

**Expected:**
- SmartTable renders identically to pre-migration state in both desktop and mobile layouts
- SmartFilterBar applies filters and the table refreshes correctly
- Export button is present and functional (`enableExport` replacing `useExportToExcel`)
- Approve/Reject row buttons are properly styled and positioned
- No visual regressions in compact vs. cozy mode

---

### [RT-003] NotFound and ObjectNotFound Views — MessagePage → IllustratedMessage Regression
Files: `webapp/view/ObjectNotFound.view.xml`, `webapp/view/NotFound.view.xml`
Fix Type: copilot (ObjectNotFound) / manual (NotFound)

**Steps:**
1. Navigate to a non-existent object URL (e.g., `/Object/INVALID_ID`) to trigger the `ObjectNotFound` view.
2. Verify the illustrated message renders with an appropriate illustration, title, and description text replacing the old `MessagePage`.
3. Navigate to a completely invalid route to trigger the `NotFound` view.
4. Verify the illustrated message renders correctly with title/description.
5. Verify any action button (e.g., "Back to Worklist") present in the old `MessagePage` is present and functional in the new `IllustratedMessage`.
6. Test on mobile viewport (375px) to confirm responsive illustration scaling.

**Expected:**
- `sap.m.IllustratedMessage` renders in place of `sap.m.MessagePage` in both views
- Title, description, and illustration are visible and correctly localized
- Action button navigates back to the Worklist correctly
- No console errors referencing deprecated `sap/m/MessagePage` module (note: NotFound.view.xml manual fix still pending)
- Responsive illustration scales correctly on mobile

---

### [RT-004] Component Initialization and Theme Regression — jQuery Import and sap_horizon Theme
Files: `webapp/Component.js`, `webapp/test.html`
Fix Type: copilot

**Steps:**
1. Launch the app via `test.html` directly (non-FLP) and observe the initial page render.
2. Verify the `sap_horizon` theme is applied: inspect body CSS classes for `sapThemeHorizon` or equivalent.
3. Compare visual appearance of key controls (buttons, tables, form fields, icons) against the expected `sap_horizon` styling.
4. Interact with density-detection logic in `Component.js` (lines 62–64): inspect that `jQuery(document.body).hasClass(...)` works correctly using the imported jQuery module.
5. Confirm the `sapUiSizeCozy` or `sapUiSizeCompact` class is correctly detected and the appropriate content density is applied to the app.
6. Open DevTools and confirm no `Uncaught ReferenceError: jQuery is not defined` errors and no `jQuery.sap` deprecation warnings.

**Expected:**
- App renders correctly with `sap_horizon` theme (no `sap_belize` remnants)
- Content density (cozy/compact) is correctly detected and applied via imported jQuery
- `jQuery` is resolved via the `sap/ui/thirdparty/jquery` import, not the global variable
- No console errors for missing or deprecated jQuery globals
- Theme switch from `sap_belize` to `sap_horizon` produces no layout breakage in key views

---

## Manual Tests (1)

### [MT-001] TODO:Retrofit — no-deprecated-api (sap/m/MessagePage)
Files: `webapp/view/NotFound.view.xml`
Fix Type: manual
Status: Requires manual fix

**Reason:**
The automated fix (copilot) was not applied to `NotFound.view.xml` because replacing `sap.m.MessagePage` with `sap.m.IllustratedMessage` requires non-trivial structural changes: the `IllustratedMessage` control uses a different aggregation model, requires an `illustrationType` attribute referencing `sap.m.IllustratedMessageType`, and may need updated i18n keys for title/description. The migration cannot be safely automated without knowledge of the specific illustration type, existing i18n text keys, and any custom action button bindings defined in the original `MessagePage`. This is classified `no-deprecated-api` for module `sap/m/MessagePage` deprecated as of version 1.112.

**Steps for Manual Fix:**
1. Locate the `TODO:Retrofit` comment in `webapp/view/NotFound.view.xml` at line 6 for `no-deprecated-api: sap/m/MessagePage`.
2. Identify the existing `MessagePage` attributes: `title`, `text`, `description`, `icon`, and any `action` aggregation buttons.
3. Replace the `<MessagePage>` element with `<m:IllustratedMessage>` (add namespace `xmlns:m="sap.m"` if not already present), mapping:
   - `title` → `title` attribute on `IllustratedMessage`
   - `text`/`description` → `description` attribute on `IllustratedMessage`
   - `icon` → `illustrationType` using an appropriate `sap.m.IllustratedMessageType` enum value (e.g., `sapIllus-PageNotFound`)
   - Action buttons → `additionalContent` aggregation using `<m:Button>` elements
4. Update the corresponding i18n bundle keys if the title/description texts differ from the `IllustratedMessage` defaults.
5. Run `ui5lint` to verify no remaining `no-deprecated-api` violations for `sap/m/MessagePage` in `NotFound.view.xml`.
6. Visually inspect the rendered `NotFound` route on desktop and mobile to confirm the illustrated message displays correctly.

**Expected:**
- Fix applied per TODO:Retrofit comment replacing `MessagePage` with `IllustratedMessage`
- Linter passes with no remaining violations for `no-deprecated-api` / `sap/m/MessagePage` in `NotFound.view.xml`
- The Not Found page displays a correctly illustrated error state with title, description, and navigation action
- Behavior preserved: navigating via the action button returns the user to the Worklist

---

## Test Execution Priority

### Critical
- **[IT-001]** Approve/Reject workflow — core business function; event handler dot-prefix fix affects primary user actions across both Worklist and Object views
- **[IT-002]** Attachment upload/download — UploadCollection → UploadSet is a breaking API replacement affecting file management functionality
- **[RT-001]** Object view layout — covers the highest concentration of deprecated property replacements (table rowMode, currency bindings, SimpleForm)

### High Priority
- **[IT-003]** Condition info dialog + approver selection — Fragment.load migration directly affects dialog rendering in approval workflow
- **[IT-004]** Worklist SmartTable export + manifest version — remaining open linter errors block compliance; export is a key user feature
- **[RT-002]** Worklist layout regression — SmartTable/SmartFilterBar property changes affect the primary entry screen
- **[MT-001]** NotFound manual retrofit — open TODO:Retrofit item that will continue to fail linting until resolved

### Medium Priority
- **[UT-001]** Fragment.load unit verification — validates the controller-level fix in isolation before integration testing
- **[UT-003]** Formatting.getDatePattern — date formatting correctness is locale-sensitive and easy to miss without targeted testing
- **[RT-003]** NotFound/ObjectNotFound view regression — user-facing error pages must render correctly after IllustratedMessage migration

### Low Priority
- **[UT-002]** setTimeout replacement for delayedCall — timing behavior is an implementation detail; functional regression is low risk
- **[UT-004]** ObjectPath.get in models.js — FLP-only code path with safe undefined fallback; low regression risk
- **[RT-004]** Component init + theme regression — sap_horizon visual changes are expected and non-functional

---

## Notes

- **UploadCollection is a breaking change**: The migration from `sap/m/UploadCollection` to `sap.m.upload.UploadSet` involves a completely different API surface (different events, item model, upload URL handling). All eight event handler bindings in `Object.view.xml` must be re-verified against the `UploadSet` event catalog — names and signatures differ and incorrect mappings will silently fail.
- **Manifest version update is a compliance blocker**: The two remaining open linter errors (`no-outdated-manifest-version`, `no-legacy-ui5-version-in-manifest`) will cause `ui5lint` to report failures on every run until `_version` is set to `≥2.0.0` and `minUI5Version` to `≥1.136.0`. This should be the first manual fix applied before any CI gate relies on the linter.
- **SmartFilterBar `considerSelectionVariants` remains open**: The open linter issue at `Worklist.view.xml:11` is not covered by the retrofit log and requires manual investigation — the replacement involves `SmartVariantManagement.setEntitySet()` and may have behavioral implications for saved variant/filter state that must be validated with business users.
- **Theme migration from sap_belize to sap_horizon introduces visual changes**: `sap_horizon` uses updated spacing, typography, color palette, and icon set. Any pixel-level or screenshot-based regression tests must have their baselines updated; custom CSS overrides targeting `sap_belize`-specific selectors must be audited.
- **`Fragment.load()` returns a Promise**: Unlike the synchronous `sap.ui.xmlfragment`, `Fragment.load()` is asynchronous. Any controller code that immediately uses the returned fragment reference after the call must be moved into the `.then()` callback to avoid `undefined` reference errors — this is the most common migration defect in the controller changes.
---

*Generated by SmartRemid pipeline · 2026-03-12 02:35:44 UTC · 14866 tokens used*