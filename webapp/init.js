sap.ui.define([
	"sap/m/VBox",
	"sap/m/FlexItemData",
	"sap/m/OverflowToolbar",
	"sap/m/OverflowToolbarLayoutData",
	"sap/m/Image",
	"sap/ui/core/ComponentContainer"
], function (VBox, FlexItemData, OverflowToolbar, OverflowToolbarLayoutData, Image, ComponentContainer) {
	"use strict";

	new VBox({
		fitContainer: true,
		height: "100%",
		renderType: "Bare",
		items: [
			new OverflowToolbar({
				design: "Solid",
				width: "100%",
				content: [
					new Image({
						src: sap.ui.require.toUrl("mindtek/productionorder/wizard/img/favicon-180x180.png"),
						height: "2.5rem",
						densityAware: false,
						decorative: false,
						alt: "Back to MindTek Work",
						tooltip: "Back to MindTek Work",
						press: function () {
							window.location.assign("https://mindtek-ltd.com/work");
						}
					}).addStyleClass("sapMPointer").setLayoutData(new OverflowToolbarLayoutData({
						priority: "NeverOverflow"
					}))
				]
			}).addStyleClass("mindtek-app-brand"),
			new ComponentContainer({
				height: "100%",
				name: "mindtek.productionorder.wizard",
				settings: {
					id: "productionOrderWizard"
				},
				async: true,
				manifest: true,
				layoutData: new FlexItemData({
					growFactor: 1,
					minHeight: "0"
				})
			})
		]
	}).addStyleClass("mindtek-app-shell").placeAt("content");
});
