import React from "react";

// Public holidays list (matching user specification)
const PUBLIC_HOLIDAYS_2026 = {
  "2026-01-14": "Kite Festival",
  "2026-01-26": "Republic Day",
  "2026-03-04": "Dhuleti",
  "2026-08-15": "Independence Day",
  "2026-08-28": "Rakhi",
  "2026-10-02": "Gandhi Jayanti",
  "2026-11-08": "Diwali",
  "2026-11-10": "New Year",
  "2026-11-11": "Bhai Duj",
};


export function LeaveCalendarGrid({ leaves = [], onSelectDate, onSelectLeave, onSelectHoliday }) {
  const year = 2026;
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Helper to map date to leave status
  const getLeaveForDate = (dateStr) => {
    return leaves.find((l) => {
      return dateStr >= l.start_date && dateStr <= l.end_date;
    });
  };

  const handleDayClick = (dateStr) => {
    const holidayName = PUBLIC_HOLIDAYS_2026[dateStr];
    if (holidayName) {
      if (onSelectHoliday) onSelectHoliday(dateStr, holidayName);
      return;
    }

    const leave = getLeaveForDate(dateStr);
    if (leave) {
      if (onSelectLeave) onSelectLeave(leave);
      return;
    }

    if (onSelectDate) {
      onSelectDate(dateStr);
    }
  };

  const renderMonth = (monthIndex) => {
    const firstDay = new Date(year, monthIndex, 1).getDay(); // 0 is Sunday
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

    const blanks = Array.from({ length: firstDay }, (_, i) => i);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    return (
      <div key={monthIndex} className="mini-month-card">
        <div className="mini-month-header">
          <span className="mini-month-name">{monthNames[monthIndex]} {year}</span>
        </div>

        <div className="mini-month-days-header">
          <span>S</span>
          <span>M</span>
          <span>T</span>
          <span>W</span>
          <span>T</span>
          <span>F</span>
          <span>S</span>
        </div>

        <div className="mini-month-grid">
          {blanks.map((b) => (
            <div key={`blank-${b}`} className="mini-day-cell blank" />
          ))}

          {days.map((d) => {
            const mStr = String(monthIndex + 1).padStart(2, "0");
            const dStr = String(d).padStart(2, "0");
            const dateStr = `${year}-${mStr}-${dStr}`;

            const holidayName = PUBLIC_HOLIDAYS_2026[dateStr];
            const leave = getLeaveForDate(dateStr);

            let cellClass = "mini-day-cell clickable-day";
            let tooltip = `${dateStr} (Click to view details or apply)`;

            if (holidayName) {
              cellClass += " is-holiday";
              tooltip = `${holidayName} (${dateStr}) - Click for details`;
            } else if (leave) {
              if (leave.status === "approved") {
                cellClass += " is-approved";
                tooltip = `Validated: ${leave.leave_type.toUpperCase()} - Click for details`;
              } else if (leave.status === "pending") {
                cellClass += " is-pending";
                tooltip = `To Approve: ${leave.leave_type.toUpperCase()} - Click for details`;
              } else if (leave.status === "rejected") {
                cellClass += " is-rejected";
                tooltip = `Refused: ${leave.leave_type.toUpperCase()} - Click for details`;
              }
            }

            return (
              <div
                key={d}
                className={cellClass}
                title={tooltip}
                onClick={() => handleDayClick(dateStr)}
              >
                <span>{d}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="leave-calendar-container">
      {/* 12 Months Grid */}
      <div className="leave-months-grid">
        {Array.from({ length: 12 }, (_, i) => renderMonth(i))}
      </div>

      {/* Legend & Holidays Panel */}
      <div className="leave-legend-panel">
        <div className="legend-section">
          <h4 className="legend-title">Legend</h4>
          <div className="legend-items">
            <div className="legend-item">
              <span className="legend-color approved-swatch" />
              <span>Validated (Approved)</span>
            </div>
            <div className="legend-item">
              <span className="legend-color pending-swatch" />
              <span>To Approve (Pending)</span>
            </div>
            <div className="legend-item">
              <span className="legend-color rejected-swatch" />
              <span>Refused (Rejected)</span>
            </div>
            <div className="legend-item">
              <span className="legend-color holiday-swatch" />
              <span>Public Holiday</span>
            </div>
          </div>
        </div>

        <div className="holidays-section">
          <h4 className="legend-title">Public Holidays ({year})</h4>
          <p className="holidays-sub">Click any holiday to inspect details</p>
          <ul className="holidays-list">
            {Object.entries(PUBLIC_HOLIDAYS_2026).map(([dateStr, name]) => {
              const d = new Date(dateStr);
              const formattedDate = d.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              });
              return (
                <li
                  key={dateStr}
                  className="holiday-row clickable-holiday"
                  onClick={() => onSelectHoliday && onSelectHoliday(dateStr, name)}
                  title={`Click to view details for ${name}`}
                >
                  <span className="holiday-date">{formattedDate}</span>
                  <span className="holiday-name">{name}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <style>{`
        .leave-calendar-container {
          display: grid;
          grid-template-columns: 1fr 290px;
          gap: 22px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 18px;
          padding: 24px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
        }

        .leave-months-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }

        @media (max-width: 1300px) {
          .leave-months-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        @media (max-width: 1024px) {
          .leave-calendar-container {
            grid-template-columns: 1fr;
          }
          .leave-months-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 640px) {
          .leave-months-grid {
            grid-template-columns: 1fr;
          }
        }

        .mini-month-card {
          border: 1px solid #f1f5f9;
          border-radius: 12px;
          padding: 12px;
          background: #f8fafc;
        }

        .mini-month-header {
          text-align: center;
          margin-bottom: 8px;
        }

        .mini-month-name {
          font-size: 0.84rem;
          font-weight: 800;
          color: #1e293b;
        }

        .mini-month-days-header {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          text-align: center;
          font-size: 0.68rem;
          font-weight: 700;
          color: #94a3b8;
          margin-bottom: 4px;
        }

        .mini-month-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 3px;
        }

        .mini-day-cell {
          aspect-ratio: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.72rem;
          font-weight: 500;
          color: #475569;
          border-radius: 6px;
          transition: all 0.15s ease;
        }

        .clickable-day {
          cursor: pointer;
        }

        .clickable-day:not(.blank):hover {
          background: #e2e8f0;
          transform: scale(1.08);
          font-weight: 700;
        }

        .mini-day-cell.blank {
          visibility: hidden;
        }

        .mini-day-cell.is-approved {
          background: #8b5cf6;
          color: #ffffff;
          font-weight: 700;
          box-shadow: 0 1px 4px rgba(139, 92, 246, 0.4);
        }

        .mini-day-cell.is-pending {
          background: #f59e0b;
          color: #ffffff;
          font-weight: 700;
        }

        .mini-day-cell.is-rejected {
          background: #ef4444;
          color: #ffffff;
          font-weight: 700;
        }

        .mini-day-cell.is-holiday {
          background: #f43f5e;
          color: #ffffff;
          font-weight: 800;
          border-radius: 50%;
        }

        /* Legend Panel */
        .leave-legend-panel {
          border-left: 1px solid #f1f5f9;
          padding-left: 20px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .legend-title {
          font-size: 0.92rem;
          font-weight: 800;
          color: #0f172a;
          margin: 0 0 4px 0;
          letter-spacing: -0.01em;
        }

        .holidays-sub {
          font-size: 0.72rem;
          color: #94a3b8;
          margin: 0 0 10px 0;
        }

        .legend-items {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.8rem;
          color: #475569;
          font-weight: 600;
        }

        .legend-color {
          width: 14px;
          height: 14px;
          border-radius: 4px;
          flex-shrink: 0;
        }

        .approved-swatch { background: #8b5cf6; }
        .pending-swatch { background: #f59e0b; }
        .rejected-swatch { background: #ef4444; }
        .holiday-swatch { background: #f43f5e; border-radius: 50%; }

        .holidays-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .clickable-holiday {
          cursor: pointer;
          border-radius: 6px;
          padding: 4px 6px;
          transition: background 0.15s ease;
        }

        .clickable-holiday:hover {
          background: #fff1f2;
        }

        .holiday-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.78rem;
          border-bottom: 1px dashed #f1f5f9;
        }

        .holiday-date {
          font-weight: 700;
          color: #f43f5e;
        }

        .holiday-name {
          color: #475569;
          text-align: right;
        }
      `}</style>
    </div>
  );
}
