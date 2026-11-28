import { useState, useEffect } from 'react';
import {
  HiOutlineCog,
  HiOutlineOfficeBuilding,
  HiOutlineCurrencyRupee,
  HiOutlineTemplate,
  HiOutlineUserGroup,
  HiOutlineCheck,
  HiOutlineSave,
  HiOutlineRefresh,
  HiOutlineKey,
  HiOutlineShieldCheck,
  HiOutlineBell,
  HiOutlinePlus,
  HiOutlineTrash
} from 'react-icons/hi';
import toast from 'react-hot-toast';

const DEFAULT_SETTINGS = {
  // Restaurant Profile
  restaurantName: 'DineFlow Gourmet & Bistro',
  tagline: 'Modern Dine-In & QR Table Ordering Experience',
  phone: '+91 98765 43210',
  email: 'contact@dineflowbistro.com',
  address: 'No. 42, Food Street, Indiranagar, Bengaluru, Karnataka - 560038',
  fssaiNumber: '11223344556677',
  openTime: '11:00 AM',
  closeTime: '11:30 PM',

  // Billing & GST
  gstin: '29ABCDE1234F1Z5',
  gstRate: 5,
  serviceChargeRate: 0,
  currencySymbol: '₹',
  invoicePrefix: 'DF-INV-2026-',
  billFooterMessage: 'Thank you for dining with DineFlow! Please visit us again soon.',

  // Kitchen & Floor Operations
  autoAcceptOrders: true,
  enableSoundAlerts: true,
  kitchenRefreshInterval: 5,
  allowCustomerSpecialNotes: true,
  tableCleanupMinutes: 15,

  // Staff accounts
  staffMembers: [
    { id: 1, name: 'Admin Staff', role: 'SUPER_ADMIN', username: 'admin', active: true },
    { id: 2, name: 'Chef Vikrant', role: 'HEAD_CHEF', username: 'chef_vikrant', active: true },
    { id: 3, name: 'Ramesh Kumar', role: 'HEAD_CAPTAIN', username: 'waiter_ramesh', active: true },
    { id: 4, name: 'Pooja Iyer', role: 'CASHIER', username: 'cashier_pooja', active: true }
  ]
};

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('profile');
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('dineflow_system_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [isSaving, setIsSaving] = useState(false);
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);
  const [newStaff, setNewStaff] = useState({ name: '', role: 'WAITER', username: '' });

  // Save to localStorage
  const handleSaveSettings = () => {
    setIsSaving(true);
    try {
      localStorage.setItem('dineflow_system_settings', JSON.stringify(settings));
      toast.success('⚙️ Settings saved successfully!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to save settings');
    } finally {
      setTimeout(() => setIsSaving(false), 400);
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm('Reset all settings to default values?')) {
      setSettings(DEFAULT_SETTINGS);
      localStorage.setItem('dineflow_system_settings', JSON.stringify(DEFAULT_SETTINGS));
      toast.success('Reset to default system settings');
    }
  };

  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!newStaff.name.trim() || !newStaff.username.trim()) {
      toast.error('Please enter staff name and username');
      return;
    }
    const staff = {
      id: Date.now(),
      name: newStaff.name.trim(),
      role: newStaff.role,
      username: newStaff.username.trim().toLowerCase(),
      active: true
    };
    setSettings((prev) => ({
      ...prev,
      staffMembers: [...prev.staffMembers, staff]
    }));
    setNewStaff({ name: '', role: 'WAITER', username: '' });
    setShowAddStaffModal(false);
    toast.success(`Staff member "${staff.name}" added!`);
  };

  const handleRemoveStaff = (id) => {
    setSettings((prev) => ({
      ...prev,
      staffMembers: prev.staffMembers.filter((s) => s.id !== id)
    }));
    toast.success('Staff member removed');
  };

  const handleToggleStaffStatus = (id) => {
    setSettings((prev) => ({
      ...prev,
      staffMembers: prev.staffMembers.map((s) =>
        s.id === id ? { ...s, active: !s.active } : s
      )
    }));
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-dark-100 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-dark-900">System &amp; Restaurant Settings</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-100 text-primary-700">
              Admin Config
            </span>
          </div>
          <p className="text-sm text-dark-500 mt-1">
            Configure restaurant profile, tax rates (GST), kitchen display intervals, and staff roles.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleResetDefaults}
            className="btn btn-secondary text-sm flex items-center gap-2 text-dark-600"
          >
            <HiOutlineRefresh className="w-4 h-4" />
            <span>Reset Defaults</span>
          </button>

          <button
            onClick={handleSaveSettings}
            disabled={isSaving}
            className="btn btn-primary text-sm flex items-center gap-2 shadow-sm"
          >
            <HiOutlineSave className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-dark-200 pb-2 overflow-x-auto">
        {[
          { id: 'profile', label: 'Restaurant Profile', icon: HiOutlineOfficeBuilding },
          { id: 'billing', label: 'Taxes & Billing', icon: HiOutlineCurrencyRupee },
          { id: 'kitchen', label: 'Kitchen & Floor Rules', icon: HiOutlineTemplate },
          { id: 'staff', label: 'Staff & Roles', icon: HiOutlineUserGroup }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-dark-600 hover:text-dark-900 hover:bg-dark-100/70'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Restaurant Profile */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-2xl border border-dark-100 p-6 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-dark-900 border-b border-dark-100 pb-3 flex items-center gap-2">
            <HiOutlineOfficeBuilding className="w-5 h-5 text-primary-600" />
            General Restaurant Profile
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-dark-700 uppercase tracking-wider mb-1.5">
                Restaurant Legal Name
              </label>
              <input
                type="text"
                value={settings.restaurantName}
                onChange={(e) => setSettings({ ...settings, restaurantName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-dark-200 text-sm focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-dark-700 uppercase tracking-wider mb-1.5">
                Tagline / Slogan
              </label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-dark-200 text-sm focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-dark-700 uppercase tracking-wider mb-1.5">
                Official Contact Phone
              </label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-dark-200 text-sm focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-dark-700 uppercase tracking-wider mb-1.5">
                Support Email Address
              </label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-dark-200 text-sm focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-dark-700 uppercase tracking-wider mb-1.5">
                FSSAI License Number
              </label>
              <input
                type="text"
                value={settings.fssaiNumber}
                onChange={(e) => setSettings({ ...settings, fssaiNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-dark-200 text-sm focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-dark-700 uppercase tracking-wider mb-1.5">
                  Opening Time
                </label>
                <input
                  type="text"
                  value={settings.openTime}
                  onChange={(e) => setSettings({ ...settings, openTime: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-dark-200 text-sm focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-dark-700 uppercase tracking-wider mb-1.5">
                  Closing Time
                </label>
                <input
                  type="text"
                  value={settings.closeTime}
                  onChange={(e) => setSettings({ ...settings, closeTime: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-dark-200 text-sm focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-dark-700 uppercase tracking-wider mb-1.5">
                Physical Dining Address (Printed on Tax Receipts)
              </label>
              <textarea
                rows="2"
                value={settings.address}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-dark-200 text-sm focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Taxes & Billing */}
      {activeTab === 'billing' && (
        <div className="bg-white rounded-2xl border border-dark-100 p-6 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-dark-900 border-b border-dark-100 pb-3 flex items-center gap-2">
            <HiOutlineCurrencyRupee className="w-5 h-5 text-emerald-600" />
            Taxation, GST &amp; Receipt Configuration
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-dark-700 uppercase tracking-wider mb-1.5">
                GSTIN / Tax ID
              </label>
              <input
                type="text"
                value={settings.gstin}
                onChange={(e) => setSettings({ ...settings, gstin: e.target.value.toUpperCase() })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-dark-200 text-sm font-mono focus:ring-2 focus:ring-primary-500"
              />
              <p className="text-[11px] text-dark-400 mt-1">15-character GST identification number for India.</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-dark-700 uppercase tracking-wider mb-1.5">
                Restaurant GST Rate (%)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="0"
                  max="28"
                  value={settings.gstRate}
                  onChange={(e) => setSettings({ ...settings, gstRate: Number(e.target.value) })}
                  className="w-28 px-3.5 py-2.5 rounded-xl border border-dark-200 text-sm font-bold focus:ring-2 focus:ring-primary-500"
                />
                <span className="text-xs text-dark-600 bg-emerald-50 text-emerald-800 px-3 py-2 rounded-xl border border-emerald-200 font-semibold">
                  Split: {settings.gstRate / 2}% CGST + {settings.gstRate / 2}% SGST
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-dark-700 uppercase tracking-wider mb-1.5">
                Service Charge (%) (Optional)
              </label>
              <input
                type="number"
                min="0"
                max="10"
                value={settings.serviceChargeRate}
                onChange={(e) => setSettings({ ...settings, serviceChargeRate: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-dark-200 text-sm focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-dark-700 uppercase tracking-wider mb-1.5">
                Invoice Number Prefix
              </label>
              <input
                type="text"
                value={settings.invoicePrefix}
                onChange={(e) => setSettings({ ...settings, invoicePrefix: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-dark-200 text-sm font-mono focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-dark-700 uppercase tracking-wider mb-1.5">
                Bill / Receipt Footer Note
              </label>
              <input
                type="text"
                value={settings.billFooterMessage}
                onChange={(e) => setSettings({ ...settings, billFooterMessage: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-dark-200 text-sm focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Kitchen & Floor Rules */}
      {activeTab === 'kitchen' && (
        <div className="bg-white rounded-2xl border border-dark-100 p-6 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-dark-900 border-b border-dark-100 pb-3 flex items-center gap-2">
            <HiOutlineTemplate className="w-5 h-5 text-amber-600" />
            Kitchen Display System (KDS) &amp; Floor Rules
          </h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl border border-dark-100 bg-dark-50/40">
              <div>
                <p className="text-sm font-bold text-dark-900">Auto-Confirm QR Customer Orders</p>
                <p className="text-xs text-dark-500">
                  When enabled, orders placed by customers at tables instantly appear in the Kitchen Display without waiting for manual confirmation.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.autoAcceptOrders}
                onChange={(e) => setSettings({ ...settings, autoAcceptOrders: e.target.checked })}
                className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-dark-100 bg-dark-50/40">
              <div>
                <p className="text-sm font-bold text-dark-900">Audio Chimes &amp; Sound Alerts</p>
                <p className="text-xs text-dark-500">
                  Play acoustic notification sound whenever a new order arrives or food is marked ready by chef.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.enableSoundAlerts}
                onChange={(e) => setSettings({ ...settings, enableSoundAlerts: e.target.checked })}
                className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-dark-100 bg-dark-50/40">
              <div>
                <p className="text-sm font-bold text-dark-900">Allow Customer Special Cooking Notes</p>
                <p className="text-xs text-dark-500">
                  Allow guests to customize items with notes (e.g. "Less spicy", "No onion / garlic").
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.allowCustomerSpecialNotes}
                onChange={(e) => setSettings({ ...settings, allowCustomerSpecialNotes: e.target.checked })}
                className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500 cursor-pointer"
              />
            </div>

            <div className="p-4 rounded-xl border border-dark-100 bg-dark-50/40 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-dark-900">Live KDS Auto-Refresh Rate</p>
                <p className="text-xs text-dark-500">Seconds between polling kitchen tickets.</p>
              </div>
              <select
                value={settings.kitchenRefreshInterval}
                onChange={(e) => setSettings({ ...settings, kitchenRefreshInterval: Number(e.target.value) })}
                className="px-3 py-1.5 rounded-lg border border-dark-200 text-sm font-semibold bg-white"
              >
                <option value={3}>3 seconds (Ultra fast)</option>
                <option value={5}>5 seconds (Recommended)</option>
                <option value={10}>10 seconds</option>
                <option value={30}>30 seconds</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Staff & Roles */}
      {activeTab === 'staff' && (
        <div className="bg-white rounded-2xl border border-dark-100 p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-dark-100 pb-3">
            <div>
              <h2 className="text-lg font-bold text-dark-900 flex items-center gap-2">
                <HiOutlineUserGroup className="w-5 h-5 text-primary-600" />
                Staff Accounts &amp; Access Roles
              </h2>
              <p className="text-xs text-dark-500">Manage administrator, kitchen chef, cashier, and table captain logins.</p>
            </div>

            <button
              onClick={() => setShowAddStaffModal(true)}
              className="btn btn-primary text-xs flex items-center gap-1.5 shadow-sm"
            >
              <HiOutlinePlus className="w-4 h-4" />
              <span>Add Staff</span>
            </button>
          </div>

          {/* Demo Credentials Alert */}
          <div className="p-4 rounded-xl bg-primary-50 border border-primary-200 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center font-bold">
                🔐
              </div>
              <div>
                <p className="text-sm font-bold text-primary-950">Demo Staff Credentials</p>
                <p className="text-xs text-primary-800">
                  Username: <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-primary-300 font-bold">admin</code> &nbsp;|&nbsp;
                  Password: <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-primary-300 font-bold">admin123</code>
                </p>
              </div>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">
              Active in DB
            </span>
          </div>

          {/* Staff Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-dark-50 text-dark-500 uppercase tracking-wider font-semibold border-b border-dark-100">
                <tr>
                  <th className="py-3 px-4">Staff Name</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Username</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-100">
                {settings.staffMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-dark-50/50">
                    <td className="py-3 px-4 font-semibold text-dark-900">{member.name}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-dark-100 text-dark-800">
                        {member.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-dark-600">{member.username}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggleStaffStatus(member.id)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          member.active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {member.active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {member.username !== 'admin' && (
                        <button
                          onClick={() => handleRemoveStaff(member.id)}
                          className="p-1 rounded hover:bg-rose-50 text-rose-600 transition-colors"
                          title="Remove staff"
                        >
                          <HiOutlineTrash className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}



      {/* Add Staff Modal */}
      {showAddStaffModal && (
        <div className="fixed inset-0 bg-dark-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-dark-100">
            <h3 className="text-lg font-bold text-dark-900 mb-2 flex items-center gap-2">
              <HiOutlineUserGroup className="w-5 h-5 text-primary-600" />
              Add Staff Member
            </h3>
            <p className="text-xs text-dark-500 mb-4">
              Add a new staff profile for waiters, chefs, or floor managers.
            </p>

            <form onSubmit={handleAddStaff} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-dark-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Verma"
                  value={newStaff.name}
                  onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-dark-200 text-sm focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-dark-700 mb-1">Role</label>
                <select
                  value={newStaff.role}
                  onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-dark-200 text-sm focus:ring-2 focus:ring-primary-500"
                >
                  <option value="WAITER">Floor Waiter / Server</option>
                  <option value="HEAD_CAPTAIN">Head Captain</option>
                  <option value="CHEF">Kitchen Chef</option>
                  <option value="CASHIER">Billing Cashier</option>
                  <option value="MANAGER">Restaurant Manager</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-dark-700 mb-1">Username / Badge ID</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. waiter_rahul"
                  value={newStaff.username}
                  onChange={(e) => setNewStaff({ ...newStaff, username: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-dark-200 text-sm focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddStaffModal(false)}
                  className="btn btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary text-xs">
                  Save Staff Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
