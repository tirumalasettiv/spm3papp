sap.ui.define([], function () {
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
			var sPattern = sap.ui.getCore().getConfiguration().getFormatSettings().getDatePattern("medium");
			if (!sPattern) {
				sPattern = "dd.MM.yyyy";
			}
			if (value) {
				var oDateFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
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