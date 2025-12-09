// src/pages/Page1Eligibility.jsx
import React from 'react';
import { useForm } from '../context/FormContext';
import Select from '../components/form/Select';
import { isEligible } from '../utils/validators';
import './Page1Eligibility.css';

function Page1Eligibility() {
  const { state, update, goNext } = useForm();

  const eligible = isEligible(state.obc_category, state.below_3_lakh);
  const showError =
    state.obc_category && state.below_3_lakh && !eligible;

  const handleNext = () => {
    if (eligible) goNext();
  };

  return (
    <div className="eligibility-overlay">
      <div className="eligibility-popup">
        <h2 className="popup-title">Eligibility Check</h2>
        <p className="popup-subtitle">
          Please confirm the following details
        </p>

        <Select
          label="Do you belong to OBC category?"
          value={state.obc_category}
          onChange={(val) => update({ obc_category: val })}
          options={[
            { value: 'yes', label: 'Yes' },
            { value: 'no', label: 'No' },
          ]}
          placeholder="Select"
          required
        />

        <Select
          label="Is your annual income below 3 Lakh?"
          value={state.below_3_lakh}
          onChange={(val) => update({ below_3_lakh: val })}
          options={[
            { value: 'yes', label: 'Yes' },
            { value: 'no', label: 'No' },
          ]}
          placeholder="Select"
          required
        />

        {showError && (
          <div className="popup-error">
            You are not eligible. Both answers must be <b>Yes</b>.
          </div>
        )}

        <div className="popup-actions">
          <button
            className="btn btn-primary"
            onClick={handleNext}
            disabled={!eligible}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default Page1Eligibility;
