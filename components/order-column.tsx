"use client"

import type { Order, OrderStatus } from "@/types/order"
import { OrderCard } from "@/components/order-card"

const BADGE_COLORS: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  preparing: "bg-blue-100 text-blue-800 border-blue-200",
  ready: "bg-emerald-100 text-emerald-800 border-emerald-200",
}

interface OrderColumnProps {
  title: string
  status: OrderStatus
  orders: Order[]
  onAdvance: (id: string) => void
  onRevert: (id: string) => void
  slaTimeLimit: number
}

export function OrderColumn({ title, status, orders, onAdvance, onRevert, slaTimeLimit }: OrderColumnProps) {
  const columnOrders = orders.filter((order) => order.status === status)

  return (
    <section className="flex max-h-[calc(100vh-160px)] min-w-[320px] max-w-[450px] flex-1 flex-col rounded-2xl border border-slate-200/60 bg-slate-50 p-4">
      <div className="mb-4 flex items-center justify-between border-b border-slate-200/80 pb-2">
        <h2 className="text-base font-bold tracking-tight text-slate-700">{title}</h2>
        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${BADGE_COLORS[status]}`}>
          {columnOrders.length} {columnOrders.length === 1 ? "pedido" : "pedidos"}
        </span>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pr-1">
        {columnOrders.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-white/50 p-4 text-center">
            <p className="text-sm font-semibold text-slate-400">Nenhum pedido por aqui</p>
            <p className="mt-1 text-xs text-slate-400/80">Estação de trabalho limpa.</p>
          </div>
        ) : (
          columnOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onAdvance={onAdvance}
              onRevert={onRevert}
              slaTimeLimit={slaTimeLimit}
            />
          ))
        )}
      </div>
    </section>
  )
}
