import React from "react";
import {
  TEST_ITEMS,
  useJobTrackerTestStatus,
} from "../hooks/useJobTrackerTestStatus";

export const Jt07TestChecklistPage: React.FC = () => {
  const { status, passedCount, total, allPassed, toggleItem, resetAll } =
    useJobTrackerTestStatus();

  return (
    <div className="jt-page jt-page--test">
      <header className="jt-page__header">
        <div className="jt-page__title-block">
          <h1 className="jt-heading-xl">Built-In Test Checklist</h1>
          <p className="jt-text-muted">
            Run these checks before shipping a Job Notification update.
          </p>
        </div>

        <div className="jt-test-summary">
          <div className="jt-test-summary__row">
            <span className="jt-test-summary__label">Tests Passed:</span>
            <span className="jt-test-summary__value">
              {passedCount} / {total}
            </span>
          </div>
          {!allPassed && (
            <p className="jt-test-summary__warning">
              Resolve all issues before shipping.
            </p>
          )}
        </div>
      </header>

      <section className="jt-card jt-card--elevated jt-test-card">
        <div className="jt-test-card__header">
          <h2 className="jt-heading-md">Test Checklist</h2>
          <button
            type="button"
            className="jt-button jt-button--ghost jt-button--sm"
            onClick={resetAll}
          >
            Reset Test Status
          </button>
        </div>

        <ul className="jt-checklist">
          {TEST_ITEMS.map((item) => {
            const checked = status[item.id];
            return (
              <li key={item.id} className="jt-checklist__item">
                <label className="jt-checklist__label">
                  <input
                    type="checkbox"
                    className="jt-checkbox"
                    checked={checked}
                    onChange={() => toggleItem(item.id)}
                  />
                  <span className="jt-checklist__text">{item.label}</span>
                </label>
                <button
                  type="button"
                  className="jt-icon-button jt-icon-button--subtle"
                  title="How to test"
                  aria-label={`How to test: ${item.label}`}
                >
                  ?
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};

