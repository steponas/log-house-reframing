import { round, sectionLabel, type Member } from "./geometry";
import { t, type TranslationKey } from "./i18n";
import type { TimberKey } from "./config";

export interface CutListRow {
  nameKey: TranslationKey;
  section: TimberKey;
  length: number;
  count: number;
  totalM: number;
}

export function cutListRows(members: Member[]): CutListRow[] {
  const groups = new Map<string, CutListRow>();
  members
    .filter((member) => member.layer !== "Ghost house" && member.includeInCutList !== false)
    .forEach((member) => {
      const length = Math.round(member.cutLength * 2) / 2;
      const key = `${member.nameKey}|${member.section}|${length}`;
      const current = groups.get(key);
      if (current) {
        current.count += 1;
        current.totalM = round((current.length * current.count) / 100, 2);
      } else {
        groups.set(key, {
          nameKey: member.nameKey,
          section: member.section,
          length,
          count: 1,
          totalM: round(length / 100, 2),
        });
      }
    });
  return [...groups.values()].sort(
    (a, b) => t(a.nameKey).localeCompare(t(b.nameKey)) || a.length - b.length,
  );
}

export function cutListCsv(rows: CutListRow[]): string {
  const header = [t("cut.col.name"), t("cut.col.section"), t("cut.col.length"), t("cut.col.count"), t("cut.col.total")]
    .map(csvCell)
    .join(",");
  const body = rows.map((row) =>
    [t(row.nameKey), sectionLabel(row.section), row.length.toFixed(1), row.count, row.totalM.toFixed(2)]
      .map(csvCell)
      .join(","),
  );
  return [header, ...body].join("\n");
}

function csvCell(value: string | number): string {
  return `"${String(value).replaceAll('"', '""')}"`;
}

export function assemblyCounts(members: Member[]): Record<string, number> {
  return members
    .filter((member) => member.layer !== "Ghost house" && member.includeInCutList !== false)
    .reduce<Record<string, number>>((counts, member) => {
      counts[member.assembly] = (counts[member.assembly] ?? 0) + 1;
      return counts;
    }, {});
}
