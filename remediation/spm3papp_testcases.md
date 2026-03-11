# Test Cases for spm3papp → UI5 v1.136.0
Generated: 2026-03-11 22:38:48 UTC
Summary: Unit: 4 | Integration: 4 | Regression: 4 | Manual: 2 | Total: 14

> **Scope:** AIFIX issues (53) + MANUAL/TODO:Retrofit items (8) across 6 rule(s).
> **Usage:** Execute each test case after deploying the remediated application.

---
## Changes Overview

### Controller (`webapp/controller/Object.controller.js`)
- **Fragment instantiation** (lines 842, 857, 1027, 1037): `sap.ui.xmlfragment()` → `Fragment.load()` via imported `sap/ui/core/Fragment` module
- **Delayed calls** (lines 848, 863, 1043): `jQuery.sap.delayedCall()` → `setTimeout()` (or `sap/ui/core/ResizeHandler`-safe equivalent)
- **Global sap.m.Label** (lines 988, 994, 1000, 1004): global `sap.m.Label` → module-imported `Label` from `sap/m/Label`
- **Global sap.ui.model.Sorter** (line 1010): global `sap.ui.model.Sorter` → module-imported `Sorter` from `sap/ui/model/Sorter`
- **Global sap.ui.xmlfragment** (lines 1027, 1037): replaced via `Fragment` module import

### Model (`webapp/model/formatter.js`, `webapp/model/models.js`)
- **formatter.js** (line 19): `sap.ui.getCore().getConfiguration().getFormatSettings().getDatePattern()` → `Formatting.getDatePattern()` via `sap/base/i18n/Formatting`
- **models.js** (line 16): `jQuery.sap.getObject("sap.ushell.Container.getUser")` → native property chain `sap.ushell && sap.ushell.Container && sap.ushell.Container.getUser`

### View (`webapp/view/Object.view.xml`, `Worklist.view.xml`, `ObjectNotFound.view.xml`, `NotFound.view.xml`)
- **UploadCollection → UploadSet** (lines 526, 535): `sap/m/UploadCollection` + `sap/m/UploadCollectionItem` → `sap/m/upload/UploadSet` + `sap/m/upload/UploadSetItem`
- **Event handler dot-notation** (lines 448, 457, 466, 475, 484, 526–536, 561, 617, 619; Worklist lines 62–63): all bare handler names prefixed with `.` (e.g., `onFileDeleted` → `.onFileDeleted`)
- **Table.visibleRowCount** (lines 177, 324): deprecated property → `rowMode` aggregation
- **Table.showColumnVisibilityMenu** (lines 176, 323): deprecated property → `ColumnMenu` with `headerMenu` association
- **SimpleForm.minWidth** (line 133): deprecated property removed; alternative layout recommended
- **MultiInput.valueHelpOnly** (line 139): deprecated property removed
- **SmartTable.useExportToExcel** (Worklist line 46): → `enableExport`
- **SmartTable.dataReceived** (Worklist line 47): → `beforeRebindTable` event
- **MessagePage → IllustratedMessage** (`ObjectNotFound.view.xml` line 6): automated; (`NotFound.view.xml` line 6): manual TODO
- **sap.ui.model.type.Currency globals** (lines 113, 119, 268, 282, 290, 298, 306): manual TODO

### Manifest & Other (`webapp/manifest.json`, `webapp/Component.js`, `webapp/test.html`)
- **manifest.json**: `_version` → `"2.0.0"`, `minUI5Version` → `"1.136.0"`
- **Component.js** (line 62): global `jQuery` → imported via `sap/ui/thirdparty/jquery`
- **test.html** (line 6): theme `sap_belize` → `sap_horizon`

---

## Unit Tests (4)

### [UT-001] Fragment.load Replaces sap.ui.xmlfragment in Object Controller
Files: `webapp/controller/Object.controller.js`
Fix Type: copilot

**Steps:**
1. Open the app and trigger each dialog/popover that previously called `sap.ui.xmlfragment` at lines 842, 857, 1027, and 1037 (e.g., open the Condition Info dialog, the Approver selection dialog, and any upload-related fragment dialogs).
2. In browser DevTools console, filter for warnings containing `"xmlfragment"` or `"sap.ui.xmlfragment"`.
3. Verify each fragment opens correctly and retains its prior layout and controls.
4. Check that the returned fragment Promise (from `Fragment.load()`) is correctly chained and the dialog/popover is opened in the `.then()` callback without errors.

