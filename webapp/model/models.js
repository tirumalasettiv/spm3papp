sap.ui.define([
		"sap/ui/model/json/JSONModel",
		"sap/ui/Device",
		"sap/base/util/ObjectPath"
	], function (JSONModel, Device, ObjectPath) {
		"use strict";

		return {

			createDeviceModel : function () {
				var oModel = new JSONModel(Device);
				oModel.setDefaultBindingMode("OneWay");
				return oModel;
			},

			createFLPModel : function () {
				// S4 Retrofit: jQuery.sap.getObject → ObjectPath.get (deprecated since 1.58; use sap/base/util/ObjectPath instead of jQuery.sap namespace)
				/* Old: var fnGetUser = jQuery.sap.getObject("sap.ushell.Container.getUser"), */
				var fnGetUser = ObjectPath.get("sap.ushell.Container.getUser"),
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