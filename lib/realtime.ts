'use client'

import { createClient } from '@/lib/supabase/client'

type RealtimeCallback = () => void

/**
 * Écoute les changements sur les tables financières et de stock.
 * Dès qu'une donnée change, le callback est appelé.
 */
export function subscribeToChanges(
  callback: RealtimeCallback
): () => void {
  const supabase = createClient()

  const channel = supabase
    .channel('dashboard-changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'Sale' },
      callback
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'Expense' },
      callback
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'Debt' },
      callback
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'DebtPayment' },
      callback
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'Product' },
      callback
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'CementStock' },
      callback
    )
    .subscribe()

  // Retourne une fonction pour se désabonner
  return () => {
    supabase.removeChannel(channel)
  }
}