import React from 'react';
import { ProfileAttachment } from '../../types';
import { X, Download, FileText, AlertCircle, ExternalLink } from 'lucide-react';

interface Props {
  profile: ProfileAttachment | null;
  companyName: string;
  onClose: () => void;
}

export const CompanyProfileModal: React.FC<Props> = ({ profile, companyName, onClose }) => {
  if (!profile) return null;

  const fileName = profile.name || 'Company_Profile.pdf';
  const isPdf = fileName.toLowerCase().endsWith('.pdf') || profile.type?.includes('pdf');
  const isPpt = fileName.toLowerCase().endsWith('.ppt') || fileName.toLowerCase().endsWith('.pptx');

  const handleDownload = () => {
    if (profile.dataUrl) {
      const a = document.createElement('a');
      a.href = profile.dataUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      // Create mock file for sample data records
      const blob = new Blob([`Sample Profile Dossier for ${companyName}`], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const handleOpenNewTab = () => {
    if (profile.dataUrl) {
      const win = window.open();
      if (win) {
        win.document.write(
          `<iframe src="${profile.dataUrl}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`
        );
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#34383B]/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white rounded-xl shadow-2xl border border-[#E5E7EB] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#34383B] px-6 py-4 text-white flex items-center justify-between shrink-0">
          <div className="min-w-0 pr-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 block">
              Company Profile Document
            </span>
            <h2 className="text-base sm:text-lg font-bold text-white truncate">
              {companyName}
            </h2>
            <p className="text-xs text-slate-300 truncate font-mono mt-0.5">
              {fileName} ({profile.size || 'Attachment'})
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {profile.dataUrl && isPdf && (
              <button
                type="button"
                onClick={handleOpenNewTab}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white rounded transition-colors"
                title="Open in new window"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Full Window</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#FF7900] hover:bg-[#E06B00] text-white rounded transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700 transition-colors ml-1"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Viewer */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#F5F5F4] flex flex-col items-center justify-center min-h-[380px]">
          {isPdf ? (
            profile.dataUrl ? (
              <div className="w-full h-[520px] bg-white rounded-lg border border-[#E5E7EB] overflow-hidden shadow-xs">
                <iframe
                  src={profile.dataUrl}
                  title={`Profile - ${fileName}`}
                  className="w-full h-full border-0"
                />
              </div>
            ) : (
              <div className="max-w-md w-full bg-white p-8 rounded-xl border border-[#E5E7EB] text-center space-y-4 shadow-xs">
                <div className="w-16 h-16 bg-[#FFF7ED] text-[#FF7900] rounded-full flex items-center justify-center mx-auto">
                  <FileText className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#34383B]">PDF Document Preview</h3>
                  <p className="text-xs text-[#73777A] mt-1 font-mono">{fileName}</p>
                  <p className="text-xs text-[#73777A] mt-2 leading-relaxed">
                    This sample profile record is registered with size <strong>{profile.size}</strong>. Click download to retrieve the profile dossier file.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full py-2.5 px-4 bg-[#FF7900] hover:bg-[#E06B00] text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF Dossier</span>
                </button>
              </div>
            )
          ) : isPpt ? (
            <div className="max-w-md w-full bg-white p-8 rounded-xl border border-[#E5E7EB] text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto">
                <FileText className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#34383B]">PowerPoint Presentation</h3>
                <p className="text-xs text-[#73777A] mt-1 font-mono">{fileName}</p>
                <p className="text-xs text-[#73777A] mt-2 leading-relaxed">
                  PowerPoint (.ppt / .pptx) files cannot be rendered directly in-browser. Please download the presentation to view it in PowerPoint or your preferred viewer.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownload}
                className="w-full py-2.5 px-4 bg-[#34383B] hover:bg-black text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Presentation File</span>
              </button>
            </div>
          ) : (
            <div className="max-w-md w-full bg-white p-8 rounded-xl border border-[#E5E7EB] text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 bg-slate-100 text-[#73777A] rounded-full flex items-center justify-center mx-auto">
                <AlertCircle className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#34383B]">File Format Preview</h3>
                <p className="text-xs text-[#73777A] mt-1 font-mono">{fileName}</p>
                <p className="text-xs text-[#73777A] mt-2 leading-relaxed">
                  Direct in-browser preview is unsupported for this format. Please download the file to view its full contents.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownload}
                className="w-full py-2.5 px-4 bg-[#34383B] hover:bg-black text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Attached File</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-white px-6 py-3 border-t border-[#E5E7EB] flex items-center justify-between text-xs text-[#73777A]">
          <span>Uploaded: {profile.uploadedAt ? new Date(profile.uploadedAt).toLocaleDateString('en-IN') : 'Recent'}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold bg-white hover:bg-[#F5F5F4] border border-[#34383B] text-[#34383B] rounded transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
