import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: 'Helvetica' },
  header: { marginBottom: 20, borderBottom: 2, borderColor: '#15803d', paddingBottom: 10 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#15803d' },
  subtitle: { fontSize: 10, color: '#666', marginTop: 4 },
  section: { marginTop: 15 },
  sectionTitle: { fontSize: 13, fontWeight: 'bold', color: '#ea580c', marginBottom: 8, borderBottom: 1, borderColor: '#ea580c', paddingBottom: 4 },
  table: { width: '100%', marginTop: 6 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#15803d', padding: 6 },
  tableHeaderCell: { color: 'white', fontWeight: 'bold', fontSize: 9 },
  tableRow: { flexDirection: 'row', borderBottom: 1, borderColor: '#e5e7eb', padding: 6 },
  tableRowAlt: { flexDirection: 'row', backgroundColor: '#f9fafb', padding: 6, borderBottom: 1, borderColor: '#e5e7eb' },
  cell: { fontSize: 9 },
  footer: { position: 'absolute', bottom: 30, left: 40, right: 40, textAlign: 'center', fontSize: 8, color: '#999', borderTop: 1, borderColor: '#e5e7eb', paddingTop: 8 },
  totalBox: { backgroundColor: '#fef3c7', padding: 10, marginTop: 10, borderRadius: 4 },
  totalText: { fontSize: 12, fontWeight: 'bold', color: '#92400e' },
})

type Expense = {
  amount: number
  category: string
  description: string
  date: string
}

type Props = {
  dayKey: string
  userName: string
  content: {
    expenses: Expense[]
    total: number
    parCategorie: Record<string, number>
  }
}

export function GerantReportPDF({ dayKey, userName, content }: Props) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>🧱 Hopes Brick</Text>
          <Text style={styles.subtitle}>Rapport journalier — Gérant</Text>
          <Text style={styles.subtitle}>Date : {dayKey}</Text>
          <Text style={styles.subtitle}>Soumis par : {userName}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Résumé par catégorie</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Catégorie</Text>
              <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'right' }]}>Montant (FC)</Text>
            </View>
            {Object.entries(content.parCategorie).length === 0 ? (
              <View style={styles.tableRow}>
                <Text style={[styles.cell, { flex: 2, color: '#999' }]}>Aucune dépense</Text>
                <Text style={[styles.cell, { flex: 1, textAlign: 'right' }]}>0</Text>
              </View>
            ) : (
              Object.entries(content.parCategorie).map(([cat, amount], i) => (
                <View key={cat} style={i % 2 === 0 ? styles.tableRow : styles.tableRowAlt}>
                  <Text style={[styles.cell, { flex: 2 }]}>{cat}</Text>
                  <Text style={[styles.cell, { flex: 1, textAlign: 'right' }]}>
                    {amount.toLocaleString()}
                  </Text>
                </View>
              ))
            )}
          </View>
          <View style={styles.totalBox}>
            <Text style={styles.totalText}>
              Total des dépenses : {content.total.toLocaleString()} FC
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Détail des dépenses ({content.expenses.length})</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Date</Text>
              <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Catégorie</Text>
              <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Description</Text>
              <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'right' }]}>Montant</Text>
            </View>
            {content.expenses.length === 0 ? (
              <View style={styles.tableRow}>
                <Text style={[styles.cell, { flex: 1, color: '#999' }]}>—</Text>
              </View>
            ) : (
              content.expenses.map((e, i) => (
                <View key={i} style={i % 2 === 0 ? styles.tableRow : styles.tableRowAlt}>
                  <Text style={[styles.cell, { flex: 1 }]}>
                    {new Date(e.date).toLocaleDateString('fr-FR')}
                  </Text>
                  <Text style={[styles.cell, { flex: 1 }]}>{e.category}</Text>
                  <Text style={[styles.cell, { flex: 2 }]}>{e.description}</Text>
                  <Text style={[styles.cell, { flex: 1, textAlign: 'right' }]}>
                    {e.amount.toLocaleString()}
                  </Text>
                </View>
              ))
            )}
          </View>
        </View>

        <Text style={styles.footer}>
          Hopes Brick — Rapport généré automatiquement le {new Date().toLocaleString('fr-FR')}
        </Text>
      </Page>
    </Document>
  )
}