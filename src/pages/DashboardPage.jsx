import React, { useState } from 'react';
import MainLayout from  '../components/layout/MainLayout';
import DashboardCards from '../components/dashboards/DashboardCards';
import ApplicationTable from '../components/dashboards/ApplicationTable';
import ApplicationDetails from '../components/dashboards/ApplicationDetails';
import { applicationsData } from '../data/applications';

const DashboardPage = ({ applications: initialApplications, setApplications: setInitialApplications }) => {
  const [applications, setApplications] = useState(initialApplications ?? applicationsData);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const handleViewApplication = (app) => {
    setSelectedApplication(app);
    setIsDetailsOpen(true);
  };

  const handleStatusUpdate = (appId, newStatus) => {
    setApplications(prev => prev.map(app => 
      app.id === appId ? { ...app, status: newStatus } : app
    ));
    
    if (selectedApplication && selectedApplication.id === appId) {
      setSelectedApplication(prev => ({ ...prev, status: newStatus }));
    }
  };

  const handleDownloadReport = () => {
    const data = JSON.stringify(selectedApplication, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `application-${selectedApplication.id}-report.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <MainLayout>
      <div className="animate-slide-up">
        <DashboardCards applications={applications} />
        
        <div className="mb-8">
          <ApplicationTable 
            applications={applications}
            onViewApplication={handleViewApplication}
            onStatusUpdate={handleStatusUpdate}
          />
        </div>

        {isDetailsOpen && selectedApplication && (
          <ApplicationDetails
            application={selectedApplication}
            onClose={() => setIsDetailsOpen(false)}
            onStatusUpdate={handleStatusUpdate}
            onDownloadReport={handleDownloadReport}
          />
        )}
      </div>
    </MainLayout>
  );
};

export default DashboardPage;