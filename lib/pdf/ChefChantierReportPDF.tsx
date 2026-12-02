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
  stockCard: { flexDirection: 'row', justifyContent: 'space-between', padding: 8, border: 1, borderColor: '#d1d5db', borderRadius: 4, marginBottom: 4 },
})

type Movement = {
  productName: string
  type: string
  quantity: number
  reason: string
  date: string
}

type Props = {
  dayKey: string
  userName: string
  content: {
    movements: Movement[]
    productsSnapshot: { name: string; stock: number }[]
    cement: { purchased: number; used: number; remaining: number }
  }
}

export function ChefChantierReportPDF({ dayKey, userName, content }: Props) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>🧱 Hopes Brick</Text>
          <Text style={styles.subtitle}>Rapport journalier — Chef de chantier</Text>
          <Text style={styles.subtitle}>Date : {dayKey}</Text>
          <Text style={styles.subtitle}>Soumis par : {userName}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mouvements de stock ({content.movements.length})</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Type</Text>
              <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Produit</Text>
              <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'right' }]}>Qté</Text>
              <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Raison</Text>
            </View>
            {content.movements.length === 0 ? (
              <View style={styles.tableRow}>
                <Text style={[styles.cell, { flex: 6, color: '#999' }]}>Aucun mouvement</Text>
              </View>
            ) : (
              content.movements.map((m, i) => (
                <View key={i} style={i % 2 === 0 ? styles.tableRow : styles.tableRowAlt}>
                  <Text style={[styles.cell, { flex: 1 }]}>{m.type === 'IN' ? 'Entrée' : 'Sortie'}</Text>
                  <Text style={[styles.cell, { flex: 2 }]}>{m.productName}</Text>
                  <Text style={[styles.cell, { flex: 1, textAlign: 'right' }]}>{m.quantity}</Text>
                  <Text style={[styles.cell, { flex: 2 }]}>{m.reason}</Text>
                </View>
              ))
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>État du stock en fin de journée</Text>
          {content.productsSnapshot.map((p, i) => (
            <View key={i} style={styles.stockCard}>
              <Text style={styles.cell}>{p.name}</Text>
              <Text style={[styles.cell, { fontWeight: 'bold', color: '#15803d' }]}>{p.stock}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ciment</Text>
          <View style={styles.stockCard}>
            <Text style={styles.cell}>Sacs achetés (total)</Text>
            <Text style={styles.cell}>{content.cement.purchased}</Text>
          </View>
          <View style={styles.stockCard}>
            <Text style={styles.cell}>Sacs utilisés (total)</Text>
            <Text style={styles.cell}>{content.cement.used}</Text>
          </View>
          <View style={styles.stockCard}>
            <Text style={[styles.cell, { fontWeight: 'bold' }]}>Sacs restants</Text>
            <Text style={[styles.cell, { fontWeight: 'bold', color: '#15803d' }]}>
              {content.cement.remaining}
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>
          Hopes Brick — Rapport généré automatiquement le {new Date().toLocaleString('fr-FR')}
        </Text>
      </Page>
    </Document>
  )
}