# UI5 Linter Report
## Summary

> 3 problems (3 errors, 0 warnings)  
> Run `ui5lint --fix` to resolve all auto-fixable problems


## Findings
### webapp/manifest.json

| Severity | Rule | Location | Message | Details |
|----------|------|----------|---------|---------|
| Error | [no-outdated-manifest-version](https://github.com/UI5/linter/blob/v1.20.9/docs/Rules.md#no-outdated-manifest-version) | `2:5` | manifest.json must be migrated to Version 2 | Set _version to 2.0.0 or higher and follow the migration guide Manifest Version 2 (https://ui5.sap.com/#/topic/be0cf40f61184b358b5faedaec98b2da#loiobe0cf40f61184b358b5faedaec98b2da/section_manifest2) |
| Error | [no-legacy-ui5-version-in-manifest](https://github.com/UI5/linter/blob/v1.20.9/docs/Rules.md#no-legacy-ui5-version-in-manifest) | `62:13` | Use UI5 version 1.136.0 or higher in manifest.json | Set minUI5Version to 1.136.0 or higher and follow the migration guide Manifest Version 2 (https://ui5.sap.com/#/topic/be0cf40f61184b358b5faedaec98b2da#loiobe0cf40f61184b358b5faedaec98b2da/section_manifest2) |

### webapp/view/Worklist.view.xml

| Severity | Rule | Location | Message | Details |
|----------|------|----------|---------|---------|
| Error | [no-deprecated-api](https://github.com/UI5/linter/blob/v1.20.9/docs/Rules.md#no-deprecated-api) | `11:24` | Use of deprecated property 'considerSelectionVariants' of class 'SmartFilterBar' | As of version 1.87. Please use the `com.sap.vocabularies.UI.v1.SelectionPresentationVariant` annotation through the sap.ui.comp.smartvariants.SmartVariantManagement#setEntitySet (https://ui5.sap.com/1.136/#/api/sap.ui.comp.smartvariants.SmartVariantManagement%23methods/setEntitySet) |


