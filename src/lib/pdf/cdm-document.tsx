import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import type { CppContent } from "@/server/actions/documents";

Font.registerHyphenationCallback((word) => [word]);

const AMBER = "#f59e0b";
const DARK = "#18181b";
const MID = "#3f3f46";
const LIGHT = "#71717a";
const WHITE = "#ffffff";
const PAGE_BG = "#fafafa";

const styles = StyleSheet.create({
  page: {
    backgroundColor: PAGE_BG,
    fontFamily: "Helvetica",
    paddingHorizontal: 48,
    paddingTop: 40,
    paddingBottom: 60,
    fontSize: 10,
    color: DARK,
    lineHeight: 1.55,
  },
  // ── Header ─────────────────────────────────────────────────────────
  headerBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 24,
    paddingBottom: 12,
    borderBottomWidth: 3,
    borderBottomColor: AMBER,
  },
  headerLeft: { flex: 1 },
  headerOrgName: { fontSize: 16, fontFamily: "Helvetica-Bold", color: DARK },
  headerTagline: { fontSize: 8, color: LIGHT, marginTop: 2 },
  headerRight: { alignItems: "flex-end" },
  headerDocTitle: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: AMBER,
    textTransform: "uppercase",
  },
  headerDocSub: { fontSize: 8, color: LIGHT, marginTop: 2 },

  // ── Info grid ──────────────────────────────────────────────────────
  infoGrid: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 24,
    backgroundColor: WHITE,
    borderRadius: 4,
    padding: 12,
    borderWidth: 1,
    borderColor: "#e4e4e7",
  },
  infoCol: { flex: 1 },
  infoRow: { marginBottom: 6 },
  infoLabel: {
    fontSize: 7.5,
    color: LIGHT,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 9.5,
    color: DARK,
    fontFamily: "Helvetica-Bold",
    marginTop: 1,
  },

  // ── CDM notice ─────────────────────────────────────────────────────
  cdmNotice: {
    backgroundColor: "#fffbeb",
    borderLeftWidth: 3,
    borderLeftColor: AMBER,
    padding: 8,
    marginBottom: 20,
  },
  cdmNoticeText: { fontSize: 8.5, color: "#92400e" },

  // ── Sections ───────────────────────────────────────────────────────
  section: { marginBottom: 18 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#e4e4e7",
  },
  sectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: AMBER,
    marginRight: 6,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: DARK,
  },
  sectionBody: { fontSize: 9.5, color: MID, lineHeight: 1.6 },

  // ── Footer ─────────────────────────────────────────────────────────
  footer: {
    position: "absolute",
    bottom: 24,
    left: 48,
    right: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#e4e4e7",
    paddingTop: 6,
  },
  footerText: { fontSize: 7.5, color: LIGHT },
});

interface Props {
  orgName: string;
  project: {
    name: string;
    reference?: string | null;
    clientName?: string | null;
    siteAddress?: string | null;
    startDate?: Date | null;
  };
  content: CppContent;
  generatedAt: Date;
}

export function CdmDocument({ orgName, project, content, generatedAt }: Props) {
  const startStr = project.startDate
    ? project.startDate.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not specified";

  const generatedStr = generatedAt.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.headerBar} fixed>
          <View style={styles.headerLeft}>
            <Text style={styles.headerOrgName}>{orgName}</Text>
            <Text style={styles.headerTagline}>Construction Phase Plan</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.headerDocTitle}>CDM 2015</Text>
            <Text style={styles.headerDocSub}>Construction Phase Plan</Text>
          </View>
        </View>

        {/* Project info grid */}
        <View style={styles.infoGrid}>
          <View style={styles.infoCol}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Project</Text>
              <Text style={styles.infoValue}>{project.name}</Text>
            </View>
            {project.reference && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Reference</Text>
                <Text style={styles.infoValue}>{project.reference}</Text>
              </View>
            )}
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Principal contractor</Text>
              <Text style={styles.infoValue}>{orgName}</Text>
            </View>
          </View>
          <View style={styles.infoCol}>
            {project.clientName && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Client</Text>
                <Text style={styles.infoValue}>{project.clientName}</Text>
              </View>
            )}
            {project.siteAddress && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Site address</Text>
                <Text style={styles.infoValue}>{project.siteAddress}</Text>
              </View>
            )}
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Start date</Text>
              <Text style={styles.infoValue}>{startStr}</Text>
            </View>
          </View>
          <View style={styles.infoCol}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Document date</Text>
              <Text style={styles.infoValue}>{generatedStr}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Version</Text>
              <Text style={styles.infoValue}>1.0 — AI assisted draft</Text>
            </View>
          </View>
        </View>

        {/* CDM compliance notice */}
        <View style={styles.cdmNotice}>
          <Text style={styles.cdmNoticeText}>
            This Construction Phase Plan has been prepared in accordance with
            the Construction (Design and Management) Regulations 2015. It must
            be reviewed and updated throughout the construction phase as the
            work progresses. This is an AI-assisted draft and must be reviewed
            by a competent person before use.
          </Text>
        </View>

        {/* Sections */}
        {content.sections.map((section) => (
          <View key={section.id} style={styles.section} wrap={false}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionDot} />
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
            <Text style={styles.sectionBody}>{section.content}</Text>
          </View>
        ))}

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>
            {orgName} — CDM 2015 Construction Phase Plan — {project.name}
          </Text>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}
