# StockPilot AI — Bug Report (Stage 11)

| Bug ID | Module | Severity | Description | Root Cause | Fix Implemented | Status |
|---|---|---|---|---|---|---|
| B-01 | Stage 6 Products | HIGH | Edit/Restore actions clipped or hidden | Actions were inside `Dropdown` in `overflow-x-auto` table | Replaced with visible `Pencil` and `ArchiveRestore` buttons + `RestoreProductModal` | FIXED |
| B-02 | Stage 7/9 MongoDB | HIGH | `ReplicaSetNoPrimary` 5s timeout on Atlas | `serverSelectionTimeoutMS=5000` too short for Atlas cold selection | Increased to `30000` in `mongodb.py` | FIXED |
| B-03 | Stage 9 Gemini | HIGH | `gemini-2.5-flash` returned `404 NOT_FOUND` | Model unavailable for configured API key | Updated default to `gemini-flash-lite-latest` | FIXED |
