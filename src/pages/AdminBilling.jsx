import { useState, useEffect } from 'react'
import { getAllOrders } from '../api/adminOrders'
import { getBillByOrderId, markBillPaid } from '../api/billing'

export default function AdminBilling() {
  const [orders, setOrders] = useState([])
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [bill, setBill] = useState(null)
  const [loading, setLoading] = useState(true)
  const [billLoading, setBillLoading] = useState(false)
  const [processingPay, setProcessingPay] = useState(false)
  const [search, setSearch] = useState('')
  const [mobileTab, setMobileTab] = useState('ORDERS') // 'ORDERS' or 'INVOICE'

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const res = await getAllOrders()
      setOrders(res.data.data || [])
    } catch (err) {
      console.error('Failed to load orders for billing', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const loadBill = async (order) => {
    setSelectedOrder(order)
    setBillLoading(true)
    if (window.innerWidth < 1024) {
      setMobileTab('INVOICE')
    }
    try {
      const res = await getBillByOrderId(order.id)
      setBill(res.data.data)
    } catch (err) {
      console.error('Failed to fetch bill', err)
    } finally {
      setBillLoading(false)
    }
  }

  const handlePay = async () => {
    if (!selectedOrder) return
    setProcessingPay(true)
    try {
      const res = await markBillPaid(selectedOrder.id)
      setBill(res.data.data)
      await fetchOrders()
    } catch (err) {
      console.error('Payment error', err)
    } finally {
      setProcessingPay(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const filteredOrders = orders.filter((o) => {
    const q = search.toLowerCase()
    return (
      !q ||
      o.orderNumber?.toLowerCase().includes(q) ||
      o.customerName?.toLowerCase().includes(q) ||
      o.tableNumber?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
            <span>💳</span> Billing &amp; Settlement
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Tax invoices (5% GST), order settlements and receipt printouts
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search order, customer, table..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-xs sm:text-sm focus:ring-2 focus:ring-orange-300 outline-none w-full sm:w-64"
          />
          <button
            onClick={fetchOrders}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-gray-700 rounded-xl text-xs sm:text-sm font-semibold transition flex-shrink-0"
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Mobile Tab Switcher (< lg) */}
      <div className="flex lg:hidden bg-gray-100 p-1.5 rounded-xl border border-gray-200">
        <button
          onClick={() => setMobileTab('ORDERS')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            mobileTab === 'ORDERS'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          📋 Orders List ({filteredOrders.length})
        </button>
        <button
          onClick={() => setMobileTab('INVOICE')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            mobileTab === 'INVOICE'
              ? 'bg-white text-orange-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          🧾 Tax Invoice {selectedOrder ? `(${selectedOrder.tableNumber})` : ''}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Orders List Column */}
        <div className={`lg:col-span-7 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden ${
          mobileTab === 'INVOICE' ? 'hidden lg:block' : 'block'
        }`}>
          <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
            <h2 className="font-semibold text-gray-800 text-xs sm:text-sm">Select Order to View Bill</h2>
            <span className="text-xs text-gray-500">{filteredOrders.length} orders</span>
          </div>

          <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-gray-400 text-xs sm:text-sm">Loading orders...</div>
            ) : filteredOrders.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-xs sm:text-sm">No orders found.</div>
            ) : (
              filteredOrders.map((o) => {
                const isSelected = selectedOrder?.id === o.id
                return (
                  <div
                    key={o.id}
                    onClick={() => loadBill(o)}
                    className={`p-3.5 sm:p-4 hover:bg-orange-50/60 cursor-pointer transition flex items-center justify-between gap-3 ${
                      isSelected ? 'bg-orange-50/90 border-l-4 border-orange-500' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                        <span className="font-bold text-gray-900 text-xs sm:text-sm font-mono">{o.orderNumber}</span>
                        <span className="text-[11px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md font-bold">
                          {o.tableNumber}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            o.paymentStatus === 'PAID'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {o.paymentStatus}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1 truncate">
                        👤 {o.customerName} &bull; {o.items?.length || 0} items
                      </p>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className="font-extrabold text-gray-900 text-sm sm:text-base">
                        ₹{Number(o.totalAmount).toFixed(2)}
                      </div>
                      <span className="text-[10px] text-gray-400 block">Tap to view</span>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Invoice / Receipt View */}
        <div className={`lg:col-span-5 ${
          mobileTab === 'ORDERS' ? 'hidden lg:block' : 'block'
        }`}>
          {billLoading ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center text-gray-400 text-xs sm:text-sm">
              Generating tax bill...
            </div>
          ) : bill ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6 space-y-5" id="printable-bill">
              {/* Mobile Back Button */}
              <div className="lg:hidden pb-2 border-b border-gray-100">
                <button
                  onClick={() => setMobileTab('ORDERS')}
                  className="text-xs font-bold text-orange-600 flex items-center gap-1"
                >
                  <span>&larr; Back to Orders List</span>
                </button>
              </div>

              {/* Receipt Header */}
              <div className="text-center pb-4 border-b border-dashed border-gray-300">
                <span className="text-3xl">🍽️</span>
                <h3 className="font-extrabold text-lg sm:text-xl text-gray-900 tracking-tight mt-1">DineFlow Restaurant</h3>
                <p className="text-xs text-gray-500">GSTIN: 33AAACD1234F1Z8</p>
                <p className="text-xs text-gray-400">123 Culinary Avenue, Food City</p>
                <div className="mt-2.5 inline-block bg-gray-100 text-gray-800 text-[11px] px-3 py-1 rounded-full font-bold">
                  TAX INVOICE
                </div>
              </div>

              {/* Order Meta */}
              <div className="text-xs text-gray-600 space-y-1.5 pb-3 border-b border-gray-100">
                <div className="flex justify-between">
                  <span>Invoice / Order:</span>
                  <span className="font-bold text-gray-900 font-mono">{bill.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Table No:</span>
                  <span className="font-bold text-gray-900">{bill.tableNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Customer:</span>
                  <span className="font-semibold text-gray-800">{bill.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment Status:</span>
                  <span
                    className={`font-bold ${
                      bill.paymentStatus === 'PAID' ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {bill.paymentStatus}
                  </span>
                </div>
              </div>

              {/* Line Items */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex justify-between pb-1 border-b">
                  <span>Item</span>
                  <div className="space-x-6">
                    <span>Qty</span>
                    <span>Amt</span>
                  </div>
                </div>

                {bill.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs text-gray-700">
                    <span className="truncate max-w-[150px] sm:max-w-[180px] font-medium">{item.dishName}</span>
                    <div className="space-x-6 flex-shrink-0">
                      <span className="text-gray-500">×{item.quantity}</span>
                      <span className="font-semibold text-gray-900">₹{Number(item.subtotal).toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals Breakdown */}
              <div className="pt-3 border-t border-dashed border-gray-300 space-y-1.5 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal:</span>
                  <span>₹{Number(bill.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>CGST (2.5%):</span>
                  <span>₹{(Number(bill.gstAmount) / 2).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>SGST (2.5%):</span>
                  <span>₹{(Number(bill.gstAmount) / 2).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm sm:text-base font-extrabold text-gray-900 pt-2 border-t border-gray-200">
                  <span>Grand Total (incl. GST):</span>
                  <span className="text-orange-600">₹{Number(bill.grandTotal).toFixed(2)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex gap-2.5 print:hidden">
                {bill.paymentStatus !== 'PAID' ? (
                  <button
                    onClick={handlePay}
                    disabled={processingPay}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold py-2.5 rounded-xl text-xs sm:text-sm transition shadow-md"
                  >
                    {processingPay ? 'Processing...' : 'Mark Paid (Collect Cash/UPI)'}
                  </button>
                ) : (
                  <div className="flex-1 bg-emerald-50 border border-emerald-200 text-emerald-800 text-center py-2.5 rounded-xl text-xs font-bold">
                    ✓ Paid &amp; Settled
                  </div>
                )}
                <button
                  onClick={handlePrint}
                  className="px-4 py-2.5 bg-gray-900 hover:bg-black text-white rounded-xl text-xs sm:text-sm font-semibold transition flex-shrink-0"
                >
                  🖨️ Print
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-dashed border-gray-200 p-8 sm:p-12 text-center text-gray-400 text-xs sm:text-sm">
              Select an order to review tax bill, calculate GST, and record payment.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
