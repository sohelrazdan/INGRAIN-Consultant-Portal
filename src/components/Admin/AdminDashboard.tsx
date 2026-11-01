import React, { useState, useEffect } from 'react';
import { VendorRegistration, ProfileAttachment } from '../../types';
import { CONSULTANT_TYPES, REGIONS } from '../../data/constants';
import {
  fetchVendors,
  updateVendorStatus,
  updateVendorUsedBefore,
  deleteVendor,
  downloadExportCsv
} from '../../services/api';
import { VendorViewModal } from './VendorViewModal';
import { CompanyProfileModal } from './CompanyProfileModal';
import { SearchableSelect } from '../SearchableSelect';
import { Search, FileSpreadsheet, RefreshCw } from 'lucide-react';

interface Props {
  adminEmail: string;
}

export const AdminDashboard: React.FC<Props> = ({ adminEmail }) => {
  const [vendors, setVendors] = useState<VendorRegistration[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [consultantTypeFilter, setConsultantTypeFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState('All');
  const [usedBeforeFilter, setUsedBeforeFilter] = useState('All');

  // Selected for modals
  const [selectedVendor, setSelectedVendor] = useState<VendorRegistration | null>(null);
  const [viewingProfile, setViewingProfile] = useState<{
    profile: ProfileAttachment;
    companyName: string;
  } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetchVendors({
        search,
        status: statusFilter,
        consultantType: consultantTypeFilter,
        region: regionFilter,
        usedByIngrain: usedBeforeFilter
      });
      setVendors(res.vendors);
      setTotalCount(res.totalCount);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      console.error('Failed loading consultants:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, consultantTypeFilter, regionFilter, usedBeforeFilter]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Immediate Status Updates: Save immediately
  const handleApprove = async (id: string) => {
    // Optimistic UI update
    setVendors((prev) => prev.map((v) => (v.id === id ? { ...v, status: 'Approved' } : v)));
    if (selectedVendor && selectedVendor.id === id) {
      setSelectedVendor((prev) => (prev ? { ...prev, status: 'Approved' } : null));
    }

    try {
      const updated = await updateVendorStatus(id, 'Approved');
      setVendors((prev) => prev.map((v) => (v.id === id ? updated : v)));
      if (selectedVendor && selectedVendor.id === id) {
        setSelectedVendor(updated);
      }
    } catch (err) {
      console.error('Failed to approve consultant registration:', err);
      loadData();
    }
  };

  const handleReject = async (id: string) => {
    // Optimistic UI update
    setVendors((prev) => prev.map((v) => (v.id === id ? { ...v, status: 'Rejected' } : v)));
    if (selectedVendor && selectedVendor.id === id) {
      setSelectedVendor((prev) => (prev ? { ...prev, status: 'Rejected' } : null));
    }

    try {
      const updated = await updateVendorStatus(id, 'Rejected');
      setVendors((prev) => prev.map((v) => (v.id === id ? updated : v)));
      if (selectedVendor && selectedVendor.id === id) {
        setSelectedVendor(updated);
      }
    } catch (err) {
      console.error('Failed to reject consultant registration:', err);
      loadData();
    }
  };

  // Immediate Toggle: Used by INGRAIN Before
  const handleToggleUsedBefore = async (id: string, currentValue: boolean) => {
    const newValue = !currentValue;
    // Optimistic UI update
    setVendors((prev) =>
      prev.map((v) => (v.id === id ? { ...v, usedByIngrainBefore: newValue } : v))
    );
    if (selectedVendor && selectedVendor.id === id) {
      setSelectedVendor((prev) => (prev ? { ...prev, usedByIngrainBefore: newValue } : null));
    }

    try {
      const updated = await updateVendorUsedBefore(id, newValue);
      setVendors((prev) => prev.map((v) => (v.id === id ? updated : v)));
      if (selectedVendor && selectedVendor.id === id) {
        setSelectedVendor(updated);
      }
    } catch (err: any) {
      // Revert state on failure
      setVendors((prev) =>
        prev.map((v) => (v.id === id ? { ...v, usedByIngrainBefore: currentValue } : v))
      );
      if (selectedVendor && selectedVendor.id === id) {
        setSelectedVendor((prev) => (prev ? { ...prev, usedByIngrainBefore: currentValue } : null));
      }
      alert(err.message || 'Failed to update Used by INGRAIN Before status.');
    }
  };

  const handleDelete = async (id: string) => {
    const vendorToDelete = vendors.find((v) => v.id === id);
    const confirmMsg = `Are you sure you want to permanently delete registration ${id} (${vendorToDelete?.companyName})? This cannot be undone.`;
    if (!window.confirm(confirmMsg)) {
      return;
    }

    try {
      await deleteVendor(id);
      setVendors((prev) => prev.filter((v) => v.id !== id));
      setTotalCount((prev) => Math.max(0, prev - 1));
      if (selectedVendor && selectedVendor.id === id) {
        setSelectedVendor(null);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to delete consultant.');
    }
  };

  const handleExport = async () => {
    try {
      await downloadExportCsv();
    } catch (err) {
      alert('Export failed. Please check network.');
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      
      {/* Top Header Controls: Title on Left, Refresh & Excel Export on Right */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E5E7EB]">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#34383B]">
            Consultant Master Database
          </h2>
          <p className="text-xs text-[#73777A] mt-0.5">
            Admin: <strong className="text-[#34383B]">{adminEmail}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadData}
            title="Refresh Data"
            className="p-2 text-[#34383B] hover:text-[#FF7900] bg-white hover:bg-[#F5F5F4] border border-[#E5E7EB] rounded-lg transition-colors shadow-2xs cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#34383B] bg-white hover:bg-[#F5F5F4] border border-[#34383B] hover:border-[#FF7900] hover:text-[#FF7900] rounded-lg transition-colors shadow-2xs cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#FF7900]" />
            <span>Export to Excel</span>
          </button>
        </div>
      </div>

      {/* Search and Dropdown Filter Controls (NO CHECKBOXES IN FILTERS) */}
      <div className="p-4 bg-white rounded-lg border border-[#E5E7EB] shadow-2xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#73777A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by company, client, project, person..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E5E7EB] rounded-lg text-[#34383B] focus:border-[#FF7900] focus:ring-1 focus:ring-[#FF7900] focus:outline-none"
            />
          </div>

          {/* Filter Consultant Type */}
          <SearchableSelect
            options={['All', ...CONSULTANT_TYPES]}
            value={consultantTypeFilter === 'All' ? 'All Consultant Types' : consultantTypeFilter}
            onChange={(val) => setConsultantTypeFilter(val === 'All Consultant Types' ? 'All' : val)}
            placeholder="Filter Consultant Type..."
            searchPlaceholder="Search category..."
          />

          {/* Filter Region */}
          <SearchableSelect
            options={['All', ...REGIONS]}
            value={regionFilter === 'All' ? 'All Regions' : regionFilter}
            onChange={(val) => setRegionFilter(val === 'All Regions' ? 'All' : val)}
            placeholder="Filter Region..."
            searchPlaceholder="Search region..."
          />

          {/* Filter Status */}
          <SearchableSelect
            options={['All', 'Pending', 'Approved', 'Rejected']}
            value={statusFilter === 'All' ? 'All Statuses' : statusFilter}
            onChange={(val) => setStatusFilter(val === 'All Statuses' ? 'All' : val)}
            placeholder="Filter Status..."
            enableSearch={false}
          />

          {/* Filter Used by INGRAIN Before: Yes / No filter */}
          <SearchableSelect
            options={['All', 'Yes', 'No']}
            value={
              usedBeforeFilter === 'All'
                ? 'Used by INGRAIN: All'
                : usedBeforeFilter === 'Yes'
                ? 'Used by INGRAIN: Yes'
                : 'Used by INGRAIN: No'
            }
            onChange={(val) => {
              if (val.includes('Yes')) setUsedBeforeFilter('Yes');
              else if (val.includes('No')) setUsedBeforeFilter('No');
              else setUsedBeforeFilter('All');
            }}
            placeholder="Used by INGRAIN..."
            enableSearch={false}
          />

        </div>
      </div>

      {/* FINAL CONSULTANT MASTER DATABASE TABLE: 10 Columns, Clickable Rows */}
      <div className="bg-white rounded-lg border border-[#E5E7EB] shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs whitespace-nowrap">
            <thead>
              <tr className="bg-[#F5F5F4] border-b border-[#E5E7EB] text-[#34383B] font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3 min-w-[200px]">Consultant / Company Name</th>
                <th className="py-3 px-3">Consultant Type</th>
                <th className="py-3 px-3">Region</th>
                <th className="py-3 px-3 min-w-[200px]">Address</th>
                <th className="py-3 px-3 min-w-[160px]">Contact Person</th>
                <th className="py-3 px-3">Designation</th>
                <th className="py-3 px-3 min-w-[180px]">Client Credentials</th>
                <th className="py-3 px-3 text-center">Company Profile</th>
                <th className="py-3 px-3 text-center">Used by INGRAIN Before</th>
                <th className="py-3 px-3 text-center sticky right-0 bg-[#F5F5F4] backdrop-blur-xs shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.05)]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-[#73777A]">
                    <div className="w-5 h-5 border-2 border-[#E5E7EB] border-t-[#FF7900] rounded-full animate-spin mx-auto mb-2" />
                    <span>Loading consultant database...</span>
                  </td>
                </tr>
              ) : vendors.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-[#73777A]">
                    No consultant registrations found matching the filters.
                  </td>
                </tr>
              ) : (
                vendors.map((vendor) => {
                  const credsSummary =
                    vendor.clientCredentials && vendor.clientCredentials.length > 0
                      ? `${vendor.clientCredentials.length} Project${
                          vendor.clientCredentials.length > 1 ? 's' : ''
                        } (${vendor.clientCredentials[0]?.clientName || 'Client'})`
                      : 'None';

                  return (
                    <tr
                      key={vendor.id}
                      onClick={() => setSelectedVendor(vendor)}
                      className="hover:bg-[#FFF7ED]/50 cursor-pointer transition-colors group"
                      title="Click anywhere on row to view full consultant details"
                    >
                      {/* 1. Consultant / Company Name & ID */}
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#34383B] truncate max-w-[240px]" title={vendor.companyName}>
                          {vendor.companyName}
                        </div>
                        <div className="text-[10px] font-mono text-[#73777A]">
                          {vendor.id}
                        </div>
                      </td>

                      {/* 2. Consultant Type */}
                      <td className="py-3 px-3">
                        <div className="truncate max-w-[160px]" title={vendor.consultantTypes.join(', ')}>
                          {vendor.consultantTypes.join(', ')}
                        </div>
                      </td>

                      {/* 3. Region */}
                      <td className="py-3 px-3">
                        <div className="truncate max-w-[140px]" title={vendor.regions.join(', ')}>
                          {vendor.regions.join(', ')}
                        </div>
                      </td>

                      {/* 4. Address */}
                      <td className="py-3 px-3 text-[#73777A]">
                        <div className="truncate max-w-[220px]" title={vendor.address}>
                          {vendor.address || '—'}
                        </div>
                      </td>

                      {/* 5. Contact Person (Name in bold charcoal, Mobile below in smaller grey text) */}
                      <td className="py-3 px-3">
                        <div className="font-bold text-[#34383B] truncate max-w-[160px]" title={vendor.contactPerson}>
                          {vendor.contactPerson}
                        </div>
                        <div className="text-[11px] text-[#73777A] font-mono tracking-tight mt-0.5">
                          +91 {vendor.mobileNumber}
                        </div>
                      </td>

                      {/* 6. Designation */}
                      <td className="py-3 px-3 text-[#73777A]">
                        <div className="truncate max-w-[130px]" title={vendor.designation}>
                          {vendor.designation || '—'}
                        </div>
                      </td>

                      {/* 7. Client Credentials (Keep Unchanged) */}
                      <td className="py-3 px-3 text-[#34383B]">
                        <span
                          className="truncate block max-w-[180px]"
                          title={vendor.clientCredentials?.map((c) => `${c.clientName} - ${c.projectName}`).join('; ')}
                        >
                          {credsSummary}
                        </span>
                      </td>

                      {/* 8. Company Profile – View Profile (Clicking must NOT trigger row click) */}
                      <td
                        className="py-3 px-3 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {vendor.profileAttachment ? (
                          <button
                            type="button"
                            onClick={() =>
                              setViewingProfile({
                                profile: vendor.profileAttachment!,
                                companyName: vendor.companyName
                              })
                            }
                            className="text-xs font-semibold text-[#FF7900] hover:text-[#C96000] underline cursor-pointer"
                            title="Directly view or download profile attachment"
                          >
                            View Profile
                          </button>
                        ) : (
                          <span className="text-xs text-[#73777A]">Not Uploaded</span>
                        )}
                      </td>

                      {/* 9. Used by INGRAIN Before – Checkbox (Clicking must NOT trigger row click) */}
                      <td
                        className="py-3 px-3 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <label className="inline-flex items-center cursor-pointer p-1">
                          <input
                            type="checkbox"
                            checked={!!vendor.usedByIngrainBefore}
                            onChange={() => handleToggleUsedBefore(vendor.id, !!vendor.usedByIngrainBefore)}
                            className="w-4 h-4 rounded text-[#FF7900] focus:ring-[#FF7900] cursor-pointer"
                            title={
                              vendor.usedByIngrainBefore
                                ? 'Yes, previously used by INGRAIN (Click to uncheck)'
                                : 'No, not marked as previously used (Click to check)'
                            }
                          />
                        </label>
                      </td>

                      {/* 10. Actions: Approve (top) / Reject (bottom) / Delete (Clicking must NOT trigger row click) */}
                      <td
                        className="py-2.5 px-3 text-center sticky right-0 bg-white group-hover:bg-[#FFF7ED]/50 shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.05)] transition-colors"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex flex-col gap-1 items-center justify-center min-w-[76px]">
                          {/* Top Button: APPROVE */}
                          {vendor.status === 'Approved' ? (
                            <button
                              type="button"
                              className="px-2.5 py-1 text-[11px] font-bold rounded w-full text-center bg-emerald-600 text-white border border-emerald-600 shadow-2xs tracking-wide"
                              title="Registration Approved"
                            >
                              APPROVED
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleApprove(vendor.id)}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded border border-emerald-600 text-emerald-700 bg-white hover:bg-emerald-50 cursor-pointer w-full text-center transition-colors shadow-2xs"
                              title="Approve this consultant"
                            >
                              Approve
                            </button>
                          )}

                          {/* Bottom Button: REJECT */}
                          {vendor.status === 'Rejected' ? (
                            <button
                              type="button"
                              className="px-2.5 py-1 text-[11px] font-bold rounded w-full text-center bg-rose-600 text-white border border-rose-600 shadow-2xs tracking-wide"
                              title="Registration Rejected"
                            >
                              REJECTED
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleReject(vendor.id)}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded border border-rose-600 text-rose-700 bg-white hover:bg-rose-50 cursor-pointer w-full text-center transition-colors shadow-2xs"
                              title="Reject this consultant"
                            >
                              Reject
                            </button>
                          )}

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => handleDelete(vendor.id)}
                            className="text-[10px] text-[#73777A] hover:text-rose-600 underline pt-0.5 cursor-pointer"
                            title="Delete registration permanently"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="px-4 py-2.5 bg-[#F5F5F4] border-t border-[#E5E7EB] flex items-center justify-between text-xs text-[#73777A]">
          <span>Showing {vendors.length} of {totalCount} records</span>
          <span className="font-mono text-[11px]">INGRAIN · Consultant Master Database</span>
        </div>
      </div>

      {/* Row Click: Full Consultant Details Modal */}
      <VendorViewModal
        vendor={selectedVendor}
        onClose={() => setSelectedVendor(null)}
        onApprove={handleApprove}
        onReject={handleReject}
        onDelete={handleDelete}
        onToggleUsedBefore={handleToggleUsedBefore}
      />

      {/* View Profile Click: Direct Company Profile Viewer Modal */}
      <CompanyProfileModal
        profile={viewingProfile?.profile || null}
        companyName={viewingProfile?.companyName || ''}
        onClose={() => setViewingProfile(null)}
      />

    </div>
  );
};
