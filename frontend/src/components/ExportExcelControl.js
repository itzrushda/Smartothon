import React, { useState } from 'react';
import { exportRegistrationsToExcel } from '../utils/exportExcel';

const ExportExcelControl = ({ registrations = [], disabled = false, onExported }) => {
  const [mode, setMode] = useState('all');

  const handleExport = () => {
    const result = exportRegistrationsToExcel(registrations, mode);
    if (onExported) onExported(result);
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      <select
        className="form-control"
        value={mode}
        onChange={(e) => setMode(e.target.value)}
        aria-label="Excel export status filter"
        style={{ width: 'auto', minWidth: 180, padding: '9px 14px' }}
        disabled={disabled}
      >
        <option value="all">All Students</option>
        <option value="approved">Approved Only</option>
        <option value="active">Approved + Pending</option>
      </select>
      <button
        type="button"
        className="btn btn-gold"
        onClick={handleExport}
        disabled={disabled || registrations.length === 0}
        title="Download single Excel workbook with one sheet per event"
      >
        📥 Export Excel
      </button>
    </div>
  );
};

export default ExportExcelControl;
