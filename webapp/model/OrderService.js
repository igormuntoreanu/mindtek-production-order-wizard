sap.ui.define([], function () {
	"use strict";

	var STORAGE_KEY = "mindtek.pp.nextOrder";

	return {
		/**
		 * Creates a fictional order in the browser session.
		 * Status is always CRTD. The demo does not release the order.
		 */
		create: function () {
			var iNext = parseInt(window.sessionStorage.getItem(STORAGE_KEY) || "10000000", 10) + 1;
			window.sessionStorage.setItem(STORAGE_KEY, String(iNext));
			return {
				orderNumber: String(iNext),
				status: "CRTD"
			};
		}
	};
});