**Expected:**
- All four fragment instantiations complete without runtime errors.
- No console warnings: `"Call to deprecated function 'xmlfragment'"`.
- Each dialog/popover renders identically to the pre-migration state.
- No `"sap.ui.xmlfragment is not a function"` or undefined reference errors appear.

---

### [UT-002] setTimeout Replaces jQuery.sap.delayedCall in Object Controller
Files: `webapp/controller/Object.controller.js`
Fix Type: copilot

**Steps:**
1. Trigger each code path in `Object.controller.js` that previously invoked `jQuery.sap.delayedCall` at lines 848, 863, and 1043 (e.g., actions that cause delayed UI updates such as post-upload refresh, post-fragment-open focus, or delayed binding refresh).
2. Monitor the browser console for deprecation warnings containing `"jQuery.sap.delayedCall"`.
3. Confirm that the delayed callback fires after the expected interval (same timing as before migration).
4. Verify that no `clearTimeout` / cancellation logic (if any existed via `jQuery.sap.clearDelayedCall`) is broken.

**Expected:**
- No `"jQuery.sap.delayedCall"` deprecation warnings in console.
- Delayed callbacks fire at the same timing as before.
- Any cancel-delay logic works correctly using the returned `timeoutId`.
- Application state after the delay (e.g., refreshed list, focused control) is identical to pre-migration behavior.

---

### [UT-003] Modular Imports Replace Global sap.m.Label and sap.ui.model.Sorter
Files: `webapp/controller/Object.controller.js`
Fix Type: copilot

**Steps:**
1. Navigate to the Object view and open any dialog that dynamically creates `sap.m.Label` instances (lines 988, 994, 1000, 1004) — such as a conditions detail dialog.
2. Verify labels render with correct text, design, and layout properties as before.
3. Trigger sorting on a table in the Object view that uses the dynamically created `Sorter` (line 1010) — e.g., sort by a column in the conditions or items table.
4. Check browser console for any `"no-globals"` lint-related runtime errors or `"sap is not defined"` exceptions.

**Expected:**
- `Label` instances created via the imported module render correctly (text, wrapping, required indicator).
- Table sorting applies correctly with the `Sorter` created from the imported module.
- No `"sap.m.Label is not defined"` or `"sap.ui.model.Sorter is not defined"` errors in console.
- No global variable access warnings for `sap.m.Label` or `sap.ui.model.Sorter`.

---

### [UT-004] Formatting.getDatePattern Replaces Core Configuration Chain in formatter.js; jQuery.sap.getObject Replaced in models.js
Files: `webapp/model/formatter.js`, `webapp/model/models.js`
Fix Type: copilot

**Steps:**
1. Load the application and navigate to any view that displays date-formatted values (e.g., PO date, delivery date on the Object view).
2. Confirm that date values are formatted using the correct locale-aware "medium" date pattern.
3. In `models.js`, verify that the user context is correctly resolved by checking that user-specific features (e.g., personalization, language-specific labels) still work after `jQuery.sap.getObject` replacement.
4. In browser DevTools console, check for deprecation warnings: `"getConfiguration"`, `"getFormatSettings"`, `"jQuery.sap.getObject"`.

**Expected:**
- Date fields display correctly formatted dates matching the system locale's "medium" pattern.
- No `"Call to deprecated function 'getConfiguration'"` or `"getFormatSettings'"` warnings.
- No `"jQuery.sap.getObject"` deprecation warning.
- `sap.ushell.Container.getUser` resolves correctly via the native property chain without throwing when running outside a Fiori Launchpad (graceful `undefined` fallback).

---

## Integration Tests (4)

### [IT-001] Object View Fragment Dialogs — End-to-End Open/Close Cycle
Files: `webapp/controller/Object.controller.js`, `webapp/view/Object.view.xml`
Fix Type: copilot

