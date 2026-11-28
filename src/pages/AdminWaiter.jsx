import { useState, useEffect, useRef } from 'react';
import { 
  HiOutlineUserGroup, 
  HiOutlineCheckCircle, 
  HiOutlineClock, 
  HiOutlineRefresh, 
  HiOutlineBell, 
  HiOutlineCheck, 
  HiOutlineSparkles, 
  HiOutlineExclamation,
  HiOutlineCurrencyRupee,
  HiOutlinePlus
} from 'react-icons/hi';
import { getKitchenOrders, updateOrderStatus, updateItemStatus } from '../api/kitchen';
import { getAllTables, updateTable } from '../api/tables';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const DEFAULT_WAITERS = [
  { id: 1, name: 'Ramesh Kumar', role: 'Head Captain', tables: ['T-01', 'T-02'], active: true, servedToday: 14 },
  { id: 2, name: 'Priya Sharma', role: 'Floor Server', tables: ['T-03', 'T-04'], active: true, servedToday: 19 },
  { id: 3, name: 'Anita Desai', role: 'Food Runner', tables: ['T-05', 'T-06'], active: true, servedToday: 22 },
  { id: 4, name: 'John Mathew', role: 'Server', tables: ['T-07', 'T-08'], active: true, servedToday: 11 },
];

const INITIAL_SERVICE_CALLS = [
  { id: 'sc-1', tableNumber: 'T-02', request: 'Water Bottle & Extra Glasses', time: '2m ago', priority: 'NORMAL', status: 'PENDING' },
  { id: 'sc-2', tableNumber: 'T-05', request: 'Call Waiter for Spoon & Napkins', time: '5m ago', priority: 'HIGH', status: 'PENDING' }
];

