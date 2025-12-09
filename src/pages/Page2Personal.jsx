// src/pages/Page2Personal.jsx
import React, { useEffect, useState, useRef, useCallback } from "react";
import { useForm } from "../context/FormContext";
import Input from "../components/form/Input";
import Textarea from "../components/form/Textarea";
import FileUpload from "../components/form/FileUpload";
import OTPInput from "../components/form/OTPInput";
import "./Page2Personal.css";
import {
  isValidAadhaar,
  isValidMobile,
  isValidPin,
  isValidPAN,
} from "../utils/validators";

function Page2Personal() {
  const {
    state,
    setField,
    goNext,
    goPrev,
    canProceedPersonal,
    layoutConfig,
    errors,
    validatePersonal,
  } = useForm();

  const [selfiePreview, setSelfiePreview] = useState(null);

  // Voice state
  const [activeField, setActiveField] = useState(null);
  const [statusText, _setStatusText] = useState(""); // visible status text
  const [isError, setIsError] = useState(false);

  // refs to avoid stale closures inside recognition handlers
  const recognitionRef = useRef(null);
  const statusRef = useRef("");
  const activeFieldRef = useRef(null);

  // wrapper to keep state + ref in sync for status
  const setStatus = useCallback((text) => {
    statusRef.current = text;
    _setStatusText(text);
  }, []);

  // keep activeField ref in sync
  useEffect(() => {
    activeFieldRef.current = activeField;
  }, [activeField]);

  /* ------------------ Selfie Preview ------------------ */
  useEffect(() => {
    if (state.selfie && typeof state.selfie !== "string") {
      const url = URL.createObjectURL(state.selfie);
      setSelfiePreview(url);
      return () => URL.revokeObjectURL(url);
    }
    if (state.selfie && typeof state.selfie === "string") {
      setSelfiePreview(state.selfie);
      return;
    }
    setSelfiePreview(null);
  }, [state.selfie]);

  const handleSelfieChange = (file) => {
    setField("selfie", file);
  };

  const handleObcCertChange = (file) => {
    setField("obc_certificate", file);
  };

  /* ------------------ Robust voice logic ------------------ */
  const startListening = useCallback(
    (fieldName) => {
      // Browser check
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert("Voice input not supported. Please use Google Chrome.");
        return;
      }

      // Abort any previous instance
      try {
        if (recognitionRef.current) {
          recognitionRef.current.abort();
          recognitionRef.current = null;
        }
        if (window.recognitionInstance) {
          window.recognitionInstance.abort();
          window.recognitionInstance = null;
        }
      } catch (err) {
        // ignore abort errors
      }

      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      window.recognitionInstance = recognition; // keep alive

      recognition.lang = "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setActiveField(fieldName);
        setIsError(false);
        setStatus("Listening...");
      };

      recognition.onresult = (event) => {
        setStatus("Processing...");
        const transcript = event.results?.[0]?.[0]?.transcript ?? "";
        const cleanText = transcript.replace(/\.$/, "");

        // Format numbers for specific fields
        if (["mobile_number", "pin", "aadhaar_number", "pan_card_number"].includes(fieldName)) {
          setField(fieldName, cleanText.replace(/[\s-]/g, ""));
        } else {
          setField(fieldName, cleanText);
        }

        setStatus("Done!");
        // small delay to show Done then clear
        setTimeout(() => {
          if (activeFieldRef.current === fieldName) {
            setActiveField(null);
            setStatus("");
          }
        }, 1500);
      };

      recognition.onerror = (event) => {
        console.error("Mic Error:", event.error);
        setIsError(true);

        if (event.error === "no-speech") {
          setStatus("No speech detected.");
        } else if (event.error === "network") {
          setStatus("Network Error (Check HTTPS).");
        } else if (event.error === "not-allowed") {
          setStatus("Mic Blocked.");
        } else {
          setStatus(`Error: ${event.error}`);
        }

        // Clear after a short while
        setTimeout(() => {
          setActiveField(null);
          setStatus("");
        }, 3000);
      };

      recognition.onend = () => {
        // If it ended while we expected listening, clear indicator
        if (statusRef.current === "Listening...") {
          setActiveField(null);
          setStatus("");
        }
      };

      try {
        recognition.start();
      } catch (e) {
        console.error("Could not start recognition:", e);
        alert("Could not start microphone.");
      }
    },
    [setField, setStatus]
  );

  // Clean up recognition on unmount
  useEffect(() => {
    return () => {
      try {
        if (recognitionRef.current) {
          recognitionRef.current.abort();
          recognitionRef.current = null;
        }
        if (window.recognitionInstance) {
          window.recognitionInstance.abort();
          window.recognitionInstance = null;
        }
      } catch (err) {
        // ignore
      }
    };
  }, []);

  // Helper to render Mic + Status
  const renderMic = (fieldName) => {
    const isActive = activeField === fieldName;

    return (
      <>
        {isActive && (
          <span
            className="mic-status"
            style={{
              color: isError ? "red" : statusText === "Done!" ? "green" : "#2563eb",
            }}
            aria-live="polite"
          >
            {statusText}
          </span>
        )}

        <button
          type="button"
          className={`mic-btn ${isActive && !isError && statusText !== "Done!" ? "listening" : ""}`}
          onClick={() => startListening(fieldName)}
          title="Tap to Speak"
          aria-pressed={isActive}
          aria-label={isActive ? `Stop voice input for ${fieldName}` : `Start voice input for ${fieldName}`}
        >
          {isActive ? "🛑" : "🎙️"}
        </button>
      </>
    );
  };

  return (
    <div className="page page--personal">
      <div className="page2-title">
        <span className="page2-title-pill">Step 02 of 05</span>
        <div className="page2-title-main">
          <span className="page2-title-emoji">👤</span>
          <div>
            <div className="page2-title-text">Personal Information</div>
            <div className="page2-title-sub">
              Fill in your identity, contact details and upload documents.
            </div>
          </div>
        </div>
      </div>

      <div className={layoutConfig?.containerClass ?? "container"}>
        <div className="full-panel">
          <div className="panel-header">
            <div className="panel-title">
              <span className="header-deco" aria-hidden>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="3" width="18" height="18" rx="4" fill="#eef4ff" />
                  <path d="M8 12h8M8 9h8" stroke="#2563eb" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              Fill your Details
            </div>
            <div className="panel-sub">Step 02 · Personal Information &amp; Documents</div>
          </div>

          <div className="panel-grid">
            {/* Identity */}
            <div className="panel-card panel-card--span4">
              <div className="card-heading">
                <span className="heading-emoji">🪪</span> Identity
              </div>

              <div className="input-with-mic">
                <Input
                  label="Full Name"
                  value={state.full_name}
                  onChange={(val) => setField("full_name", val)}
                  placeholder="Enter your full name"
                  required
                />
                {renderMic("full_name")}
              </div>
              {errors.full_name && <p className="field-error">{errors.full_name}</p>}

              <div className="input-with-mic">
                <Input
                  label="Mobile Number"
                  type="tel"
                  value={state.mobile_number}
                  onChange={(val) => {
                    const digits = val.replace(/\D/g, "").slice(0, 10);
                    setField("mobile_number", digits);
                  }}
                  placeholder="Enter mobile number"
                  inputMode="numeric"
                  maxLength={10}
                  required
                />
                {renderMic("mobile_number")}
              </div>
              {state.mobile_number && !isValidMobile(state.mobile_number) && (
                <p className="field-error">Enter a valid 10-digit mobile number.</p>
              )}

              <div className="otp-wrapper">
                <OTPInput mobile={state.mobile_number} onVerified={() => setField("status_otp", "verified")} />
              </div>
            </div>

            {/* Address */}
            <div className="panel-card panel-card--span4">
              <div className="card-heading">
                <span className="heading-emoji">🏠</span> Address
              </div>

              <div className="input-with-mic">
                <Textarea
                  label="Address"
                  value={state.address}
                  onChange={(val) => setField("address", val)}
                  placeholder="House no, street, locality"
                  required
                />
                {renderMic("address")}
              </div>
              {errors.address && <p className="field-error">{errors.address}</p>}

              <div className="two-cols">
                <div className="input-with-mic">
                  <Input
                    label="PIN Code"
                    value={state.pin}
                    onChange={(val) => {
                      const digits = val.replace(/\D/g, "").slice(0, 6);
                      setField("pin", digits);
                    }}
                    placeholder="6-digit PIN"
                    inputMode="numeric"
                    maxLength={6}
                    required
                  />
                  {renderMic("pin")}
                </div>

                <div className="input-with-mic">
                  <Input
                    label="Aadhaar Number"
                    value={state.aadhaar_number}
                    onChange={(val) => {
                      const digits = val.replace(/\D/g, "").slice(0, 12);
                      setField("aadhaar_number", digits);
                    }}
                    placeholder="12-digit Aadhaar"
                    inputMode="numeric"
                    maxLength={12}
                    required
                  />
                  {renderMic("aadhaar_number")}
                </div>
              </div>

              {state.pin && !isValidPin(state.pin) && <p className="field-error">PIN must be 6 digits.</p>}
              {state.aadhaar_number && !isValidAadhaar(state.aadhaar_number) && (
                <p className="field-error">Aadhaar must be 12 digits.</p>
              )}

              <div className="two-cols--full input-with-mic">
                <Input
                  label="PAN Card Number"
                  value={state.pan_card_number}
                  onChange={(val) => setField("pan_card_number", val.toUpperCase().slice(0, 10))}
                  placeholder="ABCDE1234F"
                  maxLength={10}
                  required
                />
                {renderMic("pan_card_number")}
              </div>
              {state.pan_card_number && !isValidPAN(state.pan_card_number) && (
                <p className="field-error">Enter a valid PAN (ABCDE1234F).</p>
              )}
              {errors.pan_card_number && <p className="field-error">{errors.pan_card_number}</p>}
            </div>

            {/* Documents */}
            <div className="panel-card panel-card--span4">
              <div className="card-heading">
                <span className="heading-emoji">📸</span> Upload Documents
              </div>

              <FileUpload label="Upload Selfie" onChange={handleSelfieChange} accept="image/*" required />
              {errors.selfie && <p className="field-error">{errors.selfie}</p>}

              {selfiePreview && (
                <div className="selfie-preview">
                  <p className="muted">Selfie Preview</p>
                  <img src={selfiePreview} alt="Selfie preview" className="selfie-img" />
                </div>
              )}

              <div className="divider" />

              <div className="caste-upload-block">
                <label className="input-label upload-label">Upload OBC, SC or ST Caste Certificate</label>
                <FileUpload
                  label="OBC, SC or ST Caste Certificate"
                  onChange={handleObcCertChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                />
                {errors.obc_certificate && <p className="field-error">{errors.obc_certificate}</p>}
                <p className="muted caste-note">
                  If you belong to OBC, SC or ST, please upload the caste certificate to avail this scheme.
                </p>
              </div>
            </div>

            {/* Notes */}
            <div className="panel-card panel-card--span4 panel-card--tall panel-card--info">
              <div className="card-heading">
                <span className="heading-emoji">💡</span> Important
              </div>
              <div className="info-content">
                <ul className="tips-list">
                  <li>
                    <strong>Voice Input:</strong> Tap the 🎙️. If it says "Listening...", speak clearly.
                  </li>
                  <li>Ensure your Aadhaar, PAN and mobile number match your official documents.</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="panel-actions">
            <button type="button" className="btn btn-secondary" onClick={goPrev}>
              ← Back
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => goNext(validatePersonal)}
              disabled={!canProceedPersonal}
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Page2Personal;
