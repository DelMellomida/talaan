# Question 001 — Data Layer to Architect via Orchestrator

**Blocking?** Dexie storage and XLSX implementation need dependencies. JSON, CSV, encryption and validation can proceed independently.

## Question

Please add `dexie` and `exceljs` as runtime dependencies and `fake-indexeddb` as a development dependency in the root package and lockfile. Please provide the dependency commit so it can be integrated without changing files outside the Data Layer lane.

## Options

1. Use Dexie as required, lazy-load ExcelJS for local XLSX processing, and use fake-indexeddb for repository tests.
2. Use two dedicated XLSX libraries for reading and writing instead of ExcelJS, with Dexie and fake-indexeddb unchanged.

## My recommendation and why

Use option 1. ExcelJS provides a single browser-capable reader and writer and can remain outside the initial app bundle. Its input and output are in-memory; no remote fetch is needed. Verify version, licensing, audit and browser build in the dependency commit.