export default function AdminWaiter() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());
  
  // Waiters and floor state
  const [waiters, setWaiters] = useState(() => {
    const saved = localStorage.getItem('dineflow_waiters');
    return saved ? JSON.parse(saved) : DEFAULT_WAITERS;
  });

  // Active Service calls
  const [serviceCalls, setServiceCalls] = useState(() => {
    const saved = localStorage.getItem('dineflow_service_calls');
    return saved ? JSON.parse(saved) : INITIAL_SERVICE_CALLS;
  });

  // Modal for new service call
  const [showCallModal, setShowCallModal] = useState(false);
  const [newCallTable, setNewCallTable] = useState('T-01');
  const [newCallType, setNewCallType] = useState('Water Refill');

  const fetchTimerRef = useRef(null);

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [kitchenRes, tablesData] = await Promise.all([
        getKitchenOrders(),
        getAllTables(false)
      ]);
      const fetchedOrders = kitchenRes?.data?.data || [];
      setOrders(fetchedOrders);
      setTables(tablesData || []);
      setLastRefreshed(new Date());
    } catch (err) {
      console.error('Failed to load waiter data:', err);
      if (!silent) toast.error('Failed to load live waiter queue');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    if (autoRefresh) {
      fetchTimerRef.current = setInterval(() => {
        loadData(true);
      }, 5000);
    }
    return () => {
      if (fetchTimerRef.current) clearInterval(fetchTimerRef.current);
    };
  }, [autoRefresh]);

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('dineflow_waiters', JSON.stringify(waiters));
  }, [waiters]);

  useEffect(() => {
    localStorage.setItem('dineflow_service_calls', JSON.stringify(serviceCalls));
  }, [serviceCalls]);

  // Ready orders ready to be picked up
  const readyOrders = orders.filter(
    (o) => o.status === 'READY' || (o.items && o.items.some((i) => i.itemStatus === 'READY'))
  );

  // Mark full order as SERVED
  const handleMarkOrderServed = async (orderId, orderNumber, tableNumber) => {
    try {
      await updateOrderStatus(orderId, 'SERVED');
      toast.success(`🍽️ Order #${orderNumber} served to Table ${tableNumber}!`);
      // Update local state immediately
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'SERVED' } : o))
      );
      // Increment waiter served stat for the assigned waiter
      setWaiters((prev) =>
        prev.map((w) =>
          w.tables.includes(tableNumber) ? { ...w, servedToday: w.servedToday + 1 } : w
        )
      );
    } catch (err) {
      console.error('Failed to mark order served:', err);
      toast.error('Failed to update order status');
    }
  };

  // Mark single item as SERVED
  const handleMarkItemServed = async (itemId, dishName, tableNumber) => {
    try {
      await updateItemStatus(itemId, 'SERVED');
      toast.success(`✅ "${dishName}" marked served to Table ${tableNumber}`);
      loadData(true);
    } catch (err) {
      console.error('Failed to mark item served:', err);
      toast.error('Failed to update dish status');
    }
  };

  // Resolve service call
  const handleResolveCall = (id) => {
    setServiceCalls((prev) => prev.filter((c) => c.id !== id));
    toast.success('Service request completed & cleared!');
  };

  // Add new service call
  const handleAddServiceCall = (e) => {
    e.preventDefault();
    const newCall = {
      id: `sc-${Date.now()}`,
      tableNumber: newCallTable,
      request: newCallType,
      time: 'Just now',
      priority: newCallType.includes('Urgent') ? 'HIGH' : 'NORMAL',
      status: 'PENDING'
    };
    setServiceCalls((prev) => [newCall, ...prev]);
    setShowCallModal(false);
    toast.success(`Assistance alert logged for Table ${newCallTable}!`);
  };

  // Assign Waiter to Table
  const handleAssignWaiter = (waiterId, tableNumber) => {
    setWaiters((prev) =>
      prev.map((w) => {
        if (w.id === waiterId) {
          const exists = w.tables.includes(tableNumber);
          return {
            ...w,
            tables: exists ? w.tables.filter((t) => t !== tableNumber) : [...w.tables, tableNumber]
          };
        } else {
          return {
            ...w,
            tables: w.tables.filter((t) => t !== tableNumber)
          };
        }
      })
    );
    toast.success(`Table ${tableNumber} assigned!`);
  };

  // Reset Table to Available
  const handleResetTable = async (table) => {
    try {
      await updateTable(table.id, {
        tableNumber: table.tableNumber,
        capacity: table.capacity,
        status: 'AVAILABLE'
      });
      toast.success(`Table ${table.tableNumber} marked clean & AVAILABLE!`);
      loadData(true);
    } catch (err) {
      console.error('Failed to update table:', err);
      toast.error('Failed to reset table');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-dark-100 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-dark-900">Waiter &amp; Table Serving</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-100 text-primary-700">
              Live FOH
            </span>
          </div>
          <p className="text-sm text-dark-500 mt-1">
            Food runner dispatch, ready-to-serve queue, table assistance calls &amp; floor coverage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            onClick={() => setShowCallModal(true)}
            className="btn btn-primary text-sm flex items-center gap-2 shadow-sm"
          >
            <HiOutlineBell className="w-4 h-4" />
            <span>Log Service Call</span>
          </button>

          <button
            onClick={() => loadData()}
            className="btn btn-secondary text-sm flex items-center gap-2"
          >
            <HiOutlineRefresh className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
              autoRefresh
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-dark-50 border-dark-200 text-dark-600'
            }`}
          >
            {autoRefresh ? '● Auto-Live (5s)' : '○ Paused'}
          </button>
        </div>
      </div>

      {/* Real-time KPI Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500 text-white flex items-center justify-center text-xl shadow-sm">
            🍽️
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Ready to Serve</p>
            <h3 className="text-2xl font-bold text-amber-900">{readyOrders.length}</h3>
            <p className="text-[11px] text-amber-600">Dishes waiting at kitchen pass</p>
          </div>
        </div>

        <div className="bg-rose-50 border border-rose-200/80 rounded-2xl p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-500 text-white flex items-center justify-center text-xl shadow-sm">
            🔔
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">Assistance Calls</p>
            <h3 className="text-2xl font-bold text-rose-900">{serviceCalls.length}</h3>
            <p className="text-[11px] text-rose-600">Pending guest requests</p>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200/80 rounded-2xl p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500 text-white flex items-center justify-center text-xl shadow-sm">
            🪑
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Active Tables</p>
            <h3 className="text-2xl font-bold text-blue-900">
              {tables.filter((t) => t.status === 'OCCUPIED' || orders.some((o) => o.tableNumber === t.tableNumber && o.status !== 'COMPLETED' && o.status !== 'CANCELLED')).length} / {tables.length}
            </h3>
            <p className="text-[11px] text-blue-600">Dine-in guests seated</p>
          </div>
        </div>

        <div className="bg-emerald-50 border border-emerald-200/80 rounded-2xl p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center text-xl shadow-sm">
            ✨
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Served Today</p>
            <h3 className="text-2xl font-bold text-emerald-900">
              {waiters.reduce((acc, w) => acc + (w.servedToday || 0), 0)}
            </h3>
            <p className="text-[11px] text-emerald-600">Fast delivery (~4.2 min avg)</p>
          </div>
        </div>
      </div>

      {/* Section 1: Customer Service Assistance Calls */}
      {serviceCalls.length > 0 && (
        <div className="bg-rose-50/60 border border-rose-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping"></span>
              <h2 className="text-lg font-bold text-rose-950 flex items-center gap-2">
                <HiOutlineBell className="w-5 h-5 text-rose-600" />
                Active Table Assistance Calls ({serviceCalls.length})
              </h2>
            </div>
            <span className="text-xs font-medium text-rose-700">Action required immediately</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {serviceCalls.map((call) => (
              <div
                key={call.id}
                className="bg-white border border-rose-200 rounded-xl p-4 shadow-sm flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-xs font-bold">
                      Table {call.tableNumber}
                    </span>
                    <span className="text-xs text-dark-500 flex items-center gap-1">
                      <HiOutlineClock className="w-3.5 h-3.5" />
                      {call.time}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-dark-900 mt-2">{call.request}</p>
                </div>
                <button
                  onClick={() => handleResolveCall(call.id)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 shadow-sm transition-colors flex-shrink-0"
                >
                  <HiOutlineCheck className="w-3.5 h-3.5" />
                  Resolved
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 2: Ready to Serve - Kitchen Pass Dispatch */}
      <div className="bg-white rounded-2xl border border-dark-100 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-dark-100 gap-2">
          <div>
            <h2 className="text-lg font-bold text-dark-900 flex items-center gap-2">
              <span className="text-xl">🏃‍♂️</span>
              Food Runner Dispatch Queue (Ready from Kitchen)
            </h2>
            <p className="text-xs text-dark-500">Pick up these items immediately from the kitchen pass and deliver to tables.</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
            {readyOrders.length} Order{readyOrders.length !== 1 ? 's' : ''} Ready
          </span>
        </div>

        {readyOrders.length === 0 ? (
          <div className="text-center py-12 text-dark-400">
            <div className="text-4xl mb-2">🎉</div>
            <p className="font-semibold text-dark-700">All prepared dishes have been served!</p>
            <p className="text-xs text-dark-500 mt-1">No orders currently waiting at the kitchen pickup counter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {readyOrders.map((order) => {
              const readyItems = order.items ? order.items.filter((i) => i.itemStatus === 'READY') : [];
              const assignedWaiter = waiters.find((w) => w.tables.includes(order.tableNumber));

              return (
                <div
                  key={order.id}
                  className="border-2 border-amber-300 bg-amber-50/40 rounded-2xl p-4 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between pb-2 border-b border-amber-200/70">
                      <div>
                        <span className="text-xs font-bold text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded-md">
                          Table {order.tableNumber}
                        </span>
                        <span className="ml-2 text-xs font-medium text-dark-600">
                          #{order.orderNumber}
                        </span>
                      </div>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                        FOOD READY
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-xs text-dark-600">
                      <span>Guest: <strong className="text-dark-800">{order.customerName || 'Dine-in Guest'}</strong></span>
                      <span>Waiter: <strong className="text-primary-700">{assignedWaiter?.name || 'Unassigned'}</strong></span>
                    </div>

                    {/* Dish Items */}
                    <div className="mt-3 space-y-2">
                      {order.items?.map((item) => (
                        <div
                          key={item.id}
                          className={`flex items-center justify-between text-xs p-2 rounded-lg border ${
                            item.itemStatus === 'READY'
                              ? 'bg-white border-amber-300 font-semibold text-dark-900 shadow-2xs'
                              : 'bg-dark-50/70 border-dark-100 text-dark-500'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-[11px]">
                              {item.quantity}×
                            </span>
                            <span>{item.dishName}</span>
                          </div>
                          {item.itemStatus === 'READY' ? (
                            <button
                              onClick={() => handleMarkItemServed(item.id, item.dishName, order.tableNumber)}
                              className="px-2 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-medium transition-colors"
                            >
                              Serve Item
                            </button>
                          ) : (
                            <span className="text-[10px] text-dark-400 capitalize">{item.itemStatus.toLowerCase()}</span>
                          )}
                        </div>
                      ))}
                    </div>

                    {order.specialInstructions && (
                      <p className="mt-2 text-[11px] text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-100">
                        <strong>Note:</strong> {order.specialInstructions}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-amber-200/70">
                    <button
                      onClick={() => handleMarkOrderServed(order.id, order.orderNumber, order.tableNumber)}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
                    >
                      <HiOutlineCheckCircle className="w-4 h-4" />
                      Deliver &amp; Mark Entire Order Served
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 3: Tables Floor Status & Waiter Assignment */}
      <div className="bg-white rounded-2xl border border-dark-100 p-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-dark-100">
          <div>
            <h2 className="text-lg font-bold text-dark-900 flex items-center gap-2">
              <HiOutlineUserGroup className="w-5 h-5 text-primary-600" />
              Table Floor Status &amp; Waiter Coverage
            </h2>
            <p className="text-xs text-dark-500">Real-time occupancy, assigned waiter, active balance, and reset controls.</p>
          </div>
          <span className="text-xs text-dark-500">
            {tables.length} Total Tables Configured
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-5">
          {tables.map((table) => {
            const tableOrders = orders.filter(
              (o) => o.tableNumber === table.tableNumber && o.status !== 'COMPLETED' && o.status !== 'CANCELLED'
            );
            const isOccupied = table.status === 'OCCUPIED' || tableOrders.length > 0;
            const assignedWaiter = waiters.find((w) => w.tables.includes(table.tableNumber));
            const latestOrder = tableOrders[tableOrders.length - 1];

            return (
              <div
                key={table.id}
                className={`rounded-2xl p-4 border transition-all ${
                  isOccupied
                    ? 'border-primary-300 bg-primary-50/20 shadow-xs'
                    : 'border-dark-200 bg-white hover:border-dark-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-extrabold text-dark-900">{table.tableNumber}</span>
                    <span className="text-[11px] text-dark-500">({table.capacity} Seats)</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      isOccupied
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {isOccupied ? 'Occupied' : 'Available'}
                  </span>
                </div>

                <div className="mt-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-dark-600">
                    <span>Assigned Server:</span>
                    <select
                      value={assignedWaiter?.id || ''}
                      onChange={(e) => handleAssignWaiter(Number(e.target.value), table.tableNumber)}
                      className="text-xs py-0.5 px-2 rounded border border-dark-200 bg-white font-medium text-dark-800"
                    >
                      <option value="">Unassigned</option>
                      {waiters.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {isOccupied && (
                    <>
                      <div className="flex items-center justify-between text-dark-600">
                        <span>Active Order:</span>
                        <span className="font-semibold text-dark-800">
                          {latestOrder ? `#${latestOrder.orderNumber}` : 'Dine In'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-dark-600">
                        <span>Guest:</span>
                        <span className="font-medium text-dark-800">
                          {latestOrder?.customerName || 'Walk-in'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-dark-600">
                        <span>Current Total:</span>
                        <span className="font-bold text-primary-700">
                          ₹{latestOrder?.totalAmount || '0.00'}
                        </span>
                      </div>
                    </>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-dark-100 flex items-center gap-2">
                  {isOccupied ? (
                    <>
                      <button
                        onClick={() => navigate('/admin/billing')}
                        className="flex-1 py-1.5 px-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-[11px] font-semibold flex items-center justify-center gap-1 shadow-2xs transition-colors"
                      >
                        <HiOutlineCurrencyRupee className="w-3.5 h-3.5" />
                        Bill Table
                      </button>
                      <button
                        onClick={() => handleResetTable(table)}
                        className="py-1.5 px-2.5 rounded-lg border border-dark-200 hover:bg-dark-50 text-dark-600 text-[11px] font-medium transition-colors"
                        title="Mark table clean and empty"
                      >
                        Clear
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        setNewCallTable(table.tableNumber);
                        setShowCallModal(true);
                      }}
                      className="w-full py-1.5 px-2 rounded-lg border border-dark-200 hover:bg-dark-50 text-dark-600 text-[11px] font-medium transition-colors flex items-center justify-center gap-1"
                    >
                      <HiOutlinePlus className="w-3.5 h-3.5" />
                      Log Guest Request
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 4: Waiter Roster & Performance */}
      <div className="bg-white rounded-2xl border border-dark-100 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-dark-900 mb-4 flex items-center gap-2">
          <span>👥</span>
          Waitstaff Roster &amp; Shift Performance
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {waiters.map((waiter) => (
            <div key={waiter.id} className="border border-dark-100 rounded-xl p-4 bg-dark-50/30">
              <div className="flex items-center justify-between">
                <span className="font-bold text-dark-900 text-sm">{waiter.name}</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              </div>
              <p className="text-xs text-dark-500 mt-0.5">{waiter.role}</p>
              
              <div className="mt-3 pt-3 border-t border-dark-100 space-y-1 text-xs">
                <div className="flex items-center justify-between text-dark-600">
                  <span>Assigned Tables:</span>
                  <span className="font-semibold text-dark-800">
                    {waiter.tables.length > 0 ? waiter.tables.join(', ') : 'None'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-dark-600">
                  <span>Dishes Served:</span>
                  <span className="font-bold text-emerald-700">{waiter.servedToday}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Log Assistance Call Modal */}
      {showCallModal && (
        <div className="fixed inset-0 bg-dark-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-dark-100">
            <h3 className="text-lg font-bold text-dark-900 mb-2 flex items-center gap-2">
              <HiOutlineBell className="w-5 h-5 text-rose-500" />
              Log Customer Service Assistance
            </h3>
            <p className="text-xs text-dark-500 mb-4">
              Create an immediate service alert on the waiter display for food runners or table captains.
            </p>

            <form onSubmit={handleAddServiceCall} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-dark-700 mb-1">Select Table</label>
                <select
                  value={newCallTable}
                  onChange={(e) => setNewCallTable(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-dark-200 text-sm focus:ring-2 focus:ring-primary-500"
                >
                  {tables.map((t) => (
                    <option key={t.id} value={t.tableNumber}>
                      {t.tableNumber} ({t.capacity} Seats)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-dark-700 mb-1">Request Type</label>
                <select
                  value={newCallType}
                  onChange={(e) => setNewCallType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-dark-200 text-sm focus:ring-2 focus:ring-primary-500"
                >
                  <option value="Water Refill & Glasses">Water Refill &amp; Glasses</option>
                  <option value="Call Table Captain / Waiter">Call Table Captain / Waiter</option>
                  <option value="Extra Spoons, Fork & Cutlery">Extra Spoons, Fork &amp; Cutlery</option>
                  <option value="Urgent - Clean / Wipe Table">Urgent - Clean / Wipe Table</option>
                  <option value="Customer Requests Food Bill">Customer Requests Food Bill</option>
                  <option value="Extra Spicy / Mint Chutney">Extra Sauce / Condiments</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCallModal(false)}
                  className="btn btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary text-xs flex items-center gap-1.5"
                >
                  <HiOutlineBell className="w-4 h-4" />
                  Dispatch Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