**Steps:**
1. Navigate to the Object view by selecting a purchase order/SPM item from the Worklist.
2. Click the Condition Info button (triggers handler at view line 448 / controller line 842) — confirm the conditions dialog opens.
3. Close the dialog and reopen it to confirm no fragment caching issues with `Fragment.load()`.
4. Click the Approver selection control (view line 561 / controller line 857) — confirm the approver fragment loads and renders.
5. Interact with the upload section — trigger an upload action that opens the upload-related fragment (controller lines 1027, 1037).
6. Verify all event handlers on these fragments (`.onConditionInfo`, `.handleApprover`) fire correctly on user interaction.

**Expected:**
- All four fragment dialogs open without errors and display correct content.
- Re-opening dialogs does not create duplicate DOM elements or memory leaks from multiple `Fragment.load()` calls.
- Event handlers bound in the XML fragment respond correctly to user gestures.
- No console errors referencing `sap.ui.xmlfragment` or unresolved handler names.

---

### [IT-002] UploadSet Replaces UploadCollection — Attachment Upload/Download/Delete Workflow
Files: `webapp/view/Object.view.xml`, `webapp/controller/Object.controller.js`
Fix Type: copilot

**Steps:**
1. Navigate to the Object view and locate the Attachments section (previously `sap/m/UploadCollection`, now `sap/m/upload/UploadSet`).
2. Upload a new file: click the upload button, select a file, confirm `onBeforeUploadStarts` fires (check network request headers are set correctly), and verify `onUploadComplete` triggers a list refresh.
3. Download an existing attachment by clicking its filename — confirm `onDownloadItem` fires and the file downloads.
4. Delete an attachment — confirm `onFileDeleted` fires, a confirmation dialog appears if applicable, and the item is removed from the list.
5. Verify `onUploadTerminated`, `onFileRenamed`, `onFileSizeExceed`, and `onFilenameLengthExceed` handlers are reachable by simulating edge cases (oversized file, long filename).

**Expected:**
- File upload completes successfully with the `UploadSet` API; file appears in the attachment list post-upload.
- Download opens/saves the file correctly.
- Delete removes the item and updates the model binding.
- All event handler dot-notation fixes (`.onFileDeleted`, `.onUploadComplete`, etc.) resolve to the controller methods without `"handler not found"` errors.
- No deprecation warnings for `sap/m/UploadCollection` or `sap/m/UploadCollectionItem`.

---

### [IT-003] Worklist SmartTable — Export and Data Binding with Migrated Properties
Files: `webapp/view/Worklist.view.xml`, `webapp/controller/Object.controller.js`
Fix Type: copilot

**Steps:**
1. Navigate to the Worklist view; verify the SmartTable loads and displays data correctly.
2. Click the Export button — confirm export functionality works via the migrated `enableExport` property (replacing `useExportToExcel`).
3. Trigger a table data refresh or filter change — verify `beforeRebindTable` event fires correctly (replacing deprecated `dataReceived`) and any binding customization in the handler is applied.
4. Click the "Approve" button on a row (Worklist line 62) and "Reject" button (line 63) — confirm `.onApproveBtnPress` and `.onRejectBtnPress` handlers resolve correctly with dot-notation fix.
5. Check browser console for any deprecated API warnings related to `SmartTable`.

**Expected:**
- Export to spreadsheet works identically to pre-migration behavior.
- `beforeRebindTable` handler fires and correctly customizes the binding (e.g., filters, sorters).
- Approve/Reject buttons trigger their controller handlers without `"handler not found"` errors.
- No `"useExportToExcel"` or `"dataReceived"` deprecation warnings in console.
- Table data loads correctly after rebind.

---

### [IT-004] Manifest Version & Component Bootstrap — Application Startup with Updated manifest.json
Files: `webapp/manifest.json`, `webapp/Component.js`, `webapp/test.html`
Fix Type: copilot + auto

**Steps:**
1. Open `test.html` in a browser with UI5 version ≥ 1.136 bootstrapped — confirm the app loads with the `sap_horizon` theme (no `sap_belize` stylesheet loaded).
2. Inspect the network tab: confirm `sap_horizon` CSS resources are loaded and `sap_belize` is absent.
3. Open the browser console and run `sap.ui.getCore().getManifest()` or inspect the app descriptor — confirm `_version` is `"2.0.0"` and `minUI5Version` is `"1.136.0"`.
4. Verify `Component.js` loads correctly with the imported jQuery module — confirm `sapUiSizeCozy`/`sapUiSizeCompact` detection still functions by checking the content density CSS class applied to `document.body`.
5. Navigate through Worklist → Object view → Not Found state to confirm the app router resolves all routes correctly with the updated manifest.

