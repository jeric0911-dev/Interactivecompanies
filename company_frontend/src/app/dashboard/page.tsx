"use client";
import React, { useEffect, useState } from 'react';
import httpClient from '@/services/httpClient';

type UserData = {
  id: string;
  email: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  userType: 'user' | 'company';
  companyName?: string;
  formType?: string;
  status?: string;
};

type MeResponse = {
  success: boolean;
  data: { user: UserData };
};

export default function DashboardPage() {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await httpClient.get<MeResponse>('/api/auth/me');
        if (isMounted) {
          setUser(res.data.user);
        }
      } catch (e) {
        if (isMounted) {
          const msg = e instanceof Error ? e.message : 'Failed to load dashboard data';
          setError(msg);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchData();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Dashboard</h1>
      {loading && <p className="text-gray-600">Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && user && (
        <div className="space-y-2">
          <p><span className="font-semibold">Type:</span> {user.userType}</p>
          <p><span className="font-semibold">Email:</span> {user.email}</p>
          {user.username && <p><span className="font-semibold">Username:</span> {user.username}</p>}
          {user.userType === 'user' && (
            <>
              {user.firstName && <p><span className="font-semibold">First name:</span> {user.firstName}</p>}
              {user.lastName && <p><span className="font-semibold">Last name:</span> {user.lastName}</p>}
            </>
          )}
          {user.userType === 'company' && (
            <>
              {user.companyName && <p><span className="font-semibold">Company:</span> {user.companyName}</p>}
              {user.formType && <p><span className="font-semibold">Form type:</span> {user.formType}</p>}
              {user.status && <p><span className="font-semibold">Status:</span> {user.status}</p>}
            </>
          )}
        </div>
      )}
    </div>
  );
}


