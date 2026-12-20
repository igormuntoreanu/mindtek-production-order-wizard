sap.ui.define([], function () {
	"use strict";

	return {
		company: "Helvetia Motion AG",
		plants: [
			{ id: "HM01", name: "Zürich Plant" },
			{ id: "HM02", name: "Winterthur Assembly" }
		],
		materials: [
			{
				id: "HM-FG-100",
				description: "Drive unit DU-40",
				plant: "HM01",
				unit: "PC",
				lotSize: 10,
				inHouseDays: 4,
				hasBom: true,
				hasRouting: true
			},
			{
				id: "HM-FG-200",
				description: "Control cabinet CC-8",
				plant: "HM01",
				unit: "PC",
				lotSize: 5,
				inHouseDays: 3,
				hasBom: true,
				hasRouting: true
			},
			{
				id: "HM-SF-210",
				description: "Servo motor SM-12",
				plant: "HM01",
				unit: "PC",
				lotSize: 20,
				inHouseDays: 2,
				hasBom: true,
				hasRouting: true
			},
			{
				id: "HM-FG-300",
				description: "Gearbox GB-5",
				plant: "HM01",
				unit: "PC",
				lotSize: 8,
				inHouseDays: 5,
				hasBom: true,
				hasRouting: true
			}
		],
		components: [
			{ id: "HM-SF-210", description: "Servo motor SM-12", unit: "PC" },
			{ id: "HM-RM-310", description: "Drive housing", unit: "PC" },
			{ id: "HM-RM-320", description: "Bearing kit", unit: "PC" },
			{ id: "HM-RM-410", description: "Cabinet frame", unit: "PC" },
			{ id: "HM-RM-420", description: "Control board", unit: "PC" },
			{ id: "HM-RM-430", description: "Wiring harness", unit: "PC" },
			{ id: "HM-RM-510", description: "Motor shaft", unit: "PC" },
			{ id: "HM-RM-520", description: "Stator pack", unit: "PC" },
			{ id: "HM-RM-610", description: "Gear set", unit: "PC" },
			{ id: "HM-RM-620", description: "Gearbox cover", unit: "PC" }
		],
		boms: [
			{
				id: "BOM-100",
				material: "HM-FG-100",
				plant: "HM01",
				alternative: "01",
				description: "Drive unit DU-40",
				baseQty: 1,
				lotFrom: 1,
				lotTo: 9999,
				validFrom: "2024-01-01",
				validTo: "2099-12-31",
				items: [
					{ item: "0010", component: "HM-SF-210", description: "Servo motor SM-12", quantity: 1, unit: "PC" },
					{ item: "0020", component: "HM-RM-310", description: "Drive housing", quantity: 1, unit: "PC" },
					{ item: "0030", component: "HM-RM-320", description: "Bearing kit", quantity: 2, unit: "PC" }
				]
			},
			{
				id: "BOM-200-A",
				material: "HM-FG-200",
				plant: "HM01",
				alternative: "01",
				description: "Control cabinet, standard board",
				baseQty: 1,
				lotFrom: 1,
				lotTo: 9999,
				validFrom: "2024-01-01",
				validTo: "2099-12-31",
				items: [
					{ item: "0010", component: "HM-RM-410", description: "Cabinet frame", quantity: 1, unit: "PC" },
					{ item: "0020", component: "HM-RM-420", description: "Control board", quantity: 1, unit: "PC" },
					{ item: "0030", component: "HM-RM-430", description: "Wiring harness", quantity: 1, unit: "PC" }
				]
			},
			{
				id: "BOM-200-B",
				material: "HM-FG-200",
				plant: "HM01",
				alternative: "02",
				description: "Control cabinet, spare harness",
				baseQty: 1,
				lotFrom: 1,
				lotTo: 9999,
				validFrom: "2024-01-01",
				validTo: "2099-12-31",
				items: [
					{ item: "0010", component: "HM-RM-410", description: "Cabinet frame", quantity: 1, unit: "PC" },
					{ item: "0020", component: "HM-RM-420", description: "Control board", quantity: 1, unit: "PC" },
					{ item: "0030", component: "HM-RM-430", description: "Wiring harness", quantity: 2, unit: "PC" }
				]
			},
			{
				id: "BOM-210",
				material: "HM-SF-210",
				plant: "HM01",
				alternative: "01",
				description: "Servo motor SM-12",
				baseQty: 1,
				lotFrom: 1,
				lotTo: 9999,
				validFrom: "2024-01-01",
				validTo: "2099-12-31",
				items: [
					{ item: "0010", component: "HM-RM-510", description: "Motor shaft", quantity: 1, unit: "PC" },
					{ item: "0020", component: "HM-RM-520", description: "Stator pack", quantity: 1, unit: "PC" }
				]
			},
			{
				id: "BOM-300",
				material: "HM-FG-300",
				plant: "HM01",
				alternative: "01",
				description: "Gearbox GB-5",
				baseQty: 1,
				lotFrom: 1,
				lotTo: 9999,
				validFrom: "2024-01-01",
				validTo: "2099-12-31",
				items: [
					{ item: "0010", component: "HM-RM-610", description: "Gear set", quantity: 1, unit: "PC" },
					{ item: "0020", component: "HM-RM-620", description: "Gearbox cover", quantity: 1, unit: "PC" },
					{ item: "0030", component: "HM-RM-320", description: "Bearing kit", quantity: 2, unit: "PC" }
				]
			}
		],
		routings: [
			{
				id: "RT-100-A",
				material: "HM-FG-100",
				plant: "HM01",
				description: "Drive unit assembly",
				lotFrom: 1,
				lotTo: 9999,
				validFrom: "2024-01-01",
				validTo: "2099-12-31",
				operations: [
					{ operation: "0010", description: "Assemble drive", workCenter: "WC-ASM", duration: 2 },
					{ operation: "0020", description: "Test drive", workCenter: "WC-TEST", duration: 1 }
				]
			},
			{
				id: "RT-100-B",
				material: "HM-FG-100",
				plant: "HM01",
				description: "Drive unit line",
				lotFrom: 1,
				lotTo: 9999,
				validFrom: "2024-01-01",
				validTo: "2099-12-31",
				operations: [
					{ operation: "0010", description: "Line assembly", workCenter: "WC-ASL", duration: 1.5 },
					{ operation: "0020", description: "Test drive", workCenter: "WC-TEST", duration: 1 }
				]
			},
			{
				id: "RT-200",
				material: "HM-FG-200",
				plant: "HM01",
				description: "Cabinet assembly",
				lotFrom: 1,
				lotTo: 9999,
				validFrom: "2024-01-01",
				validTo: "2099-12-31",
				operations: [
					{ operation: "0010", description: "Fit board", workCenter: "WC-ELC", duration: 1.5 },
					{ operation: "0020", description: "Cabinet test", workCenter: "WC-TEST", duration: 1 }
				]
			},
			{
				id: "RT-210",
				material: "HM-SF-210",
				plant: "HM01",
				description: "Motor assembly",
				lotFrom: 1,
				lotTo: 9999,
				validFrom: "2024-01-01",
				validTo: "2099-12-31",
				operations: [
					{ operation: "0010", description: "Wind stator", workCenter: "WC-MOT", duration: 2 },
					{ operation: "0020", description: "Motor test", workCenter: "WC-TEST", duration: 1 }
				]
			},
			{
				id: "RT-300",
				material: "HM-FG-300",
				plant: "HM01",
				description: "Gearbox assembly",
				lotFrom: 1,
				lotTo: 9999,
				validFrom: "2024-01-01",
				validTo: "2099-12-31",
				operations: [
					{ operation: "0010", description: "Fit gears", workCenter: "WC-ASM", duration: 3 },
					{ operation: "0020", description: "Gearbox test", workCenter: "WC-TEST", duration: 1 }
				]
			}
		],
		marginKeys: [
			{ id: "000", floatBefore: 1, floatAfter: 1, releasePeriod: 2 },
			{ id: "001", floatBefore: 0, floatAfter: 0, releasePeriod: 1 }
		],
		mrpControllers: [
			{ id: "001", name: "Anna Keller" },
			{ id: "002", name: "Luca Meier" }
		],
		schedulers: [
			{ id: "010", name: "Marco Brunner" },
			{ id: "020", name: "Sofia Frei" }
		],
		refSets: [
			{
				id: "ROS-RW1",
				description: "Standard rework",
				operations: [
					{ operation: "0010", description: "Inspect", workCenter: "WC-RWK", duration: 1 },
					{ operation: "0020", description: "Rework", workCenter: "WC-RWK", duration: 2 },
					{ operation: "0030", description: "Final check", workCenter: "WC-TEST", duration: 0.5 }
				]
			}
		],
		units: ["PC", "KG", "H"]
	};
});
