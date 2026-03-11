sap.ui.define([
		"sap/ui/model/json/JSONModel",
		"sap/ui/Device"
	], function (JSONModel, Device) {
		"use strict";

		return {

			createDeviceModel : function () {
				var oModel = new JSONModel(Device);
				oModel.setDefaultBindingMode("OneWay");
				return oModel;
			},

			createFLPModel : function () {
				// S4 Retrofit: jQuery.sap.getObject → native property chain traversal (jQuery.sap.getObject deprecated since 1.58)
				/* Old: var fnGetUser = jQuery.sap.getObject("sap.ushell.Container.getUser"), */
				var fnGetUser = sap.ushell && sap.ushell.Container && sap.ushell.Container.getUser,
					bIsShareInJamActive = fnGetUser ? fnGetUser().isJamActive() : false,
					oModel = new JSONModel({
						isShareInJamActive: bIsShareInJamActive
					});
				oModel.setDefaultBindingMode("OneWay");
				return oModel;
			}

		};

	}
);