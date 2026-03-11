sap.ui.define([
		"spm3pa/ZFX_SPM3pApp/controller/BaseController"
	], function (BaseController) {
		"use strict";

		return BaseController.extend("spm3pa.ZFX_SPM3pApp.controller.NotFound", {

			/**
			 * Navigates to the worklist when the link is pressed
			 * @public
			 */
			onLinkPressed : function () {
				this.getRouter().navTo("worklist");
			}

		});

	}
);