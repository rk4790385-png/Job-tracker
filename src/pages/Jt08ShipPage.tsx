import React from "react";
import { Link, Navigate } from "react-router-dom";
import { useJobTrackerTestStatus } from "../hooks/useJobTrackerTestStatus";

export const Jt08ShipPage: React.FC = () => {
  const { allPassed, passedCount, total } = useJobTrackerTestStatus();

  if (!allPassed) {
    // Hard-block navigation to /jt/08-ship until all tests are passed.
    return <Navigate to="/jt/07-test" replace />;
  }

  return (
    <div className="jt-page jt-page--ship">
      <header className="jt-page__header">
        <h1 className="jt-heading-xl">Ready to Ship</h1>
        <p className="jt-text-success">
          All tests passed ({passedCount} / {total}). You can proceed with your
          normal shipping flow.
        </p>
      </header>

      <section className="jt-card jt-card--elevated jt-ship-card">
        <h2 className="jt-heading-md">Ship Checklist</h2>
        <p className="jt-text-body">
          Your Job Notification Tracker release is now cleared by the built-in
          test checklist. Follow your existing deployment steps from here.
        </p>
      </section>
    </div>
  );
};

