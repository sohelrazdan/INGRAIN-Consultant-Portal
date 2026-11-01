import React, { useState, useRef } from 'react';
import { SimplifiedFormData, ClientCredentialItem } from '../../types';
import { CONSULTANT_TYPES, REGIONS, PROJECT_TYPES } from '../../data/constants';
import { submitPublicRegistration } from '../../services/api';
import { SearchableMultiSelect } from '../SearchableMultiSelect';
import { SearchableSelect } from '../SearchableSelect';
import { IngrainLogo } from '../IngrainLogo';
import {
  UploadCloud, FileText, CheckCircle2, Plus, Trash2,
  Copy, Check, AlertCircle, ChevronDown, X
} from 'lucide-react';

const INITIAL_FORM_STATE: SimplifiedFormData = {
  companyName: '',
  consultantTypes: [],
  otherConsultantType: '',
  regions: [],
  address: '',
  contactPerson: '',
  designation: '',
  mobileNumber: '',
  clientCredentials: [
    {
      id: 'item_1',
      clientName: '',
      projectName: '',
      projectType: 'Commercial'
    }
  ],
  profileAttachment: null
};

export const GoogleFormsRegistration: React.FC = () => {
  const [formData, setFormData] = useState<SimplifiedFormData>(INITIAL_FORM_STATE);
  const [fileError, setFileError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<{
    registrationId: string;
    message: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Client Credentials repeatable entries
  const handleAddCredential = () => {
    const newItem: ClientCredentialItem = {
      id: `item_${Date.now()}`,
      clientName: '',
      projectName: '',
      projectType: 'Commercial'
    };
    setFormData((prev) => ({
      ...prev,
      clientCredentials: [...prev.clientCredentials, newItem]
    }));
  };

  const handleUpdateCredential = (index: number, field: keyof ClientCredentialItem, value: string) => {
    setFormData((prev) => {
      const copy = [...prev.clientCredentials];
      copy[index] = { ...copy[index], [field]: value };
      return { ...prev, clientCredentials: copy };
    });
  };

  const handleRemoveCredential = (index: number) => {
    if (formData.clientCredentials.length <= 1) {
      setFormData((prev) => ({
        ...prev,
        clientCredentials: [{ id: 'item_1', clientName: '', projectName: '', projectType: 'Commercial' }]
      }));
      return;
    }
    setFormData((prev) => ({
      ...prev,
      clientCredentials: prev.clientCredentials.filter((_, idx) => idx !== index)
    }));
  };

  // File Upload Handlers (PDF, PPT, PPTX up to 20MB)
  const handleFileSelect = (files: FileList | null) => {
    setFileError(null);
    if (!files || files.length === 0) return;

    const file = files[0];
    const allowedExtensions = ['.pdf', '.ppt', '.pptx'];
    const fileName = file.name.toLowerCase();
    const isAllowed = allowedExtensions.some((ext) => fileName.endsWith(ext));

    if (!isAllowed) {
      setFileError('Invalid file format. Please upload a PDF, PPT, or PPTX file.');
      return;
    }

    const maxSizeBytes = 20 * 1024 * 1024; // 20 MB
    if (file.size > maxSizeBytes) {
      setFileError('File size exceeds the 20 MB limit. Please upload a smaller file.');
      return;
    }

    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    const sizeStr = parseFloat(sizeMb) > 0.1 ? `${sizeMb} MB` : `${(file.size / 1024).toFixed(0)} KB`;

    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({
        ...prev,
        profileAttachment: {
          name: file.name,
          size: sizeStr,
          type: file.type || 'application/pdf',
          dataUrl: reader.result as string,
          uploadedAt: new Date().toISOString()
        }
      }));
    };
    reader.readAsDataURL(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = () => {
    setFormData((prev) => ({ ...prev, profileAttachment: null }));
    setFileError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Indian mobile validation: 10 digits starting with 6, 7, 8, or 9
  const validateMobile = (mobile: string): boolean => {
    const raw = mobile.replace(/\D/g, '');
    const ten = raw.length === 12 && raw.startsWith('91')
      ? raw.slice(2)
      : (raw.length === 11 && raw.startsWith('0') ? raw.slice(1) : raw);
    return /^[6-9]\d{9}$/.test(ten);
  };

  // Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    // 1. Consultant / Company Name
    if (!formData.companyName.trim()) {
      errors.companyName = 'Consultant / Company Name is required.';
    }

    // 2. Consultant Type
    if (formData.consultantTypes.length === 0) {
      errors.consultantTypes = 'Please select at least one Consultant Type from the dropdown.';
    }

    // 3. Region
    if (formData.regions.length === 0) {
      errors.regions = 'Please select at least one Region from the dropdown.';
    }

    // 4. Office Address
    if (!formData.address.trim()) {
      errors.address = 'Office Address is required.';
    }

    // 5. Contact Person
    if (!formData.contactPerson.trim()) {
      errors.contactPerson = 'Contact Person Name is required.';
    }

    // 7. Mobile Number
    if (!formData.mobileNumber.trim()) {
      errors.mobileNumber = 'Mobile Number is required.';
    } else if (!validateMobile(formData.mobileNumber)) {
      errors.mobileNumber = 'Please enter a valid 10-digit Indian Mobile Number (starting with 6, 7, 8, or 9).';
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      const firstKey = Object.keys(errors)[0];
      const elem = document.getElementById(`field_${firstKey}`);
      if (elem) {
        elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setValidationErrors({});
    setSubmitting(true);

    try {
      let finalTypes = [...formData.consultantTypes];
      if (finalTypes.includes('Other Consultant') && formData.otherConsultantType?.trim()) {
        finalTypes = finalTypes.map((t) =>
          t === 'Other Consultant' ? `Other (${formData.otherConsultantType?.trim()})` : t
        );
      }

      const payload: SimplifiedFormData = {
        ...formData,
        consultantTypes: finalTypes
      };

      const res = await submitPublicRegistration(payload);
      setSubmitting(false);
      setSubmissionSuccess({
        registrationId: res.registrationId,
        message: res.message
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setSubmitting(false);
      alert(err.message || 'Submission failed. Please check your network and try again.');
    }
  };

  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetForAnotherResponse = () => {
    setFormData(INITIAL_FORM_STATE);
    setSubmissionSuccess(null);
    setValidationErrors({});
    setFileError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // SUCCESS CONFIRMATION SCREEN
  if (submissionSuccess) {
    return (
      <div className="min-h-screen bg-[#F5F5F4] py-8 sm:py-12 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto space-y-4">
          
          <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden shadow-xs">
            <div className="h-1.5 bg-[#FF7900]" />
            <div className="p-6 sm:p-8 space-y-5">
              <div className="pb-4 border-b border-[#E5E7EB]">
                <IngrainLogo height={32} className="h-8 w-auto mb-2" />
                <h1 className="text-xl font-bold tracking-tight text-[#34383B]">
                  Consultant Registration
                </h1>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#FF7900] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-base font-bold text-[#34383B]">
                      Your response has been recorded.
                    </h2>
                    <p className="text-xs sm:text-sm text-[#73777A] mt-1 leading-relaxed">
                      Thank you for registering with INGRAIN. Your consultant registration has been successfully submitted. Our team will review your details.
                    </p>
                  </div>
                </div>

                {/* Reference ID Card */}
                <div className="p-4 bg-[#F5F5F4] border border-[#E5E7EB] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-[#73777A] font-semibold block">
                      Registration Reference Number
                    </span>
                    <span className="text-xl font-bold font-mono text-[#34383B] tracking-tight">
                      {submissionSuccess.registrationId}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopyId(submissionSuccess.registrationId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#34383B] hover:border-[#FF7900] hover:text-[#FF7900] text-[#34383B] rounded shadow-2xs self-start sm:self-center transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#FF7900]" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#73777A]" />
                        <span>Copy Number</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleResetForAnotherResponse}
                  className="text-xs sm:text-sm text-[#34383B] hover:text-[#FF7900] font-semibold underline"
                >
                  Submit another response
                </button>
              </div>
            </div>
          </div>

          <div className="text-center text-[11px] text-[#73777A]">
            INGRAIN · Consultant Registration Portal
          </div>

        </div>
      </div>
    );
  }

  // SINGLE-PAGE GOOGLE FORMS STYLE REGISTRATION FORM
  return (
    <div className="min-h-screen bg-[#F5F5F4] py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-4">
        
        {/* Header Card */}
        <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden shadow-xs">
          <div className="h-1.5 bg-[#FF7900]" />
          <div className="p-6 sm:p-8 space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#34383B]">
              Consultant Registration
            </h1>
            <p className="text-sm text-[#73777A] leading-relaxed">
              Register your consultancy with INGRAIN. Share your professional expertise, client credentials, and company profile.
            </p>
            <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between text-xs">
              <span className="text-rose-600 font-medium">
                * Indicates required question
              </span>
              <span className="text-[#73777A] text-[11px]">
                Single-Page Form
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">

          {/* 1. Consultant / Company Name */}
          <div
            id="field_companyName"
            className={`bg-white rounded-xl border p-6 shadow-xs transition-colors ${
              validationErrors.companyName ? 'border-rose-400 ring-1 ring-rose-200' : 'border-[#E5E7EB]'
            }`}
          >
            <label className="block text-sm font-semibold text-[#34383B] mb-1">
              1. Consultant / Company Name <span className="text-rose-500">*</span>
            </label>
            <p className="text-xs text-[#73777A] mb-3">
              Official registered business name or consultant firm name.
            </p>
            <input
              type="text"
              value={formData.companyName}
              onChange={(e) => {
                setFormData({ ...formData, companyName: e.target.value });
                if (validationErrors.companyName) {
                  setValidationErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.companyName;
                    return copy;
                  });
                }
              }}
              placeholder="Your answer"
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white text-[#34383B] focus:border-[#FF7900] focus:ring-1 focus:ring-[#FF7900] focus:outline-none transition-colors"
            />
            {validationErrors.companyName && (
              <p className="text-xs text-rose-600 mt-2 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{validationErrors.companyName}</span>
              </p>
            )}
          </div>

          {/* 2. Consultant Type (Searchable Multi-Select Dropdown - NO CHECKBOXES) */}
          <div
            id="field_consultantTypes"
            className={`bg-white rounded-xl border p-6 shadow-xs transition-colors ${
              validationErrors.consultantTypes ? 'border-rose-400 ring-1 ring-rose-200' : 'border-[#E5E7EB]'
            }`}
          >
            <label className="block text-sm font-semibold text-[#34383B] mb-1">
              2. Consultant Type <span className="text-rose-500">*</span>
            </label>
            <p className="text-xs text-[#73777A] mb-3">
              Search and select all relevant consulting categories. Click the dropdown to open.
            </p>

            <SearchableMultiSelect
              options={CONSULTANT_TYPES}
              selectedValues={formData.consultantTypes}
              onChange={(types) => {
                setFormData({ ...formData, consultantTypes: types });
                if (validationErrors.consultantTypes) {
                  setValidationErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.consultantTypes;
                    return copy;
                  });
                }
              }}
              placeholder="Choose consultant categories from dropdown..."
              searchPlaceholder="Search consultant categories..."
              error={!!validationErrors.consultantTypes}
            />

            {/* Other text if selected */}
            {formData.consultantTypes.includes('Other Consultant') && (
              <div className="mt-3 pt-3 border-t border-[#E5E7EB]">
                <label className="block text-xs font-medium text-[#34383B] mb-1">
                  Specify Other Consultant Category
                </label>
                <input
                  type="text"
                  value={formData.otherConsultantType || ''}
                  onChange={(e) => setFormData({ ...formData, otherConsultantType: e.target.value })}
                  placeholder="e.g. Acoustic Consultant, Lighting Consultant..."
                  className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded-lg bg-white text-[#34383B] focus:border-[#FF7900] focus:ring-1 focus:ring-[#FF7900] focus:outline-none"
                />
              </div>
            )}

            {validationErrors.consultantTypes && (
              <p className="text-xs text-rose-600 mt-2 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{validationErrors.consultantTypes}</span>
              </p>
            )}
          </div>

          {/* 3. Region (Searchable Multi-Select Dropdown - NO CHECKBOXES) */}
          <div
            id="field_regions"
            className={`bg-white rounded-xl border p-6 shadow-xs transition-colors ${
              validationErrors.regions ? 'border-rose-400 ring-1 ring-rose-200' : 'border-[#E5E7EB]'
            }`}
          >
            <label className="block text-sm font-semibold text-[#34383B] mb-1">
              3. Region <span className="text-rose-500">*</span>
            </label>
            <p className="text-xs text-[#73777A] mb-3">
              Search and select operational regions from the dropdown.
            </p>

            <SearchableMultiSelect
              options={REGIONS}
              selectedValues={formData.regions}
              onChange={(regs) => {
                setFormData({ ...formData, regions: regs });
                if (validationErrors.regions) {
                  setValidationErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.regions;
                    return copy;
                  });
                }
              }}
              placeholder="Choose operating regions from dropdown..."
              searchPlaceholder="Search regions..."
              error={!!validationErrors.regions}
            />

            {validationErrors.regions && (
              <p className="text-xs text-rose-600 mt-2 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{validationErrors.regions}</span>
              </p>
            )}
          </div>

          {/* 4. Office Address */}
          <div
            id="field_address"
            className={`bg-white rounded-xl border p-6 shadow-xs transition-colors ${
              validationErrors.address ? 'border-rose-400 ring-1 ring-rose-200' : 'border-[#E5E7EB]'
            }`}
          >
            <label className="block text-sm font-semibold text-[#34383B] mb-1">
              4. Office Address <span className="text-rose-500">*</span>
            </label>
            <p className="text-xs text-[#73777A] mb-3">
              Complete office address (including building, street, City, State, and PIN code in this single field).
            </p>
            <textarea
              rows={3}
              value={formData.address}
              onChange={(e) => {
                setFormData({ ...formData, address: e.target.value });
                if (validationErrors.address) {
                  setValidationErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.address;
                    return copy;
                  });
                }
              }}
              placeholder="Your answer"
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white text-[#34383B] focus:border-[#FF7900] focus:ring-1 focus:ring-[#FF7900] focus:outline-none transition-colors resize-y"
            />
            {validationErrors.address && (
              <p className="text-xs text-rose-600 mt-2 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{validationErrors.address}</span>
              </p>
            )}
          </div>

          {/* 5. Contact Person */}
          <div
            id="field_contactPerson"
            className={`bg-white rounded-xl border p-6 shadow-xs transition-colors ${
              validationErrors.contactPerson ? 'border-rose-400 ring-1 ring-rose-200' : 'border-[#E5E7EB]'
            }`}
          >
            <label className="block text-sm font-semibold text-[#34383B] mb-1">
              5. Contact Person <span className="text-rose-500">*</span>
            </label>
            <p className="text-xs text-[#73777A] mb-3">
              Full name of the principal consultant or primary liaison.
            </p>
            <input
              type="text"
              value={formData.contactPerson}
              onChange={(e) => {
                setFormData({ ...formData, contactPerson: e.target.value });
                if (validationErrors.contactPerson) {
                  setValidationErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.contactPerson;
                    return copy;
                  });
                }
              }}
              placeholder="Your answer"
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white text-[#34383B] focus:border-[#FF7900] focus:ring-1 focus:ring-[#FF7900] focus:outline-none transition-colors"
            />
            {validationErrors.contactPerson && (
              <p className="text-xs text-rose-600 mt-2 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{validationErrors.contactPerson}</span>
              </p>
            )}
          </div>

          {/* 6. Designation */}
          <div className="bg-white rounded-xl border border-[#E5E7EB] p-6 shadow-xs">
            <label className="block text-sm font-semibold text-[#34383B] mb-1">
              6. Designation
            </label>
            <p className="text-xs text-[#73777A] mb-3">
              Official title or role (e.g. Principal Architect, Director, Managing Partner).
            </p>
            <input
              type="text"
              value={formData.designation}
              onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
              placeholder="Your answer"
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white text-[#34383B] focus:border-[#FF7900] focus:ring-1 focus:ring-[#FF7900] focus:outline-none transition-colors"
            />
          </div>

          {/* 7. Mobile Number */}
          <div
            id="field_mobileNumber"
            className={`bg-white rounded-xl border p-6 shadow-xs transition-colors ${
              validationErrors.mobileNumber ? 'border-rose-400 ring-1 ring-rose-200' : 'border-[#E5E7EB]'
            }`}
          >
            <label className="block text-sm font-semibold text-[#34383B] mb-1">
              7. Mobile Number <span className="text-rose-500">*</span>
            </label>
            <p className="text-xs text-[#73777A] mb-3">
              10-digit Indian mobile number for communication.
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-[#34383B] bg-[#F5F5F4] px-2.5 py-2 rounded-lg border border-[#E5E7EB]">
                +91
              </span>
              <input
                type="tel"
                maxLength={14}
                value={formData.mobileNumber}
                onChange={(e) => {
                  setFormData({ ...formData, mobileNumber: e.target.value });
                  if (validationErrors.mobileNumber) {
                    setValidationErrors((prev) => {
                      const copy = { ...prev };
                      delete copy.mobileNumber;
                      return copy;
                    });
                  }
                }}
                placeholder="e.g. 98201 44521"
                className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white text-[#34383B] focus:border-[#FF7900] focus:ring-1 focus:ring-[#FF7900] focus:outline-none transition-colors font-mono"
              />
            </div>
            {validationErrors.mobileNumber && (
              <p className="text-xs text-rose-600 mt-2 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{validationErrors.mobileNumber}</span>
              </p>
            )}
          </div>

          {/* 8. Client Credentials (Repeatable Section with Project Type Dropdown) */}
          <div className="bg-white rounded-xl border border-[#E5E7EB] p-6 shadow-xs space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#34383B] mb-1">
                8. Client Credentials
              </label>
              <p className="text-xs text-[#73777A]">
                Share prominent client and project engagements. Use the dropdown to classify project typologies.
              </p>
            </div>

            <div className="space-y-4">
              {formData.clientCredentials.map((item, index) => (
                <div
                  key={item.id || index}
                  className="p-4 bg-[#F5F5F4]/60 border border-[#E5E7EB] rounded-lg space-y-3 relative"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-[#E5E7EB]">
                    <span className="text-xs font-bold text-[#34383B] uppercase tracking-wider">
                      Credential Entry #{index + 1}
                    </span>
                    {formData.clientCredentials.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCredential(index)}
                        className="text-xs text-rose-600 hover:text-rose-800 flex items-center gap-1"
                        title="Remove entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-[#34383B] mb-1">
                        Client Name
                      </label>
                      <input
                        type="text"
                        value={item.clientName}
                        onChange={(e) => handleUpdateCredential(index, 'clientName', e.target.value)}
                        placeholder="e.g. Oberoi Realty, Lodha Group, Taj Hotels"
                        className="w-full px-3 py-2 text-xs bg-white border border-[#E5E7EB] rounded-lg text-[#34383B] focus:border-[#FF7900] focus:ring-1 focus:ring-[#FF7900] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#34383B] mb-1">
                        Project Name
                      </label>
                      <input
                        type="text"
                        value={item.projectName}
                        onChange={(e) => handleUpdateCredential(index, 'projectName', e.target.value)}
                        placeholder="e.g. Solitaire Tower, Grand Hyatt Resort"
                        className="w-full px-3 py-2 text-xs bg-white border border-[#E5E7EB] rounded-lg text-[#34383B] focus:border-[#FF7900] focus:ring-1 focus:ring-[#FF7900] focus:outline-none"
                      />
                    </div>

                    {/* Project Type: SINGLE-SELECT DROPDOWN */}
                    <div>
                      <label className="block text-xs font-medium text-[#34383B] mb-1">
                        Project Type
                      </label>
                      <SearchableSelect
                        options={PROJECT_TYPES}
                        value={item.projectType}
                        onChange={(val) => handleUpdateCredential(index, 'projectType', val)}
                        placeholder="Select project typology from dropdown..."
                        searchPlaceholder="Search project type..."
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Repeat button: Orange plus icon, charcoal text */}
            <div className="pt-1">
              <button
                type="button"
                onClick={handleAddCredential}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#34383B] bg-white hover:bg-[#F5F5F4] border border-[#34383B] hover:border-[#FF7900] rounded-lg shadow-2xs transition-colors"
              >
                <Plus className="w-4 h-4 text-[#FF7900]" />
                <span>Add Another Client / Project</span>
              </button>
            </div>
          </div>

          {/* 9. Consultant Company Profile Attachment */}
          <div className="bg-white rounded-xl border border-[#E5E7EB] p-6 shadow-xs space-y-3">
            <div>
              <label className="block text-sm font-semibold text-[#34383B] mb-1">
                9. Consultant Company Profile Attachment
              </label>
              <p className="text-xs text-[#73777A]">
                Upload your firm&apos;s credentials dossier or portfolio (PDF, PPT, or PPTX format. Maximum 20 MB).
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.ppt,.pptx"
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
            />

            {formData.profileAttachment ? (
              <div className="p-4 bg-[#F5F5F4] border border-[#E5E7EB] rounded-lg flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 truncate">
                  <div className="w-9 h-9 rounded bg-white border border-[#E5E7EB] flex items-center justify-center shrink-0 font-bold text-xs text-[#34383B] font-mono">
                    FILE
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-bold text-[#34383B] truncate">
                      {formData.profileAttachment.name}
                    </p>
                    <p className="text-[11px] text-[#73777A] font-mono">
                      {formData.profileAttachment.size}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1 text-xs font-medium text-[#34383B] bg-white hover:bg-slate-50 rounded border border-[#E5E7EB]"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                    title="Remove File"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFileSelect(e.dataTransfer.files);
                }}
                className="border-2 border-dashed border-[#E5E7EB] hover:border-[#FF7900] p-6 rounded-lg text-center cursor-pointer transition-colors bg-[#F5F5F4]/40"
              >
                <UploadCloud className="w-8 h-8 text-[#73777A] mx-auto mb-2" />
                <p className="text-xs font-semibold text-[#34383B]">
                  Choose file or drag and drop here
                </p>
                <p className="text-[11px] text-[#73777A] mt-0.5">
                  PDF, PPT, or PPTX up to 20 MB
                </p>
              </div>
            )}

            {fileError && (
              <p className="text-xs text-rose-600 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{fileError}</span>
              </p>
            )}
          </div>

          {/* SUBMIT BUTTON - INGRAIN ORANGE */}
          <div className="pt-2 flex items-center justify-between">
            <button
              type="submit"
              disabled={submitting}
              className="px-8 py-3 text-sm font-bold uppercase tracking-wider text-white bg-[#FF7900] hover:bg-[#E06B00] active:bg-[#C96000] rounded-lg shadow-sm transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>SUBMIT REGISTRATION</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.confirm('Clear all form responses?')) {
                  setFormData(INITIAL_FORM_STATE);
                  setValidationErrors({});
                  setFileError(null);
                }
              }}
              className="text-xs text-[#73777A] hover:text-[#34383B] font-medium"
            >
              Clear form
            </button>
          </div>

        </form>

        <div className="text-center text-[11px] text-[#73777A] pt-4">
          INGRAIN · Consultant Registration Portal
        </div>

      </div>
    </div>
  );
};