**Expected:**
- Application bootstraps without errors under UI5 1.136.
- `sap_horizon` theme is applied; all controls render with Horizon styling.
- Manifest `_version: "2.0.0"` and `minUI5Version: "1.136.0"` are confirmed.
- No `"jQuery is not defined"` or global jQuery access errors in `Component.js`.
- All routes resolve and views load correctly.

---

## Regression Tests (4)

### [RT-001] Object View Table Layout — rowMode, ColumnMenu, and SimpleForm Rendering
Files: `webapp/view/Object.view.xml`
Fix Type: copilot

**Steps:**
1. Navigate to the Object view and visually inspect both tables that previously used `visibleRowCount` (lines 177 and 324) — confirm the correct number of rows renders using the migrated `rowMode` aggregation.
2. Right-click or access the column header menu on both tables — confirm column visibility toggling works via the new `ColumnMenu` with `headerMenu` association (replacing `showColumnVisibilityMenu`, lines 176 and 323).
3. Inspect the `SimpleForm` section (line 133) — confirm the form layout renders correctly without `minWidth`; verify no layout overflow or collapse occurs at various viewport widths (desktop, tablet, mobile).
4. Inspect the `MultiInput` for approver selection (line 139) — confirm value help button is still visible and functional without `valueHelpOnly` property; verify the field is still read-only (`editable="false"`) and tokens display correctly.
5. Resize the browser window to test responsive behavior of the form and tables.

**Expected:**
- Tables display the same number of rows as before migration; no blank rows or clipped content.
- Column visibility menu is accessible and functional.
- `SimpleForm` renders without visual regression at all breakpoints.
- `MultiInput` shows existing tokens and value help icon remains accessible; `valueHelpRequest` handler fires on icon press.
- No JavaScript errors related to the removed deprecated properties.

---

### [RT-002] ObjectNotFound View — IllustratedMessage Rendering
Files: `webapp/view/ObjectNotFound.view.xml`
Fix Type: copilot

**Steps:**
1. Navigate to a non-existent Object route (e.g., append an invalid ID to the URL) to trigger the `ObjectNotFound` view.
2. Visually confirm the illustrated message renders with the correct illustration type, title, and description text (previously shown by `sap/m/MessagePage`).
3. Verify any navigation buttons (e.g., "Back" or "Home") within the view still function.
4. Check browser console for any remaining `"sap/m/MessagePage"` deprecation warnings.
5. Test on both desktop and mobile viewport widths to confirm responsive rendering.

**Expected:**
- `sap.m.IllustratedMessage` renders in place of `sap.m.MessagePage` with equivalent visual content.
- Title and description i18n texts (`notFoundTitle`, `notFoundText` or equivalent keys) display correctly.
- Navigation actions work as before.
- No `"Import of deprecated module 'sap/m/MessagePage'"` warning in the console.
- No visual regression at any viewport size.

---

### [RT-003] Object View — Condition Info and Approve/Reject Button Event Handlers
Files: `webapp/view/Object.view.xml`, `webapp/controller/Object.controller.js`
Fix Type: copilot

**Steps:**
1. Navigate to the Object view for a purchase order/SPM item that has condition lines.
2. Click the Condition Info icon/button for multiple condition rows (mapped to lines 448, 457, 466, 475, 484 in the view) — confirm the conditions detail popover or dialog opens each time with correct data.
3. Click the "Approve" button (view line 617) and confirm the approval workflow dialog or action is triggered; cancel and then click "Reject" (view line 619) and confirm the rejection dialog/action is triggered.
4. Verify that no `"handler not found"` or `"event handler must be prefixed"` errors appear in the console for any of the dot-notation-fixed handlers.
5. Confirm that the handlers `.onConditionInfo`, `.onApproveBtnPress`, `.onRejectBtnPress` each receive the correct `oEvent` parameter and function as before.

**Expected:**
- Condition Info popover/dialog opens for each row with the correct data context.
- Approve action triggers the correct OData call/workflow step.
- Reject action triggers the correct OData call/workflow step with a reason dialog if applicable.
- No `"no-ambiguous-event-handler"` runtime errors in the console.
- All prior functional behavior of these handlers is preserved.

