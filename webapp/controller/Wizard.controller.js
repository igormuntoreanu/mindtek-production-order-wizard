sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageBox",
	"sap/m/Dialog",
	"sap/m/List",
	"sap/m/StandardListItem",
	"sap/m/SearchField",
	"sap/m/Button",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"../model/MasterData",
	"../model/Planner",
	"../model/OrderService"
], function (
	Controller, JSONModel, MessageBox, Dialog, List, StandardListItem, SearchField, Button,
	Filter, FilterOperator, MasterData, Planner, OrderService
) {
	"use strict";

	function blankModel() {
		return {
			dirty: false,
			rework: false,
			orderTypeChosen: false,
			introOrder: "",
			introComponents: "",
			introOperations: "",
			material: "",
			materialDisplay: "",
			materialText: "",
			unit: "",
			productionPlant: "HM01",
			productionPlantDisplay: "",
			planningPlant: "HM01",
			planningPlantDisplay: "",
			orderType: "",
			mrpController: "",
			productionScheduler: "",
			shortText: "",
			quantity: "",
			scrap: "",
			schedulingType: "BACKWARD",
			schedulingTypeText: "",
			finishDate: "",
			startDate: "",
			marginKey: "",
			floatBefore: "",
			floatAfter: "",
			releasePeriod: "",
			priority: "",
			pastDateWarning: false,
			bomChoices: [],
			bomChoiceRequired: false,
			selectedBom: "",
			selectedBomText: "",
			explosionDate: "",
			components: [],
			componentBlocked: false,
			componentMessage: "",
			componentCatalog: [],
			manualComponent: "",
			manualQty: "",
			routingChoices: [],
			routingChoiceRequired: false,
			selectedRouting: "",
			selectedRoutingText: "",
			operations: [],
			operationBlocked: false,
			operationMessage: "",
			operationRename: false,
			useRefSet: "NO",
			refSet: "",
			refSets: [],
			calculatedStart: "",
			calculatedFinish: "",
			reviewOrder: "",
			reviewQuantity: "",
			reviewComponents: "",
			reviewOperations: "",
			nextEnabled: false,
			showNext: true,
			showPrevious: false,
			showCreate: false,
			confirmation: {
				orderNumber: "",
				subject: "",
				plant: "",
				quantity: "",
				schedule: ""
			}
		};
	}

	return Controller.extend("mindtek.productionorder.wizard.controller.Wizard", {
		onInit: function () {
			this._oBundle = null;
			this._oValueHelp = null;
			this.getView().setModel(new JSONModel(blankModel()), "wizard");
			var that = this;
			this.getOwnerComponent().getModel("i18n").getResourceBundle().then(function (oBundle) {
				that._oBundle = oBundle;
				that._applyPlantDisplays();
				that._refreshTexts();
				that._syncSteps();
			});
		},

		_model: function () {
			return this.getView().getModel("wizard");
		},

		_data: function () {
			return this._model().getData();
		},

		_text: function (sKey) {
			return this._oBundle ? this._oBundle.getText(sKey) : sKey;
		},

		_named: function (aItems, sId) {
			var oItem = (aItems || []).filter(function (oRow) {
				return oRow.id === sId;
			})[0];
			return oItem ? oItem.id + " " + oItem.name : sId;
		},

		_plantDisplay: function (sId) {
			var oPlant = Planner.findPlant(sId);
			return oPlant ? oPlant.id + " — " + oPlant.name : sId;
		},

		_applyPlantDisplays: function () {
			var oData = this._data();
			oData.productionPlantDisplay = this._plantDisplay(oData.productionPlant);
			oData.planningPlantDisplay = this._plantDisplay(oData.planningPlant);
			this._model().refresh(true);
		},

		_refreshTexts: function () {
			var oData = this._data();
			oData.introOrder = oData.rework ? this._text("introOrderRework") : this._text("introOrder");
			oData.introComponents = oData.rework ? this._text("introComponentsRework") : this._text("introComponents");
			oData.introOperations = oData.rework ? this._text("introOperationsRework") : this._text("introOperations");
			oData.schedulingTypeText = this._schedulingText(oData.schedulingType);
			oData.componentCatalog = [{ id: "", text: "" }].concat(MasterData.components.map(function (oItem) {
				return { id: oItem.id, text: oItem.id + " — " + oItem.description };
			}));
			oData.refSets = [{ id: "", text: "" }].concat(MasterData.refSets.map(function (oItem) {
				return { id: oItem.id, text: oItem.id + " — " + oItem.description };
			}));
			this._model().refresh(true);
		},

		_schedulingText: function (sType) {
			if (sType === "FORWARD") {
				return this._text("schedulingForward");
			}
			if (sType === "TODAY") {
				return this._text("schedulingToday");
			}
			return this._text("schedulingBackward");
		},

		_markDirty: function () {
			this._data().dirty = true;
		},

		_clearLater: function () {
			var oData = this._data();
			oData.bomChoices = [];
			oData.bomChoiceRequired = false;
			oData.selectedBom = "";
			oData.selectedBomText = "";
			oData.explosionDate = "";
			oData.components = oData.rework ? oData.components : [];
			oData.componentBlocked = false;
			oData.componentMessage = "";
			oData.routingChoices = [];
			oData.routingChoiceRequired = false;
			oData.selectedRouting = "";
			oData.selectedRoutingText = "";
			oData.operations = oData.rework ? oData.operations : [];
			oData.operationBlocked = false;
			oData.operationMessage = "";
			oData.calculatedStart = "";
			oData.calculatedFinish = "";
			this.byId("stepComponents").setValidated(false);
			this.byId("stepOperations").setValidated(false);
			this.byId("stepReview").setValidated(false);
		},

		_currentStepId: function () {
			var oStep = this.byId("orderWizard").getCurrentStep();
			return oStep ? this.getView().getLocalId(oStep) || oStep : "";
		},

		_stepKey: function (vStep) {
			var sId = "";
			if (vStep && vStep.getId) {
				sId = vStep.getId();
			} else if (typeof vStep === "string") {
				sId = vStep;
			} else {
				sId = this.byId("orderWizard").getCurrentStep() || "";
			}
			if (sId.indexOf("stepQuantity") !== -1) {
				return "quantity";
			}
			if (sId.indexOf("stepComponents") !== -1) {
				return "components";
			}
			if (sId.indexOf("stepOperations") !== -1) {
				return "operations";
			}
			if (sId.indexOf("stepReview") !== -1) {
				return "review";
			}
			return "order";
		},

		_enterStep: function (sKey) {
			if (sKey === "components") {
				this._prepareComponents();
			}
			if (sKey === "operations") {
				this._prepareOperations();
			}
			if (sKey === "review") {
				this._buildReview();
			}
		},

		_orderValid: function () {
			var oData = this._data();
			if (!oData.productionPlant || !oData.planningPlant || !oData.orderType) {
				return false;
			}
			if (oData.rework) {
				return !!(oData.mrpController && oData.productionScheduler && String(oData.shortText).trim());
			}
			var oMaterial = Planner.findMaterial(oData.material);
			return !!(oMaterial && oMaterial.plant === oData.productionPlant);
		},

		_quantityValid: function () {
			var oData = this._data();
			var fQty = Number(oData.quantity);
			var fScrap = oData.scrap === "" || oData.scrap === null ? 0 : Number(oData.scrap);
			if (!(fQty > 0) || !(fScrap >= 0) || isNaN(fScrap)) {
				return false;
			}
			if (oData.rework && !oData.unit) {
				return false;
			}
			if (oData.schedulingType === "BACKWARD" && !oData.finishDate) {
				return false;
			}
			if (oData.schedulingType === "FORWARD" && !oData.startDate) {
				return false;
			}
			return true;
		},

		_componentsValid: function () {
			var oData = this._data();
			if (oData.rework) {
				return oData.components.length > 0 && oData.components.every(function (oItem) {
					return Number(oItem.quantity) > 0;
				});
			}
			if (oData.componentBlocked || oData.bomChoiceRequired) {
				return false;
			}
			return oData.components.length > 0 && oData.components.every(function (oItem) {
				return Number(oItem.quantity) > 0;
			});
		},

		_operationsValid: function () {
			var oData = this._data();
			if (oData.operationBlocked || oData.routingChoiceRequired) {
				return false;
			}
			if (oData.rework && oData.useRefSet === "YES" && !oData.refSet) {
				return false;
			}
			return oData.operations.length > 0 && !!oData.calculatedStart && !!oData.calculatedFinish;
		},

		_syncSteps: function () {
			var oData = this._data();
			var bOrder = this._orderValid();
			var bQty = this._quantityValid();
			this.byId("stepOrder").setValidated(bOrder);
			this.byId("stepQuantity").setValidated(bQty);
			this.byId("stepComponents").setValidated(this._componentsValid());
			this.byId("stepOperations").setValidated(this._operationsValid());

			var sKey = this._stepKey();
			var bReview = sKey === "review";
			oData.showPrevious = sKey !== "order";
			oData.showNext = !bReview;
			oData.showCreate = bReview;
			if (sKey === "order") {
				oData.nextEnabled = bOrder;
			} else if (sKey === "quantity") {
				oData.nextEnabled = bQty;
			} else if (sKey === "components") {
				oData.nextEnabled = this._componentsValid();
			} else if (sKey === "operations") {
				oData.nextEnabled = this._operationsValid();
			} else {
				oData.nextEnabled = false;
			}
			this._updatePastWarning();
			this._model().setProperty("/nextEnabled", oData.nextEnabled);
			this._model().setProperty("/showNext", oData.showNext);
			this._model().setProperty("/showPrevious", oData.showPrevious);
			this._model().setProperty("/showCreate", oData.showCreate);
			this._model().setProperty("/pastDateWarning", oData.pastDateWarning);
		},

		_updatePastWarning: function () {
			var oData = this._data();
			oData.pastDateWarning = Planner.isPast(oData.finishDate) || Planner.isPast(oData.startDate);
		},

		_prepareComponents: function () {
			var oData = this._data();
			if (oData.rework) {
				oData.componentBlocked = oData.components.length === 0;
				oData.componentMessage = oData.componentBlocked ? this._text("manualComponents") : "";
				this._model().refresh(true);
				return;
			}
			var aBoms = Planner.matchingBoms(oData);
			oData.explosionDate = Planner.explosionDate(oData);
			oData.bomChoices = aBoms.map(function (oBom) {
				return { key: oBom.id, text: oBom.id + " / " + oBom.alternative + " — " + oBom.description };
			});
			if (!aBoms.length) {
				oData.bomChoiceRequired = false;
				oData.selectedBom = "";
				oData.selectedBomText = "";
				oData.components = [];
				oData.componentBlocked = true;
				oData.componentMessage = this._text("noBom");
				this._model().refresh(true);
				return;
			}
			oData.componentBlocked = false;
			oData.componentMessage = "";
			if (aBoms.length > 1 && !oData.selectedBom) {
				oData.bomChoiceRequired = true;
				oData.components = [];
				this._model().refresh(true);
				return;
			}
			var oBom = aBoms.filter(function (oItem) {
				return oItem.id === oData.selectedBom;
			})[0] || aBoms[0];
			oData.bomChoiceRequired = false;
			oData.selectedBom = oBom.id;
			oData.selectedBomText = oBom.id + " / " + oBom.alternative + " — " + oBom.description;
			if (!oData.components.length) {
				oData.components = Planner.explodeBom(oBom, oData);
			}
			this._model().refresh(true);
		},

		_prepareOperations: function () {
			var oData = this._data();
			oData.schedulingTypeText = this._schedulingText(oData.schedulingType);
			if (oData.rework) {
				this._prepareReworkOperations();
				return;
			}
			var aRoutings = Planner.matchingRoutings(oData);
			oData.routingChoices = aRoutings.map(function (oRouting) {
				return { key: oRouting.id, text: oRouting.id + " — " + oRouting.description };
			});
			if (!aRoutings.length) {
				oData.routingChoiceRequired = false;
				oData.operations = [];
				oData.operationBlocked = true;
				oData.operationMessage = this._text("noRouting");
				oData.calculatedStart = "";
				oData.calculatedFinish = "";
				this._model().refresh(true);
				return;
			}
			oData.operationBlocked = false;
			oData.operationMessage = "";
			if (aRoutings.length > 1 && !oData.selectedRouting) {
				oData.routingChoiceRequired = true;
				oData.operations = [];
				oData.calculatedStart = "";
				oData.calculatedFinish = "";
				this._model().refresh(true);
				return;
			}
			var oRouting = aRoutings.filter(function (oItem) {
				return oItem.id === oData.selectedRouting;
			})[0] || aRoutings[0];
			oData.routingChoiceRequired = false;
			oData.selectedRouting = oRouting.id;
			oData.selectedRoutingText = oRouting.id + " — " + oRouting.description;
			oData.operationRename = false;
			if (!oData.operations.length) {
				oData.operations = oRouting.operations.map(function (oOp) {
					return {
						operation: oOp.operation,
						description: oOp.description,
						workCenter: oOp.workCenter,
						duration: String(oOp.duration)
					};
				});
			}
			var oSchedule = Planner.schedule(oData.operations, oData);
			oData.calculatedStart = oSchedule.start;
			oData.calculatedFinish = oSchedule.finish;
			this._model().refresh(true);
		},

		_prepareReworkOperations: function () {
			var oData = this._data();
			oData.routingChoiceRequired = false;
			oData.operationRename = oData.useRefSet !== "YES";
			if (oData.useRefSet === "YES") {
				var oSet = Planner.refSet(oData.refSet);
				if (!oSet) {
					oData.operations = [];
					oData.operationBlocked = true;
					oData.operationMessage = this._text("referenceSet");
					oData.calculatedStart = "";
					oData.calculatedFinish = "";
					this._model().refresh(true);
					return;
				}
				oData.operations = oSet.operations.map(function (oOp) {
					return {
						operation: oOp.operation,
						description: oOp.description,
						workCenter: oOp.workCenter,
						duration: String(oOp.duration)
					};
				});
			} else if (!oData.operations.length || oData.operations.length !== 1 || oData.selectedRouting) {
				oData.operations = [{
					operation: "0010",
					description: oData.shortText || "Rework",
					workCenter: "WC-RWK",
					duration: "2"
				}];
			}
			oData.operationBlocked = false;
			oData.operationMessage = "";
			oData.selectedRouting = "";
			oData.selectedRoutingText = oData.useRefSet === "YES" ? oData.refSet : this._text("manual");
			var oSchedule = Planner.schedule(oData.operations, oData);
			oData.calculatedStart = oSchedule.start;
			oData.calculatedFinish = oSchedule.finish;
			this._model().refresh(true);
		},

		_buildReview: function () {
			var oData = this._data();
			var aOrder = [];
			if (oData.rework) {
				aOrder.push(this._text("shortText") + ": " + oData.shortText);
				aOrder.push(this._text("mrpController") + ": " + this._named(MasterData.mrpControllers, oData.mrpController));
				aOrder.push(this._text("productionScheduler") + ": " + this._named(MasterData.schedulers, oData.productionScheduler));
			} else {
				aOrder.push(this._text("material") + ": " + oData.materialDisplay);
			}
			aOrder.push(this._text("productionPlant") + ": " + oData.productionPlantDisplay);
			aOrder.push(this._text("planningPlant") + ": " + oData.planningPlantDisplay);
			aOrder.push(this._text("orderType") + ": " + (oData.rework ? this._text("orderTypeRework") : this._text("orderTypeStandard")));
			aOrder.push(this._text("orderNumber") + ": " + this._text("internalNumber"));
			oData.reviewOrder = aOrder.join("\n");

			var aQty = [
				this._text("quantity") + ": " + oData.quantity + " " + oData.unit,
				this._text("scrap") + ": " + (oData.scrap || "0") + " " + oData.unit,
				this._text("schedulingType") + ": " + this._schedulingText(oData.schedulingType)
			];
			if (oData.schedulingType === "BACKWARD") {
				aQty.push(this._text("finishDate") + ": " + oData.finishDate);
			}
			if (oData.schedulingType === "FORWARD") {
				aQty.push(this._text("startDate") + ": " + oData.startDate);
			}
			if (oData.schedulingType === "TODAY") {
				aQty.push(this._text("startDate") + ": " + Planner.formatDay(Planner.today()));
			}
			aQty.push(this._text("marginKey") + ": " + (oData.marginKey || this._text("none")));
			aQty.push(this._text("floatBefore") + ": " + (oData.floatBefore || "0"));
			aQty.push(this._text("floatAfter") + ": " + (oData.floatAfter || "0"));
			aQty.push(this._text("releasePeriod") + ": " + (oData.releasePeriod || "0"));
			aQty.push(this._text("priority") + ": " + (oData.priority || this._text("none")));
			oData.reviewQuantity = aQty.join("\n");

			var sBom = oData.rework ? this._text("manual") : (oData.selectedBomText + "\n" + this._text("explosionDate") + ": " + oData.explosionDate);
			oData.reviewComponents = sBom + "\n" + oData.components.map(function (oItem) {
				return oItem.item + "  " + oItem.component + "  " + oItem.description + "  " + oItem.quantity + " " + oItem.unit;
			}).join("\n");

			oData.reviewOperations = (oData.selectedRoutingText || this._text("manual")) + "\n" +
				this._text("schedulingType") + ": " + this._schedulingText(oData.schedulingType) + "\n" +
				oData.operations.map(function (oOp) {
					return oOp.operation + "  " + oOp.description + "  " + oOp.workCenter + "  " + oOp.duration + " h";
				}).join("\n") + "\n" +
				this._text("calculatedStart") + ": " + oData.calculatedStart + "\n" +
				this._text("calculatedFinish") + ": " + oData.calculatedFinish;
			this._model().refresh(true);
		},

		_resetWizard: function () {
			this._model().setData(blankModel());
			this.byId("orderWizard").discardProgress(this.byId("stepOrder"));
			this._applyPlantDisplays();
			this._refreshTexts();
			this._syncSteps();
			this.byId("wizardNav").to(this.byId("wizardPage"));
		},

		onFieldChange: function () {
			this._markDirty();
			this._syncSteps();
		},

		onHeaderChange: function () {
			this._markDirty();
			this._clearLater();
			this._syncSteps();
		},

		onSchedulingChange: function () {
			var oData = this._data();
			if (oData.schedulingType === "TODAY") {
				oData.startDate = Planner.formatDay(Planner.today());
				oData.finishDate = "";
			}
			this.onHeaderChange();
		},

		onMarginChange: function () {
			var oData = this._data();
			var oKey = Planner.marginKey(oData.marginKey);
			if (oKey) {
				oData.floatBefore = String(oKey.floatBefore);
				oData.floatAfter = String(oKey.floatAfter);
				oData.releasePeriod = String(oKey.releasePeriod);
			}
			this.onFieldChange();
		},

		onOrderTypeChange: function () {
			var oData = this._data();
			var bRework = oData.orderType === "REWORK";
			oData.rework = bRework;
			oData.orderTypeChosen = !!oData.orderType;
			if (bRework) {
				oData.material = "";
				oData.materialDisplay = "";
				oData.materialText = "";
				oData.unit = "";
				oData.quantity = "";
			}
			oData.shortText = "";
			oData.mrpController = "";
			oData.productionScheduler = "";
			oData.components = [];
			oData.operations = [];
			oData.useRefSet = "NO";
			oData.refSet = "";
			this._clearLater();
			this._refreshTexts();
			this._markDirty();
			this._syncSteps();
		},

		onMaterialHelp: function () {
			var that = this;
			var aItems = Planner.materialsForPlant(this._data().productionPlant).map(function (oItem) {
				return {
					id: oItem.id,
					title: oItem.id,
					description: oItem.description + " · " + oItem.unit
				};
			});
			this._openValueHelp(this._text("valueHelpMaterial"), aItems, function (oChosen) {
				var oMaterial = Planner.findMaterial(oChosen.id);
				var oData = that._data();
				oData.material = oMaterial.id;
				oData.materialDisplay = oMaterial.id + " — " + oMaterial.description;
				oData.materialText = oMaterial.description;
				oData.unit = oMaterial.unit;
				if (oMaterial.lotSize) {
					oData.quantity = String(oMaterial.lotSize);
				}
				that._clearLater();
				that._markDirty();
				that._syncSteps();
			});
		},

		onProductionPlantHelp: function () {
			this._openPlantHelp("production");
		},

		onPlanningPlantHelp: function () {
			this._openPlantHelp("planning");
		},

		_openPlantHelp: function (sWhich) {
			var that = this;
			var aItems = MasterData.plants.map(function (oPlant) {
				return { id: oPlant.id, title: oPlant.id, description: oPlant.name };
			});
			this._openValueHelp(this._text("valueHelpPlant"), aItems, function (oChosen) {
				var oData = that._data();
				if (sWhich === "production") {
					var sOld = oData.productionPlant;
					oData.productionPlant = oChosen.id;
					oData.productionPlantDisplay = that._plantDisplay(oChosen.id);
					if (oData.planningPlant === sOld) {
						oData.planningPlant = oChosen.id;
						oData.planningPlantDisplay = that._plantDisplay(oChosen.id);
					}
					oData.material = "";
					oData.materialDisplay = "";
					oData.materialText = "";
					that._clearLater();
				} else {
					oData.planningPlant = oChosen.id;
					oData.planningPlantDisplay = that._plantDisplay(oChosen.id);
				}
				that._markDirty();
				that._syncSteps();
			});
		},

		_openValueHelp: function (sTitle, aItems, fnSelect) {
			var that = this;
			if (this._oValueHelp) {
				this._oValueHelp.destroy();
				this._oValueHelp = null;
			}
			var oModel = new JSONModel({ items: aItems });
			var oList = new List({
				mode: "SingleSelectMaster",
				items: {
					path: "/items",
					template: new StandardListItem({
						title: "{title}",
						description: "{description}",
						type: "Active"
					})
				},
				itemPress: function (oEvent) {
					var oChosen = oEvent.getParameter("listItem").getBindingContext().getObject();
					that._fnValueHelpSelect = function () {
						fnSelect(oChosen);
					};
					that._oValueHelp.close();
				}
			});
			oList.setModel(oModel);
			this._oValueHelp = new Dialog({
				title: sTitle,
				contentWidth: "28rem",
				contentHeight: "24rem",
				content: [
					new SearchField({
						placeholder: this._text("search"),
						liveChange: function (oEvent) {
							var sValue = oEvent.getParameter("newValue");
							var oBinding = oList.getBinding("items");
							oBinding.filter(sValue ? [
								new Filter({
									filters: [
										new Filter("title", FilterOperator.Contains, sValue),
										new Filter("description", FilterOperator.Contains, sValue)
									],
									and: false
								})
							] : []);
						}
					}),
					oList
				],
				endButton: new Button({
					text: this._text("closeDialog"),
					press: function () {
						that._fnValueHelpSelect = null;
						that._oValueHelp.close();
					}
				}),
				afterClose: function () {
					var fnSelectAfterClose = that._fnValueHelpSelect;
					that._fnValueHelpSelect = null;
					if (fnSelectAfterClose) {
						fnSelectAfterClose();
					}
				}
			});
			this._oValueHelp.setModel(oModel);
			this.getView().addDependent(this._oValueHelp);
			this._oValueHelp.open();
		},

		onBomChange: function () {
			this._data().components = [];
			this._prepareComponents();
			this._markDirty();
			this._syncSteps();
		},

		onRoutingChange: function () {
			this._data().operations = [];
			this._prepareOperations();
			this._markDirty();
			this._syncSteps();
		},

		onComponentQtyChange: function () {
			this._markDirty();
			this._syncSteps();
		},

		onRemoveComponent: function (oEvent) {
			var oItem = oEvent.getSource().getBindingContext("wizard").getObject();
			var oData = this._data();
			oData.components = oData.components.filter(function (oRow) {
				return oRow !== oItem;
			});
			this._markDirty();
			this._model().refresh(true);
			this._syncSteps();
		},

		onAddComponent: function () {
			var oData = this._data();
			var oComp = MasterData.components.filter(function (oItem) {
				return oItem.id === oData.manualComponent;
			})[0];
			var fQty = Number(oData.manualQty);
			if (!oComp || !(fQty > 0)) {
				return;
			}
			var iItem = (oData.components.length + 1) * 10;
			oData.components.push({
				item: String(iItem).padStart(4, "0"),
				component: oComp.id,
				description: oComp.description,
				quantity: String(fQty),
				unit: oComp.unit
			});
			oData.manualComponent = "";
			oData.manualQty = "";
			oData.componentBlocked = false;
			this._markDirty();
			this._model().refresh(true);
			this._syncSteps();
		},

		onRefSetChoice: function () {
			this._data().operations = [];
			this._data().refSet = "";
			this._prepareOperations();
			this._markDirty();
			this._syncSteps();
		},

		onRefSetChange: function () {
			this._data().operations = [];
			this._prepareOperations();
			this._markDirty();
			this._syncSteps();
		},

		onOperationRename: function () {
			this._markDirty();
			this._syncSteps();
		},

		onNavigationChange: function (oEvent) {
			var oStep = oEvent && oEvent.getParameter("step");
			this._enterStep(this._stepKey(oStep));
			this._syncSteps();
		},

		onNext: function () {
			var sKey = this._stepKey();
			if (sKey === "order" && !this._orderValid()) {
				return;
			}
			if (sKey === "quantity" && !this._quantityValid()) {
				return;
			}
			if (sKey === "components") {
				this._prepareComponents();
				if (!this._componentsValid()) {
					this._syncSteps();
					return;
				}
			}
			if (sKey === "operations") {
				this._prepareOperations();
				if (!this._operationsValid()) {
					this._syncSteps();
					return;
				}
				this._buildReview();
			}
			this.byId("orderWizard").nextStep();
			this._enterStep(this._stepKey());
			this._syncSteps();
		},

		onPrevious: function () {
			this.byId("orderWizard").previousStep();
			this._syncSteps();
		},

		onEditOrder: function () {
			this.byId("orderWizard").goToStep(this.byId("stepOrder"), true);
			this._syncSteps();
		},

		onEditQuantity: function () {
			this.byId("orderWizard").goToStep(this.byId("stepQuantity"), true);
			this._syncSteps();
		},

		onEditComponents: function () {
			this.byId("orderWizard").goToStep(this.byId("stepComponents"), true);
			this._syncSteps();
		},

		onEditOperations: function () {
			this.byId("orderWizard").goToStep(this.byId("stepOperations"), true);
			this._syncSteps();
		},

		onExit: function () {
			if (this._oValueHelp) {
				this._oValueHelp.destroy();
				this._oValueHelp = null;
			}
		},

		onCancel: function () {
			var that = this;
			if (!this._data().dirty) {
				this._resetWizard();
				return;
			}
			MessageBox.confirm(this._text("cancelMessage"), {
				title: this._text("cancelTitle"),
				onClose: function (sAction) {
					if (sAction === MessageBox.Action.OK) {
						that._resetWizard();
					}
				}
			});
		},

		onCreate: function () {
			var oData = this._data();
			if (!this._orderValid() || !this._quantityValid() || !this._componentsValid() || !this._operationsValid()) {
				return;
			}
			var oCreated = OrderService.create();
			var sSubject = oData.rework ? oData.shortText : oData.materialDisplay;
			oData.confirmation = {
				orderNumber: oCreated.orderNumber,
				subject: sSubject,
				plant: this._text("plant") + ": " + oData.productionPlantDisplay,
				quantity: this._text("quantity") + ": " + oData.quantity + " " + oData.unit,
				schedule: this._text("calculatedStart") + ": " + oData.calculatedStart + " · " + this._text("calculatedFinish") + ": " + oData.calculatedFinish
			};
			this._model().refresh(true);
			this.byId("wizardNav").to(this.byId("confirmPage"));
		},

		onCreateAnother: function () {
			this._resetWizard();
		},

		onClose: function () {
			this._resetWizard();
		}
	});
});
