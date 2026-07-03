"use client"

import { Eye, Filter, LayoutDashboard, Volume2, VolumeX } from "lucide-react"
import { useOrders } from "@/hooks/use-orders"
import { OrderColumn } from "@/components/order-column"
import type { BrandId } from "@/types/order"

export default function KDSPage() {
  const {
    orders,
    allOrders,
    selectedBrand,
    setSelectedBrand,
    advanceOrder,
    revertOrder,
    slaTimeLimit,
    soundEnabled,
    setSoundEnabled,
  } = useOrders()

  // Lista de marcas para renderizar os botões de filtro
  const brands: { id: BrandId | "all"; name: string; countColor: string }[] = [
    { id: "all", name: "Todos os Pedidos", countColor: "bg-slate-200 text-slate-800" },
    { id: "bode", name: "Bode do Nô", countColor: "bg-orange-500 text-white" },
    { id: "burguer", name: "Burguer do Nô", countColor: "bg-red-500 text-white" },
    { id: "italiano", name: "Italianô", countColor: "bg-emerald-500 text-white" },
  ]

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-slate-100 font-sans text-slate-900">
      {/* 1. CABEÇALHO PRINCIPAL DO SISTEMA */}
      <header className="z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-amber-500 p-2 text-white">
            <LayoutDashboard className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight text-slate-800">Painel Operacional KDS</h1>
            <p className="text-xs font-medium text-slate-400">Grupo Bode do Nô • Linha de Produção</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* BOTÃO DE SOM DE ALERTA */}
          <button
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? "Desativar som de alerta" : "Ativar som de alerta"}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              soundEnabled
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100"
            }`}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {soundEnabled ? "Som Ativo" : "Som Mudo"}
          </button>

          {/* INDICADOR DE SLA / MONITORAMENTO */}
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            <span>
              SLA Monitorado: <strong>{slaTimeLimit} min</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span className="flex items-center gap-1 text-[11px] text-slate-400">
              <Eye className="h-3 w-3" /> PostHog Ativo
            </span>
          </div>
        </div>
      </header>

      {/* 2. BARRA DE FILTROS DE MARCA (MULTIMARCA) */}
      <nav
        className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-3"
        aria-label="Filtro por Marca"
      >
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <div className="mr-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Filter className="h-3.5 w-3.5" />
            <span>Filtrar:</span>
          </div>

          {brands.map((brand) => {
            const isActive = selectedBrand === brand.id
            const count = brand.id === "all" ? allOrders.length : allOrders.filter((o) => o.brand === brand.id).length
            return (
              <button
                key={brand.id}
                onClick={() => setSelectedBrand(brand.id)}
                className={`whitespace-nowrap rounded-xl border px-4 py-2 text-sm font-bold transition-all duration-150 ${
                  isActive
                    ? "scale-[1.02] border-slate-900 bg-slate-900 text-white shadow-sm"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>{brand.name}</span>
                  <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${brand.countColor}`}>
                    {count}
                  </span>
                </div>
              </button>
            )
          })}
        </div>

        {/* Contador Geral Rápido */}
        <div className="hidden text-xs font-medium text-slate-400 md:block">
          Total carregado: <strong className="text-slate-700">{allOrders.length} pedidos ativos</strong>
        </div>
      </nav>

      {/* 3. GRID DAS COLUNAS OPERACIONAIS */}
      <main className="flex flex-1 select-none items-start justify-start gap-5 overflow-x-auto p-6">
        <OrderColumn
          title="📥 1. Recebidos"
          status="pending"
          orders={orders}
          onAdvance={advanceOrder}
          onRevert={revertOrder}
          slaTimeLimit={slaTimeLimit}
        />
        <OrderColumn
          title="🍳 2. Em Preparo"
          status="preparing"
          orders={orders}
          onAdvance={advanceOrder}
          onRevert={revertOrder}
          slaTimeLimit={slaTimeLimit}
        />
        <OrderColumn
          title="✅ 3. Prontos para Despache"
          status="ready"
          orders={orders}
          onAdvance={advanceOrder}
          onRevert={revertOrder}
          slaTimeLimit={slaTimeLimit}
        />
      </main>
    </div>
  )
}