---

### [RT-004] Currency Type Binding — Object View Financial Fields Display
Files: `webapp/view/Object.view.xml`
Fix Type: manual (partial — globals remain as TODO)

**Steps:**
1. Navigate to the Object view for a purchase order with multiple currency-relevant fields (lines 113, 119, 268, 282, 290, 298, 306).
2. Verify that all monetary amount fields display with correct currency symbol, decimal places, and sign formatting for at least two different currencies (e.g., USD and EUR).
3. Change the system locale (if possible in the test environment) and confirm currency formatting adapts.
4. Check the browser console for any `"sap.ui.model.type.Currency is not defined"` runtime errors (noting that the no-globals issue is a linter concern but may also cause runtime issues if the global is unavailable).
5. Compare displayed values against expected values from the backend OData service.

**Expected:**
- All currency fields render correct values with proper currency formatting.
- No runtime `ReferenceError` for `sap.ui.model.type.Currency` (global still resolves at runtime even if lint warns; post-manual-fix it will use the imported module).
- Currency formatting is locale-aware and consistent across all amount fields.
- No visual regression in the financial data section of the Object view.

---

## Manual Tests (2)

### [MT-001] TODO:Retrofit — no-deprecated-api (sap/m/MessagePage in NotFound.view.xml)
Files: `webapp/view/NotFound.view.xml`
Fix Type: manual
Status: Requires manual fix

**Reason:**
The automated fix for `ObjectNotFound.view.xml` (line 6) was applied by Copilot, but `NotFound.view.xml` (line 6) was marked `fix: manual` and only received a commented-out placeholder. The `sap/m/MessagePage` → `sap/m/IllustratedMessage` migration requires careful mapping of `title`, `text`, `description`, `icon`, and any custom content aggregations to `IllustratedMessage` equivalents (`illustrationType`, `title`, `description`, `additionalContent`). Automated replacement risks losing content or producing invalid XML without human review of the specific binding expressions and i18n keys used.

**Steps for Manual Fix:**
1. Locate TODO:Retrofit comment in `webapp/view/NotFound.view.xml` at line 6 for `no-deprecated-api: sap/m/MessagePage`.
2. Replace `<MessagePage ...>` with `<im:IllustratedMessage xmlns:im="sap.m.upload" ...>` — use the correct namespace `xmlns:im="sap.m"` and element `<m:IllustratedMessage>`.
3. Map properties: `title` → `title`, `text`/`description` → `description`, `icon` (if set) → `illustrationType` using an appropriate `sap.m.IllustratedMessageType` enum value.
4. Move any child `<customContent>` or `<actions>` aggregation items into the `additionalContent` aggregation of `IllustratedMessage`.
5. Remove the XML namespace import for `sap/m/MessagePage` from the view's namespace declarations.
6. Run `ui5lint` to verify no remaining `no-deprecated-api` violations for `sap/m/MessagePage` in this file.

**Expected:**
- Fix applied per TODO:Retrofit comment.
- `sap.m.IllustratedMessage` renders in the Not Found scenario with equivalent title and description text.
- Linter passes with no remaining violations for `no-deprecated-api` (sap/m/MessagePage) in `NotFound.view.xml`.
- Behavior preserved: Not Found route displays a user-friendly illustrated error page.

---

### [MT-002] TODO:Retrofit — no-globals (sap.ui.model.type.Currency in Object.view.xml)
Files: `webapp/view/Object.view.xml`
Fix Type: manual
Status: Requires manual fix

**Reason:**
Seven occurrences of `sap.ui.model.type.Currency` accessed as a global variable in XML view binding expressions (lines 113, 119, 268, 282, 290, 298, 306) require manual intervention. In XML views, resolving this requires either adding a `core:require` statement to import `sap/ui/model/type/Currency` as a local name, or using the module's string-based type reference in bindings. The automated fixer cannot safely restructure XML binding expressions with inline type declarations without risking malformed binding syntax, hence the `fix: manual` designation.

