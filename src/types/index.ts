export type VendorStatus = 'Pending' | 'Approved' | 'Rejected';

export interface ClientCredentialItem {
  id: string;
  clientName: string;
  projectName: string;
  projectType: string;
}

export interface ProfileAttachment {
  name: string;
  size: string;
  type: string;
  dataUrl?: string;
  uploadedAt: string;
}

export interface VendorRegistration {
  id: string; // e.g. "ING-2026-1042"
  createdAt: string;
  updatedAt: string;
  status: VendorStatus;

  // 1. Company / Consultant Name
  companyName: string;

  // 2. Consultant Type (Multi-select)
  consultantTypes: string[];

  // 3. Region (Multi-select)
  regions: string[];

  // 4. Address (Complete office address including City and State)
  address: string;

  // 5. Contact Person Name
  contactPerson: string;

  // 6. Designation
  designation: string;

  // 7. Mobile Number (Indian mobile validation)
  mobileNumber: string;

  // 8. Client Credentials (Repeatable client & project entries)
  clientCredentials: ClientCredentialItem[];

  // 9. Company Profile Attachment (PDF, PPT, PPTX up to 20MB)
  profileAttachment?: ProfileAttachment | null;

  // 10. Internal Admin flag: Used by INGRAIN Before
  usedByIngrainBefore?: boolean;
}

export interface SimplifiedFormData {
  companyName: string;
  consultantTypes: string[];
  otherConsultantType?: string;
  regions: string[];
  address: string;
  contactPerson: string;
  designation: string;
  mobileNumber: string;
  clientCredentials: ClientCredentialItem[];
  profileAttachment?: ProfileAttachment | null;
}

export interface AdminUser {
  email: string;
}
