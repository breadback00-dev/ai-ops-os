import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import type { DiaryCategory } from "@prisma/client";

// Use built-in Helvetica — no font registration needed
Font.registerHyphenationCallback((word) => [word]);

const COLOURS = {
  black: "#0f0f0f",
  darkGrey: "#374151",
  midGrey: "#6b7280",
  lightGrey: "#f3f4f6",
  border: "#e5e7eb",
  amber: "#d97706",
  amberLight: "#fef3c7",
};

const s = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 9,
    color: COLOURS.black,
    paddingTop: 48,
    paddingBottom: 56,
    paddingHorizontal: 48,
  },

  // ── Header ──────────────────────────────────────────────
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 16,
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: COLOURS.amber,
  },
  brandName: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: COLOURS.amber,
  },
  docTitle: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: COLOURS.black,
  },

  // ── Project info grid ───────────────────────────────────
  infoGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
    backgroundColor: COLOURS.lightGrey,
    padding: 12,
    borderRadius: 4,
  },
  infoCol: { flex: 1, gap: 6 },
  infoRow: { flexDirection: "row", gap: 4 },
  infoLabel: {
    fontFamily: "Helvetica-Bold",
    color: COLOURS.midGrey,
    width: 56,
    fontSize: 8,
  },
  infoValue: { flex: 1, color: COLOURS.darkGrey },

  // ── Category section ────────────────────────────────────
  section: { marginBottom: 14 },
  sectionHeader: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
    color: COLOURS.amber,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 6,
    paddingBottom: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: COLOURS.border,
  },

  // ── Entry ───────────────────────────────────────────────
  entry: {
    marginBottom: 8,
    paddingLeft: 10,
    borderLeftWidth: 2,
    borderLeftColor: COLOURS.border,
  },
  entryNotes: { color: COLOURS.black, lineHeight: 1.5 },
  aiLabel: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.5,
    color: COLOURS.amber,
    marginTop: 4,
    marginBottom: 2,
  },
  aiText: {
    color: COLOURS.darkGrey,
    lineHeight: 1.5,
    fontFamily: "Helvetica-Oblique",
  },

  // ── Footer ──────────────────────────────────────────────
  footer: {
    position: "absolute",
    bottom: 28,
    left: 48,
    right: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.5,
    borderTopColor: COLOURS.border,
    paddingTop: 6,
  },
  footerText: { fontSize: 7.5, color: COLOURS.midGrey },
  pageNumber: { fontSize: 7.5, color: COLOURS.midGrey },
});

const CATEGORY_LABELS: Record<DiaryCategory, string> = {
  WORK_CARRIED_OUT: "Work Carried Out",
  PLANT_AND_EQUIPMENT: "Plant & Equipment",
  DELIVERIES: "Deliveries",
  HEALTH_AND_SAFETY: "Health & Safety",
  VISITORS: "Visitors",
  DELAYS: "Delays",
  INSTRUCTIONS_RECEIVED: "Instructions Received",
  OTHER: "Other",
};

// ── Category order for consistent PDF layout ────────────────
const CATEGORY_ORDER: DiaryCategory[] = [
  "WORK_CARRIED_OUT",
  "PLANT_AND_EQUIPMENT",
  "DELIVERIES",
  "HEALTH_AND_SAFETY",
  "VISITORS",
  "DELAYS",
  "INSTRUCTIONS_RECEIVED",
  "OTHER",
];

export type DiaryEntryData = {
  id: string;
  category: DiaryCategory;
  notes: string;
  aiEnhanced: string | null;
  worker: { name: string } | null;
};

export type SiteDiaryDocumentProps = {
  organisationName: string;
  project: {
    name: string;
    reference: string | null;
    clientName: string | null;
    siteAddress: string | null;
  };
  date: string; // YYYY-MM-DD
  weather: string | null;
  entries: DiaryEntryData[];
  generatedAt: string;
};

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  if (!value) return null;
  return (
    <View style={s.infoRow}>
      <Text style={s.infoLabel}>{label}</Text>
      <Text style={s.infoValue}>{value}</Text>
    </View>
  );
}

export function SiteDiaryDocument({
  organisationName,
  project,
  date,
  weather,
  entries,
  generatedAt,
}: SiteDiaryDocumentProps) {
  const formattedDate = new Date(`${date}T00:00:00.000Z`).toLocaleDateString(
    "en-GB",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    },
  );

  // Group entries by category, preserving display order
  const grouped = CATEGORY_ORDER.reduce(
    (acc, cat) => {
      const items = entries.filter((e) => e.category === cat);
      if (items.length > 0) acc[cat] = items;
      return acc;
    },
    {} as Record<DiaryCategory, DiaryEntryData[]>,
  );

  return (
    <Document
      title={`Site Diary — ${project.name} — ${formattedDate}`}
      author={organisationName}
    >
      <Page size="A4" style={s.page}>
        {/* Header */}
        <View style={s.headerRow}>
          <Text style={s.brandName}>{organisationName}</Text>
          <Text style={s.docTitle}>SITE DIARY</Text>
        </View>

        {/* Project info */}
        <View style={s.infoGrid}>
          <View style={s.infoCol}>
            <InfoRow label="Project" value={project.name} />
            <InfoRow label="Ref" value={project.reference} />
            <InfoRow label="Client" value={project.clientName} />
          </View>
          <View style={s.infoCol}>
            <InfoRow label="Date" value={formattedDate} />
            <InfoRow label="Weather" value={weather ?? "Not recorded"} />
            <InfoRow label="Address" value={project.siteAddress} />
          </View>
        </View>

        {/* Entries by category */}
        {Object.entries(grouped).map(([cat, catEntries]) => (
          <View key={cat} style={s.section} wrap={false}>
            <Text style={s.sectionHeader}>
              {CATEGORY_LABELS[cat as DiaryCategory]}
            </Text>
            {catEntries.map((entry) => (
              <View key={entry.id} style={s.entry}>
                {entry.worker && (
                  <Text
                    style={{
                      fontSize: 7.5,
                      color: COLOURS.midGrey,
                      marginBottom: 2,
                    }}
                  >
                    {entry.worker.name}
                  </Text>
                )}
                <Text style={s.entryNotes}>{entry.notes}</Text>
                {entry.aiEnhanced && (
                  <>
                    <Text style={s.aiLabel}>AI ENHANCED</Text>
                    <Text style={s.aiText}>{entry.aiEnhanced}</Text>
                  </>
                )}
              </View>
            ))}
          </View>
        ))}

        {/* Footer */}
        <View style={s.footer} fixed>
          <Text style={s.footerText}>
            Generated by AI Ops OS · {generatedAt}
          </Text>
          <Text
            style={s.pageNumber}
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}
