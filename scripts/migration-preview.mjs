import { readFileSync } from "node:fs";

const before = JSON.parse(readFileSync("drizzle/meta/0001_snapshot.json","utf8"));
const snapshot = JSON.parse(readFileSync("drizzle/meta/0002_snapshot.json","utf8"));
const journal = JSON.parse(readFileSync("drizzle/meta/_journal.json","utf8"));
const tables = Object.entries(snapshot.tables).filter(([key,value]) => JSON.stringify(value) !== JSON.stringify(before.tables[key]));
console.log("migration-meta",JSON.stringify({id:snapshot.id,entry:journal.entries.at(-1),keys:Object.keys(snapshot.tables)}));
for (const [name,table] of tables) console.log("migration-table",JSON.stringify([name,table]));
console.log("migration-sql",JSON.stringify(readFileSync("drizzle/0002_recovery.sql","utf8")));
