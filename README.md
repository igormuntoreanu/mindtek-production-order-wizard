# New Production Order

A freestyle SAPUI5 wizard for one fictional production order. It is a guided demo of the PP create flow for a production planner. It is not a copy of transaction CO01, and it does not run MRP, costing, release, or an availability check.

The company is **Helvetia Motion AG**, plant **HM01**. Data lives in the browser. A message strip says the changes are not saved. Create assigns a fictional order number and status **Created (CRTD)**. The order cannot be executed until it is released. A reload returns to an empty wizard.

SAPUI5 **1.136**, Horizon theme, UI5 CLI. The same shape as the other MindTek showcase apps.

## Run locally

```bash
npm install
npm start
```

Opens [http://localhost:8087/index.html](http://localhost:8087/index.html).

## What you can do

- Create a standard production order: material, plants, quantity, dates, BOM components, routing operations, then review and create.
- Create a rework order without a material: short text, MRP controller, production scheduler, a manual component list, and either one operation or a reference operation set.
- Scheduling is a simple duration schedule: backward from the finish date, forward from the start date, or from today. It does not claim finite capacity.

## Publishing on the MindTek site

The Work page lives in [mindtek](https://github.com/igormuntoreanu/mindtek). Its GitHub Pages workflow checks out each showcase app and copies `webapp/` into the site at `https://mindtek-ltd.com/production-order-wizard/`. This repository needs the app on `main` before that build can pick it up. Locally, run this app on port 8087 and the MindTek site on port 8080.
