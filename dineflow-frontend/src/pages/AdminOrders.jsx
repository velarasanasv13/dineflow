import { useState, useEffect, useCallback } from 'react'
import { getAllOrders, updateOrderStatus } from '../api/adminOrders'

const STATUS_OPTIONS = ['ALL', 'PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED', 'CANCELLED']

const STATUS_BADGE = {
  PENDING:   'bg-yellow-100 text-yellow-800 border-yellow-200',
  CONFIRMED: 'bg-blue-100   text-blue-800   border-blue-200',
  PREPARING: 'bg-orange-100 text-orange-800 border-orange-200',
  READY:     'bg-green-100  text-green-800  border-green-200',
  SERVED:    'bg-purple-100 text-purple-800 border-purple-200',
  COMPLETED: 'bg-gray-100   text-gray-700   border-gray-200',
  CANCELLED: 'bg-red-100    text-red-800    border-red-200',
}

const PAYMENT_BADGE = {
  UNPAID: 'bg-red-100 text-red-700 border-red-200',
  PAID:   'bg-green-100 text-green-700 border-green-200',
}

function fmt(dt) {
  if (!dt) return '-'
  return new Date(dt).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export default function AdminOrders() {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [tableFilter,  setTableFilter]  = useState('')
  const [expanded, setExpanded] = useState(null)
  const [busy, setBusy] = useState({})

  const load = useCallback(async () => {
    try {
      const res = await getAllOrders(statusFilter !== 'ALL' ? { status: statusFilter } : {})
      setOrders(res.data.data || [])
    } catch (e) {
      console.error('Orders load error', e)
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => { load() }, [load])

  const handleStatus = async (orderId, status, paymentStatus) => {
    setBusy(b => ({ ...b, [orderId]: true }))
    try {
      await updateOrderStatus(orderId, { status, paymentStatus })
      await load()
    } finally {
      setBusy(b => { const n = { ...b }; delete n[orderId]; return n })
    }
  }

  const filtered = orders.filter(o => {
    const q = search.toLowerCase()
    const matchSearch = !q ||
      o.orderNumber?.toLowerCase().includes(q) ||
      o.customerName?.toLowerCase().includes(q) ||
      o.tableNumber?.toLowerCase().includes(q)
    const matchTable = !tableFilter || o.tableNumber?.toLowerCase().includes(tableFilter.toLowerCase())
    return matchSearch && matchTable
  })

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
            <span>📋</span> Orders Management
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Real-time dine-in orders, kitchen statuses and billing controls
          </p>
        </div>
        <div className="text-xs text-gray-500 font-medium">
          Showing {filtered.length} of {orders.length} orders
        </div>
      </div>

      {/* Filters (Responsive Stack on Mobile, Flex on Desktop) */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3 sm:p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-end">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-gray-600 mb-1">Search Orders</label>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Order #, customer, table…"
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs sm:text-sm focus:ring-2 focus:ring-orange-300 outline-none"
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 md:flex md:items-end">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs sm:text-sm focus:ring-2 focus:ring-orange-300 outline-none bg-white"
            >
              {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Table</label>
            <input
              value={tableFilter}
              onChange={e => setTableFilter(e.target.value)}
              placeholder="e.g. T-01"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs sm:text-sm focus:ring-2 focus:ring-orange-300 outline-none"
            />
          </div>
          <button
            onClick={load}
            className="col-span-2 sm:col-span-1 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white text-xs sm:text-sm px-4 py-2 rounded-xl font-bold transition-colors flex items-center justify-center gap-1 shadow-sm h-[38px] md:h-auto"
          >
            <span>🔄</span> Refresh
          </button>
        </div>
      </div>

      {/* ── MOBILE CARD VIEW (< md) ──────────────────────────────────── */}
      <div className="block md:hidden space-y-3">
        {loading ? (
          <div className="text-center py-12 text-gray-400 text-sm">Loading orders…</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm bg-white rounded-2xl border p-6">
            No orders found matching filters.
          </div>
        ) : (
          filtered.map(order => {
            const isExp = expanded === order.id
            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-4 space-y-3"
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-gray-900 text-sm">
                      {order.orderNumber}
                    </span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="bg-orange-100 text-orange-900 text-xs font-bold px-2 py-0.5 rounded-md">
                        {order.tableNumber}
                      </span>
                      <span className="text-xs text-gray-600 font-medium">
                        👤 {order.customerName}
                      </span>
                    </div>
                  </div>

                  <div className="text-right flex flex-col items-end gap-1">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${STATUS_BADGE[order.status] || 'bg-gray-100 text-gray-700'}`}>
                      {order.status}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${PAYMENT_BADGE[order.paymentStatus] || 'bg-gray-100'}`}>
                      {order.paymentStatus}
                    </span>
                  </div>
                </div>

                {/* Amount & Time */}
                <div className="flex items-center justify-between text-xs pt-2 border-t border-gray-100 text-gray-500">
                  <span>{order.items?.length || 0} items &bull; {fmt(order.createdAt)}</span>
                  <span className="text-base font-extrabold text-gray-900">
                    ₹{Number(order.totalAmount).toFixed(2)}
                  </span>
                </div>

                {/* Collapsible Items preview */}
                <div>
                  <button
                    onClick={() => setExpanded(isExp ? null : order.id)}
                    className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
                  >
                    <span>{isExp ? '▲ Hide items' : `▼ View ${order.items?.length || 0} items`}</span>
                  </button>

                  {isExp && (
                    <div className="mt-2 bg-orange-50/70 rounded-xl p-3 space-y-2 border border-orange-100">
                      {(order.items || []).map(item => (
                        <div key={item.id} className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-gray-800">
                            {item.quantity}× {item.dishName}
                          </span>
                          <span className="text-gray-500 font-medium">
                            ₹{Number(item.price).toFixed(2)}
                          </span>
                        </div>
                      ))}
                      {order.specialInstructions && (
                        <p className="text-[11px] text-amber-900 bg-amber-100/70 p-1.5 rounded-lg italic">
                          📝 {order.specialInstructions}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="pt-2 border-t border-gray-100 flex flex-wrap gap-1.5">
                  {order.status === 'PENDING' && (
                    <QuickBtn label="Confirm" color="blue" busy={busy[order.id]} onClick={() => handleStatus(order.id, 'CONFIRMED')} />
                  )}
                  {order.status === 'CONFIRMED' && (
                    <QuickBtn label="Preparing" color="orange" busy={busy[order.id]} onClick={() => handleStatus(order.id, 'PREPARING')} />
                  )}
                  {order.status === 'READY' && (
                    <QuickBtn label="Served" color="purple" busy={busy[order.id]} onClick={() => handleStatus(order.id, 'SERVED')} />
                  )}
                  {['SERVED', 'READY', 'PREPARING'].includes(order.status) && order.paymentStatus === 'UNPAID' && (
                    <QuickBtn label="Mark Paid ✓" color="green" busy={busy[order.id]} onClick={() => handleStatus(order.id, undefined, 'PAID')} />
                  )}
                  {!['COMPLETED','CANCELLED'].includes(order.status) && (
                    <QuickBtn label="Complete" color="gray" busy={busy[order.id]} onClick={() => handleStatus(order.id, 'COMPLETED')} />
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* ── DESKTOP TABLE VIEW (≥ md) ────────────────────────────────── */}
      <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
        {loading ? (
          <div className="text-center py-16 text-gray-400">Loading orders…</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">No orders found.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Order #', 'Table', 'Customer', 'Items', 'Total', 'Status', 'Payment', 'Time', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(order => (
                <>
                  <tr
                    key={order.id}
                    className="hover:bg-gray-50/80 cursor-pointer transition-colors"
                    onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                  >
                    <td className="px-4 py-3.5 font-mono font-bold text-gray-900 text-xs">
                      {order.orderNumber}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-gray-800">{order.tableNumber}</td>
                    <td className="px-4 py-3.5 text-gray-700">{order.customerName}</td>
                    <td className="px-4 py-3.5 text-gray-500">{order.items?.length ?? 0}</td>
                    <td className="px-4 py-3.5 font-bold text-gray-900">₹{Number(order.totalAmount).toFixed(2)}</td>
                    <td className="px-4 py-3.5">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${STATUS_BADGE[order.status] || 'bg-gray-100 text-gray-700'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${PAYMENT_BADGE[order.paymentStatus] || 'bg-gray-100 text-gray-700'}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-gray-400 text-xs whitespace-nowrap">{fmt(order.createdAt)}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex gap-1.5 flex-wrap" onClick={e => e.stopPropagation()}>
                        {order.status === 'PENDING' && (
                          <QuickBtn label="Confirm" color="blue" busy={busy[order.id]} onClick={() => handleStatus(order.id, 'CONFIRMED')} />
                        )}
                        {order.status === 'CONFIRMED' && (
                          <QuickBtn label="Preparing" color="orange" busy={busy[order.id]} onClick={() => handleStatus(order.id, 'PREPARING')} />
                        )}
                        {order.status === 'READY' && (
                          <QuickBtn label="Served" color="purple" busy={busy[order.id]} onClick={() => handleStatus(order.id, 'SERVED')} />
                        )}
                        {['SERVED', 'READY', 'PREPARING'].includes(order.status) && order.paymentStatus === 'UNPAID' && (
                          <QuickBtn label="Paid ✓" color="green" busy={busy[order.id]} onClick={() => handleStatus(order.id, undefined, 'PAID')} />
                        )}
                        {!['COMPLETED','CANCELLED'].includes(order.status) && (
                          <QuickBtn label="Complete" color="gray" busy={busy[order.id]} onClick={() => handleStatus(order.id, 'COMPLETED')} />
                        )}
                      </div>
                    </td>
                  </tr>

                  {/* Expanded items row */}
                  {expanded === order.id && (
                    <tr key={`${order.id}-exp`} className="bg-orange-50/70">
                      <td colSpan={9} className="px-6 py-4">
                        <div className="text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Ordered Dishes &amp; Status</div>
                        <div className="space-y-1.5">
                          {(order.items || []).map(item => (
                            <div key={item.id} className="flex items-center gap-4 text-sm">
                              <span className="font-semibold text-gray-800">{item.quantity}× {item.dishName}</span>
                              <span className="text-gray-500">₹{Number(item.price).toFixed(2)} each</span>
                              {item.specialNotes && (
                                <span className="text-amber-800 italic text-xs">📝 {item.specialNotes}</span>
                              )}
                              <span className={`ml-auto text-xs px-2.5 py-0.5 rounded-full font-bold
                                ${item.itemStatus === 'QUEUED' ? 'bg-gray-100 text-gray-700' :
                                  item.itemStatus === 'COOKING' ? 'bg-orange-100 text-orange-800' :
                                  item.itemStatus === 'READY' ? 'bg-green-100 text-green-800' :
                                  'bg-blue-100 text-blue-800'}`}>
                                {item.itemStatus}
                              </span>
                            </div>
                          ))}
                        </div>
                        {order.specialInstructions && (
                          <div className="mt-3 text-xs text-amber-900 bg-amber-100/80 rounded-lg p-2 font-medium">
                            📋 Special Kitchen Note: {order.specialInstructions}
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

function QuickBtn({ label, color, busy, onClick }) {
  const c = {
    blue:   'bg-blue-100   text-blue-700   hover:bg-blue-200 active:bg-blue-300',
    orange: 'bg-orange-100 text-orange-700 hover:bg-orange-200 active:bg-orange-300',
    green:  'bg-green-100  text-green-700  hover:bg-green-200 active:bg-green-300',
    purple: 'bg-purple-100 text-purple-700 hover:bg-purple-200 active:bg-purple-300',
    gray:   'bg-gray-100   text-gray-700   hover:bg-gray-200 active:bg-gray-300',
  }
  return (
    <button
      onClick={onClick}
      disabled={busy}
      className={`text-xs px-2.5 py-1 rounded-lg font-bold transition-all ${c[color]} ${busy ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {busy ? '…' : label}
    </button>
  )
}
