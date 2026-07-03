"use client"

import { useMemo, useState } from "react"
import type { BrandId, Order, OrderStatus } from "@/types/order"

const INITIAL_ORDERS: Order[] = [
  {
    id: "101",
    brand: "bode",
    brandName: "Bode do Nô",
    status: "pending",
    origin: "Mesa",
    originDetails: "Mesa 04",
    createdAt: new Date(Date.now() - 2 * 60000), // 2 min atrás
    items: [
      { id: "i1", name: "Carne de Sol de Bode (Completa)", quantity: 1, observations: "Pirão bem quente" },
      { id: "i2", name: "Queijo Coalho Assado", quantity: 2 },
    ],
  },
  {
    id: "102",
    brand: "burguer",
    brandName: "Burguer do Nô",
    status: "preparing",
    origin: "iFood",
    originDetails: "iFood #4512",
    createdAt: new Date(Date.now() - 22 * 60000), // 22 min atrás (Alerta SLA!)
    items: [
      { id: "i3", name: "Combo Burguer do Nô (Cordeiro)", quantity: 1, observations: "Sem cebola roxa" },
      { id: "i4", name: "Batata Frita Tradicional", quantity: 1 },
    ],
  },
  {
    id: "103",
    brand: "italiano",
    brandName: "Italianô",
    status: "preparing",
    origin: "Delivery Próprio",
    originDetails: "App Grupo Nô",
    createdAt: new Date(Date.now() - 10 * 60000), // 10 min atrás
    items: [{ id: "i5", name: "Fettuccine ao Molho de Nata com Camarão", quantity: 1 }],
  },
]

const SLA_TIME_LIMIT = 20 // 20 minutos de limite de tempo (SLA)

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS)
  const [selectedBrand, setSelectedBrand] = useState<BrandId | "all">("all")

  // Avança o status do pedido + Simulação de captura de evento (PostHog)
  const advanceOrder = (orderId: string) => {
    setOrders((currentOrders) =>
      currentOrders.map((order) => {
        if (order.id !== orderId) return order

        let nextStatus: OrderStatus = order.status
        if (order.status === "pending") nextStatus = "preparing"
        else if (order.status === "preparing") nextStatus = "ready"

        // Simulação de captura PostHog
        console.log("[v0] [PostHog Capture] Evento: order_status_advanced", {
          orderId: order.id,
          brand: order.brand,
          fromStatus: order.status,
          toStatus: nextStatus,
          timeSpentMin: Math.round((Date.now() - order.createdAt.getTime()) / 60000),
        })

        return { ...order, status: nextStatus }
      }),
    )
  }

  // Lista completa (para os contadores) e lista filtrada (para as colunas)
  const filteredOrders = useMemo(
    () => orders.filter((order) => selectedBrand === "all" || order.brand === selectedBrand),
    [orders, selectedBrand],
  )

  return {
    orders: filteredOrders,
    allOrders: orders,
    selectedBrand,
    setSelectedBrand,
    advanceOrder,
    slaTimeLimit: SLA_TIME_LIMIT,
  }
}
