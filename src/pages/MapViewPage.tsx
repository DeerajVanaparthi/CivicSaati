import React from 'react';
import { AuthorityLayout } from '../components/AuthorityLayout';
import { ComplaintMap } from '../components/ComplaintMap';

export const MapViewPage: React.FC = () => {
  return (
    <AuthorityLayout
      title="Civic Issue Map View"
      subtitle="Geospatial overview of reported grievances color-coded by priority"
    >
      <ComplaintMap heightClass="h-[520px]" />
    </AuthorityLayout>
  );
};
