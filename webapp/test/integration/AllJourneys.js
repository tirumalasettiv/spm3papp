/*global QUnit*/

jQuery.sap.require("sap.ui.qunit.qunit-css");
jQuery.sap.require("sap.ui.thirdparty.qunit");
jQuery.sap.require("sap.ui.qunit.qunit-junit");
QUnit.config.autostart = false;

sap.ui.require([
	"sap/ui/test/Opa5",
	"spm3pa/ZFX_SPM3pApp/test/integration/pages/Common",
	"sap/ui/test/opaQunit",
	"spm3pa/ZFX_SPM3pApp/test/integration/pages/Worklist",
	"spm3pa/ZFX_SPM3pApp/test/integration/pages/Object",
	"spm3pa/ZFX_SPM3pApp/test/integration/pages/NotFound",
	"spm3pa/ZFX_SPM3pApp/test/integration/pages/Browser",
	"spm3pa/ZFX_SPM3pApp/test/integration/pages/App"
], function (Opa5, Common) {
	"use strict";
	Opa5.extendConfig({
		arrangements: new Common(),
		viewNamespace: "spm3pa.ZFX_SPM3pApp.view."
	});

	sap.ui.require([
		"spm3pa/ZFX_SPM3pApp/test/integration/WorklistJourney",
		"spm3pa/ZFX_SPM3pApp/test/integration/ObjectJourney",
		"spm3pa/ZFX_SPM3pApp/test/integration/NavigationJourney",
		"spm3pa/ZFX_SPM3pApp/test/integration/NotFoundJourney",
		"spm3pa/ZFX_SPM3pApp/test/integration/FLPIntegrationJourney"
	], function () {
		QUnit.start();
	});
});