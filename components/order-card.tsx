"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, ChevronRight, Clock, ShoppingBag, Utensils } from "lucide-react"
import type { BrandId, Order } from "@/types/order"

const BRAND_STYLES: Record<BrandId, { badge: string; accent: string }> = {
  bode: { badge: "bg-orange-100 text-orange-800 border-orange-300", accent: "border-l-orange-500" },
  burguer: { badge: "bg-red-100 text-red-800 border-red-300", accent: "border-l-red-500" },
  italiano: { badge: "bg-emerald-100 text-emerald-800 border-emerald-300", accent: "border-l-emerald-500" },
}

interface OrderCardProps {
  order: Order
  onAdvance: (id: string) => void
  slaTimeLimit: number
}

export function OrderCard({ order, onAdvance, slaTimeLimit }: OrderCardProps) {
  const [minutesElapsed, setMinutesElapsed] = useState(0)

  useEffect(() => {
    const calculateTime = () => {
      const differenceInMs = Date.now() - new Date(order.createdAt).getTime()
      setMinutesElapsed(Math.floor(differenceInMs / 60000))
    }
    calculateTime()
    const interval = setInterval(calculateTime, 60000)
    return () => clearInterval(interval)
  }, [order.createdAt])

  const isLate = minutesElapsed >= slaTimeLimit
  const styles = BRAND_STYLES[order.brand]

  return (
    <article
      className={`rounded-xl border-2 border-l-4 bg-white p-4 shadow-sm transition-all duration-200 ${styles.accent} ${
        isLate
          ? "animate-pulse border-red-500 bg-red-50/30 shadow-md shadow-red-100"
          : "border-slate-200 hover:border-slate-300 hover:shadow-md"
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <span className={`rounded-full border px-2 py-0.5 text-xs font-bold ${styles.badge}`}>{order.brandName}</span>
          <span className="text-sm font-bold text-slate-500">#{order.id}</span>
        </div>
        <div
          className={`flex items-center gap-1 text-xs font-semibold ${isLate ? "font-bold text-red-600" : "text-slate-500"}`}
        >
          {isLate ? <AlertTriangle className="h-3.5 w-3.5 text-red-600" /> : <Clock className="h-3.5 w-3.5" />}
          <span>{minutesElapsed} min</span>
        </div>
      </div>

      <div className="my-3 flex items-center gap-1.5 rounded-md bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-600">
        {order.origin === "Mesa" ? (
          <Utensils className="h-3.5 w-3.5 text-slate-500" />
        ) : (
          <ShoppingBag className="h-3.5 w-3.5 text-slate-500" />
        )}
        <span>
          {order.origin}: <strong className="text-slate-900">{order.originDetails}</strong>
        </span>
      </div>

      <div className="my-4 min-h-[60px] space-y-2.5">
        {order.items.map((item) => (
          <div key={item.id} className="text-sm leading-tight">
            <span className="font-medium text-slate-800">
              <span className="mr-1.5 rounded bg-slate-100 px-1.5 py-0.5 font-extrabold text-slate-900">
                {item.quantity}x
              </span>
              {item.name}
            </span>
            {item.observations && (
              <p className="mt-1 w-full rounded border border-red-100 bg-red-50 px-2 py-1 text-xs font-medium text-red-600">
                {"⚠️ Obs: "}
                {item.observations}
              </p>
            )}
          </div>
        ))}
      </div>

      {order.status !== "ready" && (
        <button
          onClick={() => onAdvance(order.id)}
          className={`mt-2 flex h-9 w-full items-center justify-center gap-1 rounded-lg text-sm font-semibold transition-colors focus:outline-none ${
            isLate ? "bg-red-600 text-white hover:bg-red-700" : "bg-slate-900 text-white hover:bg-slate-800"
          }`}
        >
          {order.status === "pending" ? "Preparar" : "Concluir"} <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </article>
  )
}
