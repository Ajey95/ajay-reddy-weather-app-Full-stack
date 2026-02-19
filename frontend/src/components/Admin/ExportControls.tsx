'use client';

import React from 'react';
import { Download, FileJson, FileType } from 'lucide-react';

interface ExportControlsProps {
    onExport: (format: 'json' | 'csv') => void;
}

const ExportControls: React.FC<ExportControlsProps> = ({ onExport }) => {
    return (
        <div className="flex gap-4 justify-end mb-4">
            <button
                onClick={() => onExport('json')}
                className="glass-button flex items-center gap-2 text-sm"
            >
                <FileJson size={16} />
                Export JSON
            </button>
            <button
                onClick={() => onExport('csv')}
                className="glass-button flex items-center gap-2 text-sm"
            >
                <FileType size={16} />
                Export CSV
            </button>
        </div>
    );
};

export default ExportControls;