**Steps for Manual Fix:**
1. Locate TODO:Retrofit comments in `webapp/view/Object.view.xml` at lines 113, 119, 268, 282, 290, 298, and 306 for `no-globals: sap.ui.model.type.Currency`.
2. Add a `core:require` block at the top of the view (within the root element) to import the Currency type:
   ```xml
   <mvc:View
     core:require="{Currency: 'sap/ui/model/type/Currency'}"
     xmlns:core="sap.ui.core"
     ...>
   ```
3. Replace each inline `type="sap.ui.model.type.Currency"` binding expression with `type="Currency"` referencing the locally required module name.
4. Verify that `formatOptions` and `constraints` on each Currency binding are preserved exactly as before.
5. Run `ui5lint` to verify no remaining `no-globals` violations for `sap.ui.model.type.Currency` in `Object.view.xml`.

**Expected:**
- Fix applied per TODO:Retrofit comment for all 7 occurrences.
- Linter passes with no remaining `no-globals` violations for `sap.ui.model.type.Currency` in `Object.view.xml`.
- All currency-formatted amount fields continue to display correct values with proper formatting.
- No runtime errors introduced by the `core:require` binding syntax change.

---

## Test Execution Priority

### Critical
| Test | Reason |
|------|--------|
| **IT-004** | Manifest version and bootstrap — app won't load correctly if `manifest.json` has parse errors (linter currently reports JSON error); must be fixed and verified first |
| **IT-001** | Fragment dialogs are core UX for approvals; `Fragment.load()` migration is the highest-impact controller change |
| **IT-002** | Upload/download/delete workflow is a primary business function; `UploadSet` is a breaking API replacement |

### High Priority
| Test | Reason |
|------|--------|
| **IT-003** | Worklist is the app entry point; SmartTable export and event handler fixes affect all users |
| **RT-003** | Approve/Reject handlers are core business workflow actions |
| **MT-002** | Seven occurrences of global Currency type affect all financial data display; runtime risk even if linter-only today |

### Medium Priority
| Test | Reason |
|------|--------|
| **RT-001** | Table layout regression could affect usability but not correctness |
| **RT-004** | Currency display correctness is important but currently still resolves at runtime via global |
| **UT-001** | Validates Fragment.load() unit behavior in isolation |
| **UT-004** | Formatter and model changes are isolated but affect date/user display across the app |

### Low Priority
| Test | Reason |
|------|--------|
| **UT-002** | `setTimeout` replacement is low-risk; timing behavior is unlikely to regress |
| **UT-003** | Module imports for Label/Sorter are straightforward replacements |
| **RT-002** | `ObjectNotFound` is an edge case view; copilot fix is well-defined |
| **MT-001** | `NotFound.view.xml` is an edge case; app remains functional without this fix |

---

## Notes

- **manifest.json parse error is a blocker**: The post-fix linter reports a JSON parse error in `manifest.json` at line 2, column 5. This must be resolved before any meaningful linting can confirm the remaining fixes are clean. Manually validate the JSON structure after the `_version` and `minUI5Version` changes.

- **UploadCollection → UploadSet is a breaking change**: `sap/m/upload/UploadSet` has a fundamentally different API than `sap/m/UploadCollection`. Event names, aggregation names, and upload lifecycle differ significantly — verify that CSRF token injection in `onBeforeUploadStarts` and the slug header pattern still work with the new `UploadSet` `uploadStarted` event.

- **Fragment.load() is async; sap.ui.xmlfragment() was synchronous**: All code that previously used the synchronous return value of `sap.ui.xmlfragment()` must now correctly handle the Promise returned by `Fragment.load()`. Any logic that opens the dialog or adds event delegates immediately after fragment creation must be moved into the `.then()` callback to avoid timing errors.

- **sap_belize → sap_horizon is a visual breaking change**: The Horizon theme introduces significant visual differences in spacing, typography, and control rendering. All regression tests should include visual comparison against pre-migration screenshots, particularly for dense table views and custom-styled controls in the Object view.

- **Global `sap.ui.model.type.Currency` in XML view bindings (MT-002) poses a future runtime risk**: While the global `sap` namespace currently resolves at runtime in UI5 1.136, future versions may remove it. The `core:require` fix is straightforward but requires care to preserve `formatOptions` (e.g., `showMeasure: false`) and `constraints` on each of the seven binding expressions individually.
---

*Generated by SmartRemid pipeline · 2026-03-11 22:38:48 UTC · 15737 tokens used*