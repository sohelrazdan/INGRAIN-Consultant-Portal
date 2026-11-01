import { SimplifiedFormData, VendorRegistration } from '../types';

const TOKEN_KEY = 'ingrain_admin_auth_token';

export const authStorage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clearToken: () => localStorage.removeItem(TOKEN_KEY)
};

export async function submitPublicRegistration(formData: SimplifiedFormData): Promise<{
  success: boolean;
  registrationId: string;
  message: string;
}> {
  const res = await fetch('/api/public/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to submit registration.');
  }
  return data;
}

export async function adminLogin(email: string, password: string): Promise<{
  token: string;
  admin: { email: string };
}> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Invalid credentials.');
  }

  authStorage.setToken(data.token);
  return data;
}

export async function checkAdminSession(): Promise<boolean> {
  const token = authStorage.getToken();
  if (!token) return false;

  try {
    const res = await fetch('/api/admin/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) {
      authStorage.clearToken();
      return false;
    }
    const data = await res.json();
    return !!data.authenticated;
  } catch {
    return false;
  }
}

export async function adminLogout(): Promise<void> {
  const token = authStorage.getToken();
  if (token) {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (e) {
      // ignore network errors
    }
  }
  authStorage.clearToken();
}

export async function adminChangePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
  const token = authStorage.getToken();
  const res = await fetch('/api/admin/change-password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ currentPassword, newPassword })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to change password.');
  }
  return data;
}

export async function fetchVendors(params: {
  search?: string;
  status?: string;
  consultantType?: string;
  region?: string;
  usedByIngrain?: string;
}): Promise<{
  totalCount: number;
  filteredCount: number;
  vendors: VendorRegistration[];
}> {
  const token = authStorage.getToken();
  const query = new URLSearchParams();
  if (params.search) query.append('search', params.search);
  if (params.status && params.status !== 'All') query.append('status', params.status);
  if (params.consultantType && params.consultantType !== 'All') query.append('consultantType', params.consultantType);
  if (params.region && params.region !== 'All') query.append('region', params.region);
  if (params.usedByIngrain && params.usedByIngrain !== 'All') query.append('usedByIngrain', params.usedByIngrain);

  const res = await fetch(`/api/admin/vendors?${query.toString()}`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to fetch vendor records.');
  }
  return data;
}

export async function updateVendorStatus(id: string, status: string): Promise<VendorRegistration> {
  const token = authStorage.getToken();
  const res = await fetch(`/api/admin/vendors/${id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ status })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to update vendor status.');
  }
  return data.vendor;
}

export async function updateVendorUsedBefore(id: string, usedByIngrainBefore: boolean): Promise<VendorRegistration> {
  const token = authStorage.getToken();
  const res = await fetch(`/api/admin/vendors/${id}/used-before`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ usedByIngrainBefore })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to update Used by INGRAIN Before status.');
  }
  return data.vendor;
}

export async function deleteVendor(id: string): Promise<void> {
  const token = authStorage.getToken();
  const res = await fetch(`/api/admin/vendors/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to delete vendor registration.');
  }
}

export async function downloadExportCsv(): Promise<void> {
  const token = authStorage.getToken();
  const res = await fetch('/api/admin/export', {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!res.ok) {
    throw new Error('Export failed.');
  }

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ingrain_vendors_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}
