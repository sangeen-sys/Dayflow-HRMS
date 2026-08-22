import React, { useState } from "react";

export function LeaveRequestModal({ isOpen, onClose, onSubmit, balances }) {
  const [leaveType, setLeaveType] = useState("paid");
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [endDate, setEndDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const calculateDays = () => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) return 0;
    const diff = Math.abs(end - start);
    return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
  };

  const daysCount = calculateDays();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (new Date(endDate) < new Date(startDate)) {
      setError("End date cannot be earlier than start date");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        leave_type: leaveType,
        start_date: startDate,
        end_date: endDate,
        remarks,
      });
      onClose();
    } catch (err) {
      setError(err.message || "Failed to submit leave request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="leave-modal-overlay">
      <div className="leave-modal-card animate-fade-in">
        <div className="leave-modal-header">
          <div>
            <h3 className="leave-modal-title">New Time Off Request</h3>
            <p className="leave-modal-subtitle">Submit a leave request for supervisor approval</p>
          </div>
          <button className="leave-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {error && (
          <div className="leave-modal-error">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="leave-modal-form">
          {/* Time Off Type */}
          <div className="leave-form-field">
            <label className="leave-form-label">Time Off Type</label>
            <div className="leave-type-grid">
              <label className={`leave-type-option ${leaveType === "paid" ? "selected" : ""}`}>
                <input
                  type="radio"
                  name="leaveType"
                  value="paid"
                  checked={leaveType === "paid"}
                  onChange={() => setLeaveType("paid")}
                />
                <div className="type-meta">
                  <span className="type-title">🌴 Paid Time Off</span>
                  <span className="type-sub">{balances?.paid?.available ?? 24} days left</span>
                </div>
              </label>

              <label className={`leave-type-option ${leaveType === "sick" ? "selected" : ""}`}>
                <input
                  type="radio"
                  name="leaveType"
                  value="sick"
                  checked={leaveType === "sick"}
                  onChange={() => setLeaveType("sick")}
                />
                <div className="type-meta">
                  <span className="type-title">🩺 Sick Time Off</span>
                  <span className="type-sub">{balances?.sick?.available ?? 7} days left</span>
                </div>
              </label>

              <label className={`leave-type-option ${leaveType === "unpaid" ? "selected" : ""}`}>
                <input
                  type="radio"
                  name="leaveType"
                  value="unpaid"
                  checked={leaveType === "unpaid"}
                  onChange={() => setLeaveType("unpaid")}
                />
                <div className="type-meta">
                  <span className="type-title">📋 Unpaid Leave</span>
                  <span className="type-sub">No quota limit</span>
                </div>
              </label>
            </div>
          </div>

          {/* Date Range */}
          <div className="leave-form-row">
            <div className="leave-form-field">
              <label className="leave-form-label">Start Date</label>
              <input
                type="date"
                className="leave-form-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="leave-form-field">
              <label className="leave-form-label">End Date</label>
              <input
                type="date"
                className="leave-form-input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Days summary pill */}
          <div className="leave-duration-pill">
            <span>Duration: <strong>{daysCount} {daysCount === 1 ? "day" : "days"}</strong></span>
          </div>

          {/* Remarks / Reason */}
          <div className="leave-form-field">
            <label className="leave-form-label">Reason / Remarks (Optional)</label>
            <textarea
              className="leave-form-textarea"
              rows="3"
              placeholder="Provide context for your manager (e.g. family vacation, doctor appointment)..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>

          {/* Actions */}
          <div className="leave-modal-actions">
            <button
              type="button"
              className="leave-btn-cancel"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="leave-btn-submit"
              disabled={submitting || daysCount <= 0}
            >
              {submitting ? "Submitting..." : "Submit Time Off Request"}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .leave-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.7);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 999;
          padding: 20px;
        }

        .leave-modal-card {
          background: #ffffff;
          border-radius: 20px;
          width: 100%;
          max-width: 520px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          overflow: hidden;
          animation: modalPop 0.2s ease-out;
        }

        @keyframes modalPop {
          from {
            opacity: 0;
            transform: scale(0.96);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .leave-modal-header {
          padding: 22px 26px;
          border-bottom: 1px solid #f1f5f9;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          background: #f8fafc;
        }

        .leave-modal-title {
          font-size: 1.2rem;
          font-weight: 800;
          color: #0f172a;
          margin: 0 0 4px 0;
        }

        .leave-modal-subtitle {
          font-size: 0.82rem;
          color: #64748b;
          margin: 0;
        }

        .leave-modal-close {
          background: #e2e8f0;
          border: none;
          color: #475569;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          cursor: pointer;
          font-size: 0.9rem;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .leave-modal-close:hover {
          background: #cbd5e1;
          color: #0f172a;
        }

        .leave-modal-error {
          background: #fee2e2;
          border-left: 4px solid #ef4444;
          color: #991b1b;
          padding: 12px 20px;
          font-size: 0.86rem;
        }

        .leave-modal-form {
          padding: 24px 26px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .leave-form-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .leave-form-label {
          font-size: 0.84rem;
          font-weight: 700;
          color: #334155;
        }

        .leave-type-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
        }

        .leave-type-option {
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          padding: 10px 12px;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
        }

        .leave-type-option input {
          display: none;
        }

        .leave-type-option.selected {
          border-color: #4f46e5;
          background: #eef2ff;
          box-shadow: 0 2px 8px rgba(79, 70, 229, 0.15);
        }

        .type-meta {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .type-title {
          font-size: 0.82rem;
          font-weight: 700;
          color: #0f172a;
        }

        .type-sub {
          font-size: 0.72rem;
          color: #64748b;
        }

        .leave-form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .leave-form-input, .leave-form-textarea {
          width: 100%;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          padding: 10px 14px;
          font-size: 0.88rem;
          color: #0f172a;
          font-family: inherit;
          outline: none;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }

        .leave-form-input:focus, .leave-form-textarea:focus {
          border-color: #4f46e5;
          box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.15);
        }

        .leave-duration-pill {
          background: #f8fafc;
          border: 1px dashed #cbd5e1;
          padding: 8px 14px;
          border-radius: 8px;
          font-size: 0.82rem;
          color: #475569;
          text-align: center;
        }

        .leave-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 8px;
        }

        .leave-btn-cancel {
          border: 1px solid #cbd5e1;
          background: #ffffff;
          color: #475569;
          padding: 10px 18px;
          border-radius: 10px;
          font-weight: 600;
          font-size: 0.88rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .leave-btn-cancel:hover {
          background: #f1f5f9;
        }

        .leave-btn-submit {
          background: #4f46e5;
          color: #ffffff;
          border: none;
          padding: 10px 22px;
          border-radius: 10px;
          font-weight: 700;
          font-size: 0.88rem;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.25);
        }

        .leave-btn-submit:hover:not(:disabled) {
          background: #4338ca;
        }

        .leave-btn-submit:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @media (max-width: 540px) {
          .leave-type-grid {
            grid-template-columns: 1fr;
          }
          .leave-form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
