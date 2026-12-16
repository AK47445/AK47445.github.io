# Floe

A working model of an Apache Iceberg table that runs in your browser. Run SQL against it and watch what the table format does underneath.

**Live:** [ayank.org/floe](https://ayank.org/floe/) · [How to use it](https://ayank.org/floe/how-to-use/) · [Guided tour](https://ayank.org/floe/#tour)

Most people only see the SQL side of a lakehouse table. Floe shows the storage side: every snapshot, manifest list, manifest, data file and delete file the table writes, and which of them each query actually reads.

- **Snapshots and time travel.** Every commit makes a new snapshot. Query any of them with `VERSION AS OF` (an id or a tag) or `TIMESTAMP AS OF`. Time travel uses the schema the table had at that point.
- **Copy-on-write vs merge-on-read.** Updates and deletes either rewrite every affected file or write small position-delete files. The result explains how many rows were copied or how many positions were recorded.
- **Scan planning and pruning.** Every query shows which manifests were skipped by partition range, which files were skipped by partition value or by column min/max, and which delete files were applied.
- **Schema evolution.** Add, rename and drop columns. Columns are tracked by field ID, so nothing gets rewritten, and older files read new columns as NULL.
- **Partition evolution.** Add, drop or replace partition fields (`year`, `month`, `day`, `hour`, `bucket`, `truncate`, identity). Old files keep their old spec, new ones use the new spec, and queries read both.
- **Maintenance.** `rewrite_data_files` (compaction), `rewrite_manifests`, and `expire_snapshots`, which deletes the files nothing needs anymore.
- **Branches and tags.** Write to `orders.branch_<name>`, then `fast_forward` main to publish. Roll main back with `rollback_to_snapshot` or `set_current_snapshot`.
- **Metadata tables.** `orders.snapshots`, `.history`, `.files`, `.manifests`, `.partitions`, `.refs` and more.
- **Real metadata.json.** Every version of the table's metadata file, using Iceberg's field names.

It starts with a made-up `sales.orders` table: about 180 orders from September to November 2026, six snapshots, partitioned by `month(order_ts)`.

## How it works

`engine.js` (no dependencies) has two parts:

1. **The table.** An in-memory object store and an Iceberg v2-style table on top of it: schemas with field IDs, partition specs with transforms, snapshots with sequence numbers and summaries, manifest lists, manifests with partition summaries and ADDED/EXISTING/DELETED entries (reused until something in them changes), data files with per-column min/max/null stats, position-delete files, refs, and a new metadata.json for every change.
2. **The SQL.** A tokenizer, a recursive-descent parser, a scan planner that prunes in three stages (manifest partition ranges → file partition values → column stats), and an executor for SELECT (filters, grouping, aggregates, ordering), DML, DDL and the `CALL system.*` procedures.

`index.html` is the page: the console, the snapshot graph, the storage view, the metadata tree, the JSON viewer, and the guided tour.

### Simplified on purpose

Files are JavaScript objects, not Parquet or Avro. The target file size is counted in rows (`floe.target-file-rows`, default 60) so small files are easy to see. Bucketing uses FNV hashing instead of Murmur3. Compaction keeps each partition in the spec it was written with. There's no catalog service, and the table clock is simulated.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page and the guided tour |
| `engine.js` | The table model, SQL parser, scan planner and executor (works in the browser and in Node) |
| `how-to-use/index.html` | Plain-English guide: the idea, the screen, walkthroughs, the SQL it supports |

Everything runs in the browser. The table is saved in local storage only.
