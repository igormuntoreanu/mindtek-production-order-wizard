sap.ui.define([
	"./MasterData"
], function (MasterData) {
	"use strict";

	function parseDay(sValue) {
		if (!sValue) {
			return null;
		}
		var aParts = sValue.split("-");
		if (aParts.length !== 3) {
			return null;
		}
		return new Date(Number(aParts[0]), Number(aParts[1]) - 1, Number(aParts[2]));
	}

	function formatDay(oDate) {
		if (!oDate) {
			return "";
		}
		var sMonth = String(oDate.getMonth() + 1).padStart(2, "0");
		var sDay = String(oDate.getDate()).padStart(2, "0");
		return oDate.getFullYear() + "-" + sMonth + "-" + sDay;
	}

	function formatStamp(oDate) {
		if (!oDate) {
			return "";
		}
		var sHour = String(oDate.getHours()).padStart(2, "0");
		var sMinute = String(oDate.getMinutes()).padStart(2, "0");
		return formatDay(oDate) + " " + sHour + ":" + sMinute;
	}

	function atTime(oDate, iHour) {
		return new Date(oDate.getFullYear(), oDate.getMonth(), oDate.getDate(), iHour, 0, 0);
	}

	function addHours(oDate, fHours) {
		return new Date(oDate.getTime() + fHours * 60 * 60 * 1000);
	}

	function addDays(oDate, iDays) {
		var oCopy = new Date(oDate.getTime());
		oCopy.setDate(oCopy.getDate() + iDays);
		return oCopy;
	}

	function today() {
		var oNow = new Date();
		return new Date(oNow.getFullYear(), oNow.getMonth(), oNow.getDate());
	}

	function inRange(sDate, sFrom, sTo) {
		if (sFrom && sDate < sFrom) {
			return false;
		}
		if (sTo && sDate > sTo) {
			return false;
		}
		return true;
	}

	function findMaterial(sId) {
		return MasterData.materials.filter(function (oItem) {
			return oItem.id === sId;
		})[0] || null;
	}

	function findPlant(sId) {
		return MasterData.plants.filter(function (oItem) {
			return oItem.id === sId;
		})[0] || null;
	}

	function materialsForPlant(sPlant) {
		return MasterData.materials.filter(function (oItem) {
			return oItem.plant === sPlant && oItem.hasBom && oItem.hasRouting;
		});
	}

	function explosionDate(oHeader) {
		var oMaterial = findMaterial(oHeader.material);
		if (oHeader.schedulingType === "BACKWARD") {
			var oFinish = parseDay(oHeader.finishDate);
			if (!oFinish) {
				return "";
			}
			var iDays = oMaterial ? oMaterial.inHouseDays : 0;
			return formatDay(addDays(oFinish, -iDays));
		}
		if (oHeader.schedulingType === "FORWARD") {
			return oHeader.startDate || "";
		}
		return formatDay(today());
	}

	function basicDate(oHeader) {
		if (oHeader.schedulingType === "BACKWARD") {
			return oHeader.finishDate || "";
		}
		if (oHeader.schedulingType === "FORWARD") {
			return oHeader.startDate || "";
		}
		return formatDay(today());
	}

	function matchingBoms(oHeader) {
		var sDate = explosionDate(oHeader);
		var fQty = Number(oHeader.quantity) || 0;
		return MasterData.boms.filter(function (oBom) {
			return oBom.material === oHeader.material &&
				oBom.plant === oHeader.productionPlant &&
				fQty >= oBom.lotFrom &&
				fQty <= oBom.lotTo &&
				inRange(sDate, oBom.validFrom, oBom.validTo);
		});
	}

	function explodeBom(oBom, oHeader) {
		var fQty = Number(oHeader.quantity) || 0;
		var fScrap = Number(oHeader.scrap) || 0;
		var fFactor = oBom.baseQty ? (fQty + fScrap) / oBom.baseQty : 0;
		return oBom.items.map(function (oItem) {
			return {
				item: oItem.item,
				component: oItem.component,
				description: oItem.description,
				quantity: String(Math.round(oItem.quantity * fFactor * 1000) / 1000),
				unit: oItem.unit
			};
		});
	}

	function matchingRoutings(oHeader) {
		var sDate = basicDate(oHeader);
		var fQty = Number(oHeader.quantity) || 0;
		return MasterData.routings.filter(function (oRouting) {
			return oRouting.material === oHeader.material &&
				oRouting.plant === oHeader.productionPlant &&
				fQty >= oRouting.lotFrom &&
				fQty <= oRouting.lotTo &&
				inRange(sDate, oRouting.validFrom, oRouting.validTo);
		});
	}

	function schedule(aOperations, oHeader) {
		var fHours = (aOperations || []).reduce(function (fSum, oOp) {
			return fSum + (Number(oOp.duration) || 0);
		}, 0);
		var oStart;
		var oFinish;
		if (oHeader.schedulingType === "BACKWARD") {
			var oFinishDay = parseDay(oHeader.finishDate);
			oFinish = oFinishDay ? atTime(oFinishDay, 16) : null;
			oStart = oFinish ? addHours(oFinish, -fHours) : null;
		} else if (oHeader.schedulingType === "FORWARD") {
			var oStartDay = parseDay(oHeader.startDate);
			oStart = oStartDay ? atTime(oStartDay, 8) : null;
			oFinish = oStart ? addHours(oStart, fHours) : null;
		} else {
			oStart = atTime(today(), 8);
			oFinish = addHours(oStart, fHours);
		}
		return {
			start: formatStamp(oStart),
			finish: formatStamp(oFinish),
			hours: fHours
		};
	}

	function marginKey(sKey) {
		return MasterData.marginKeys.filter(function (oItem) {
			return oItem.id === sKey;
		})[0] || null;
	}

	function refSet(sId) {
		return MasterData.refSets.filter(function (oItem) {
			return oItem.id === sId;
		})[0] || null;
	}

	return {
		today: today,
		formatDay: formatDay,
		parseDay: parseDay,
		findMaterial: findMaterial,
		findPlant: findPlant,
		materialsForPlant: materialsForPlant,
		explosionDate: explosionDate,
		basicDate: basicDate,
		matchingBoms: matchingBoms,
		explodeBom: explodeBom,
		matchingRoutings: matchingRoutings,
		schedule: schedule,
		marginKey: marginKey,
		refSet: refSet,
		isPast: function (sDate) {
			var oDate = parseDay(sDate);
			return !!oDate && oDate < today();
		}
	};
});
