import React from 'react';
import { VendorRegistration } from '../../types';
import {
  X, Trash2, Download,
  ExternalLink, FileText
} from 'lucide-react';

interface Props {
  vendor: VendorRegistration | null;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleUsedBefore?: (id: string, value: boolean) => void;
}

export const VendorViewModal: React.FC<Props> = ({
  vendor,
  onClose,
  onApprove,
  onReject,
  onDelete,
  onToggleUsedBefore
}) => {
  if (!vendor) return null;

  const handleDownloadFile = () => {
    if (!vendor.profileAttachment?.dataUrl) {
      const blob = new Blob([`Sample Profile Dossier for ${vendor.companyName}`], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = vendor.profileAttachment?.name || 'Company_Profile.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return;
    }
    const a = document.createElement('a');
    a.href = vendor.profileAttachment.dataUrl;
    a.download = vendor.profileAttachment.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleOpenFile = () => {
    if (!vendor.profileAttachment?.dataUrl) {
      alert('In-browser preview is available for uploaded PDF files. You can click download to retrieve this file.');
      return;
    }
    const win = window.open();
    if (win) {
      win.document.write(
        `<iframe src="${vendor.profileAttachment.dataUrl}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#34383B]/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white rounded-xl shadow-2xl border border-[#E5E7EB] overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="bg-[#34383B] px-6 py-4 text-white flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-[#E5E7EB] font-semibold">{vendor.id}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                vendor.status === 'Approved' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                vendor.status === 'Rejected' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                'bg-[#FF7900]/20 text-[#FF7900] border border-[#FF7900]/40'
              }`}>
                {vendor.status}
              </span>
              {vendor.usedByIngrainBefore && (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/40">
                  Used by INGRAIN Before
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold text-white mt-1">
              {vendor.companyName}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs text-[#34383B]">
          
          {/* Internal Admin: Used by INGRAIN Before */}
          <div className="p-4 bg-white rounded-lg border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#73777A] block mb-0.5">
                Internal Admin Classification
              </span>
              <p className="text-sm font-bold text-[#34383B]">Used by INGRAIN Before</p>
              <p className="text-xs text-[#73777A] mt-0.5">
                Mark whether INGRAIN has previously engaged this consultant for projects.
              </p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer bg-[#F5F5F4] hover:bg-slate-100 px-3.5 py-2 rounded-lg border border-[#E5E7EB] transition-colors self-start sm:self-center">
              <input
                type="checkbox"
                checked={!!vendor.usedByIngrainBefore}
                onChange={(e) => onToggleUsedBefore?.(vendor.id, e.target.checked)}
                className="w-4 h-4 rounded text-[#FF7900] focus:ring-[#FF7900] cursor-pointer"
              />
              <span className="text-xs font-bold text-[#34383B]">
                {vendor.usedByIngrainBefore ? 'Yes, previously used' : 'No (Not marked)'}
              </span>
            </label>
          </div>

          {/* 1. Consultant / Company Name & 2. Consultant Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#F5F5F4] rounded-lg border border-[#E5E7EB]">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#73777A] block mb-1">
                1. Consultant / Company Name
              </span>
              <p className="text-sm font-bold text-[#34383B]">{vendor.companyName}</p>
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#73777A] block mb-1">
                2. Consultant Type
              </span>
              <div className="flex flex-wrap gap-1">
                {vendor.consultantTypes.map((type) => (
                  <span key={type} className="px-2 py-0.5 bg-[#34383B] text-white rounded text-[11px] font-medium">
                    {type}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Region & 4. Address */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#F5F5F4] rounded-lg border border-[#E5E7EB]">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#73777A] block mb-1">
                3. Region
              </span>
              <div className="flex flex-wrap gap-1">
                {vendor.regions.map((reg) => (
                  <span key={reg} className="px-2 py-0.5 bg-white border border-[#E5E7EB] rounded text-[11px] font-medium text-[#34383B]">
                    {reg}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#73777A] block mb-1">
                4. Office Address
              </span>
              <p className="text-[#34383B] leading-relaxed whitespace-pre-wrap">{vendor.address || '—'}</p>
            </div>
          </div>

          {/* 5. Contact Person, 6. Designation, 7. Mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-[#F5F5F4] rounded-lg border border-[#E5E7EB]">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#73777A] block mb-1">
                5. Contact Person
              </span>
              <p className="font-semibold text-[#34383B]">{vendor.contactPerson}</p>
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#73777A] block mb-1">
                6. Designation
              </span>
              <p className="text-[#34383B]">{vendor.designation || '—'}</p>
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#73777A] block mb-1">
                7. Mobile Number
              </span>
              <a href={`tel:${vendor.mobileNumber}`} className="font-mono font-semibold text-[#34383B] hover:text-[#FF7900] underline">
                +91 {vendor.mobileNumber}
              </a>
            </div>
          </div>

          {/* 8. Client Credentials */}
          <div className="p-4 bg-white rounded-lg border border-[#E5E7EB] space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#34383B] block">
              8. Client Credentials ({vendor.clientCredentials?.length || 0})
            </span>
            {vendor.clientCredentials && vendor.clientCredentials.length > 0 ? (
              <div className="space-y-2 pt-1">
                {vendor.clientCredentials.map((c, i) => (
                  <div key={c.id || i} className="p-3 bg-[#F5F5F4] rounded border border-[#E5E7EB] space-y-1">
                    <div className="flex items-center justify-between">
                      <strong className="text-[#34383B]">{c.clientName || 'Unnamed Client'}</strong>
                      <span className="font-semibold text-[#FF7900] text-[11px]">{c.projectName || 'Project'}</span>
                    </div>
                    {c.projectType && (
                      <p className="text-[#73777A] text-[11px]">Typology: {c.projectType}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[#73777A] italic">No client credentials provided.</p>
            )}
          </div>

          {/* 9. Consultant Company Profile Attachment */}
          <div className="p-4 bg-white rounded-lg border border-[#E5E7EB] space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#34383B] block">
              9. Consultant Company Profile Attachment
            </span>
            {vendor.profileAttachment ? (
              <div className="p-3 bg-[#F5F5F4] rounded border border-[#E5E7EB] flex items-center justify-between">
                <div className="flex items-center gap-2.5 truncate">
                  <FileText className="w-4 h-4 text-[#73777A] shrink-0" />
                  <div className="truncate">
                    <p className="font-semibold text-[#34383B] truncate">{vendor.profileAttachment.name}</p>
                    <p className="text-[11px] text-[#73777A] font-mono">{vendor.profileAttachment.size}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {vendor.profileAttachment.dataUrl && (
                    <button
                      type="button"
                      onClick={handleOpenFile}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-white border border-[#E5E7EB] hover:border-[#FF7900] hover:text-[#FF7900] rounded text-[#34383B]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleDownloadFile}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-[#34383B] text-white hover:bg-black rounded"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-[#73777A] italic">No company profile attached.</p>
            )}
          </div>

          {/* Registration Status & Metadata */}
          <div className="text-[11px] text-[#73777A] flex items-center justify-between pt-2 border-t border-[#E5E7EB] font-mono">
            <span>Status: <strong className="text-[#34383B]">{vendor.status}</strong></span>
            <span>Last Updated: {new Date(vendor.updatedAt).toLocaleString('en-IN')}</span>
          </div>

        </div>

        {/* Actions Footer */}
        <div className="bg-[#F5F5F4] px-6 py-3.5 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            {vendor.status === 'Approved' ? (
              <span className="px-3 py-1.5 text-xs font-bold bg-emerald-600 text-white border border-emerald-600 rounded tracking-wide shadow-2xs">
                APPROVED
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onApprove(vendor.id)}
                className="px-3 py-1.5 text-xs font-semibold border border-emerald-600 text-emerald-700 bg-white hover:bg-emerald-50 rounded transition-colors"
              >
                Approve
              </button>
            )}

            {vendor.status === 'Rejected' ? (
              <span className="px-3 py-1.5 text-xs font-bold bg-rose-600 text-white border border-rose-600 rounded tracking-wide shadow-2xs">
                REJECTED
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onReject(vendor.id)}
                className="px-3 py-1.5 text-xs font-semibold border border-rose-600 text-rose-700 bg-white hover:bg-rose-50 rounded transition-colors"
              >
                Reject
              </button>
            )}

            <button
              type="button"
              onClick={() => onDelete(vendor.id)}
              className="px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 border border-rose-300 rounded transition-colors"
            >
              Delete
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold bg-white hover:bg-[#F5F5F4] border border-[#34383B] text-[#34383B] rounded"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
