"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { BrandId, Order, OrderStatus } from "@/types/order"
import { useAlertSound } from "@/hooks/use-alert-sound"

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
const NEW_ORDER_INTERVAL = 15000 // Gera um novo pedido a cada 15s (simulação)

// Modelos usados para gerar pedidos aleatórios (simulação de fluxo real)
const ORDER_TEMPLATES: {
  brand: BrandId
  brandName: string
  origin: Order["origin"]
  originDetails: string
  items: { name: string; quantity: number; observations?: string }[]
}[] = [
  {
    brand: "bode",
    brandName: "Bode do Nô",
    origin: "Mesa",
    originDetails: "Mesa 07",
    items: [{ name: "Buchada de Bode", quantity: 1, observations: "Bem passada" }],
  },
  {
    brand: "bode",
    brandName: "Bode do Nô",
    origin: "iFood",
    originDetails: "iFood #4520",
    items: [
      { name: "Carne de Sol de Bode (Completa)", quantity: 1 },
      { name: "Baião de Dois", quantity: 1 },
    ],
  },
  {
    brand: "burguer",
    brandName: "Burguer do Nô",
    origin: "Delivery Próprio",
    originDetails: "App Grupo Nô",
    items: [{ name: "Smash Burguer Duplo", quantity: 2, observations: "Ponto bem passado" }],
  },
  {
    brand: "burguer",
    brandName: "Burguer do Nô",
    origin: "iFood",
    originDetails: "iFood #4531",
    items: [
      { name: "Combo Burguer do Nô (Cordeiro)", quantity: 1 },
      { name: "Onion Rings", quantity: 1 },
    ],
  },
  {
    brand: "italiano",
    brandName: "Italianô",
    origin: "Mesa",
    originDetails: "Mesa 12",
    items: [{ name: "Nhoque ao Molho Sugo", quantity: 1, observations: "Sem manjericão" }],
  },
  {
    brand: "italiano",
    brandName: "Italianô",
    origin: "Delivery Próprio",
    originDetails: "App Grupo Nô",
    items: [{ name: "Lasanha à Bolonhesa", quantity: 1 }],
  },
]

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS)
  const [selectedBrand, setSelectedBrand] = useState<BrandId | "all">("all")
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [now, setNow] = useState(() => Date.now())

  const { playAlert } = useAlertSound()

  // Referências para controlar contadores e alertas já disparados
  const nextIdRef = useRef(104)
  const itemIdRef = useRef(1000)
  const alertedIdsRef = useRef<Set<string>>(new Set())

  // Tick de tempo: atualiza "now" para recalcular atrasos periodicamente
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 5000)
    return () => clearInterval(interval)
  }, [])

  // Geração automática de novos pedidos (simulação do fluxo real)
  useEffect(() => {
    const interval = setInterval(() => {
      setOrders((current) => {
        const template = ORDER_TEMPLATES[Math.floor(Math.random() * ORDER_TEMPLATES.length)]
        const id = String(nextIdRef.current++)
        const newOrder: Order = {
          id,
          brand: template.brand,
          brandName: template.brandName,
          status: "pending",
          origin: template.origin,
          originDetails: template.originDetails,
          createdAt: new Date(),
          items: template.items.map((item) => ({
            ...item,
            id: `i${itemIdRef.current++}`,
          })),
        }

        console.log("[v0] [PostHog Capture] Evento: order_created", {
          orderId: newOrder.id,
          brand: newOrder.brand,
          origin: newOrder.origin,
        })

        return [...current, newOrder]
      })
    }, NEW_ORDER_INTERVAL)

    return () => clearInterval(interval)
  }, [])

  // Detecta pedidos que acabaram de estourar o SLA e dispara o som de alerta
  useEffect(() => {
    const lateActiveOrders = orders.filter((order) => {
      if (order.status === "ready") return false
      const minutes = Math.floor((now - new Date(order.createdAt).getTime()) / 60000)
      return minutes >= SLA_TIME_LIMIT
    })

    let hasNewLate = false
    for (const order of lateActiveOrders) {
      if (!alertedIdsRef.current.has(order.id)) {
        alertedIdsRef.current.add(order.id)
        hasNewLate = true
        console.log("[v0] [PostHog Capture] Evento: order_sla_breached", {
          orderId: order.id,
          brand: order.brand,
        })
      }
    }

    if (hasNewLate && soundEnabled) {
      playAlert()
    }
  }, [orders, now, soundEnabled, playAlert])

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

  // Retorna o pedido para a coluna anterior (usado após confirmação do usuário)
  const revertOrder = (orderId: string) => {
    setOrders((currentOrders) =>
      currentOrders.map((order) => {
        if (order.id !== orderId) return order

        let prevStatus: OrderStatus = order.status
        if (order.status === "ready") prevStatus = "preparing"
        else if (order.status === "preparing") prevStatus = "pending"

        console.log("[v0] [PostHog Capture] Evento: order_status_reverted", {
          orderId: order.id,
          brand: order.brand,
          fromStatus: order.status,
          toStatus: prevStatus,
        })

        return { ...order, status: prevStatus }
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
    revertOrder,
    slaTimeLimit: SLA_TIME_LIMIT,
    soundEnabled,
    setSoundEnabled,
  }
}
