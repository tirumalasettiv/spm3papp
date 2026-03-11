// S4 Retrofit: sap/ui/core/Configuration → sap/base/i18n/Formatting (Configuration.getFormatSettings() replaced by Formatting module as of UI5 1.120)
/* Old: sap.ui.define(["sap/ui/core/Configuration", "sap/ui/core/format/DateFormat"], function (Configuration, DateFormat) { */
sap.ui.define(["sap/base/i18n/Formatting", "sap/ui/core/format/DateFormat"], function (Formatting, DateFormat) {
	"use strict";

	return {

		/**
		 * Rounds the number unit value to 2 digits
		 * @public
		 * @param {string} sValue the number string to be rounded
		 * @returns {string} sValue with 2 digits rounded
		 */
		numberUnit: function (sValue) {
			if (!sValue) {
				return "";
			}
			return parseFloat(sValue).toFixed(2);
		},
		formatDate: function (value) {
			// S4 Retrofit: Configuration.getFormatSettings().getDatePattern() → Formatting.getDatePattern() (getFormatSettings() deprecated as of UI5 1.120; use sap/base/i18n/Formatting directly)
			/* Old: var sPattern = Configuration.getFormatSettings().getDatePattern("medium"); */
			var sPattern = Formatting.getDatePattern("medium");
			if (!sPattern) {
				sPattern = "dd.MM.yyyy";
			}
			if (value) {
				var oDateFormat = DateFormat.getDateTimeInstance({
					pattern: sPattern,
					UTC: true
				});
				return oDateFormat.format(new Date(value));
			} else {
				return value;
			}
		},
		
		// SPV Changes - Begin - CR 5500014075 - AKHAMIS1
		formatErrorMsgSPV: function (sValue1, sValue2) {
			if (sValue1) {
				return sValue1;
			} else {
				return sValue2;
			}
		}
		// SPV Changes - End - CR 5500014075 - AKHAMIS1

	};

});