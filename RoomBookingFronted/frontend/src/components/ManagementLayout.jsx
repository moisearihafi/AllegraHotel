import React from 'react';
import { Outlet } from 'react-router-dom';
import DashboardShell from './DashboardShell';

export default function ManagementLayout() {
  return (
    <DashboardShell>
      <Outlet />
    </DashboardShell>
  );
}
