'use client';

import React from 'react';
import { Trash2, Edit2, FileDown } from 'lucide-react';

interface HistoryItem {
    _id: string;
    location: string;
    date: string;
    temperature: number;
}

interface HistoryTableProps {
    history: HistoryItem[];
    onDelete: (id: string) => void;
    onEdit: (item: HistoryItem) => void;
}

const HistoryTable: React.FC<HistoryTableProps> = ({ history, onDelete, onEdit }) => {
    return (
        <div className="glass-panel overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-white/80">
                    <thead className="bg-white/10 uppercase text-xs font-bold tracking-wider">
                        <tr>
                            <th className="px-6 py-4">Location</th>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Temp</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                        {history.map((item) => (
                            <tr key={item._id} className="hover:bg-white/5 transition-colors">
                                <td className="px-6 py-4 font-medium text-white">{item.location}</td>
                                <td className="px-6 py-4">{new Date(item.date).toLocaleDateString()}</td>
                                <td className="px-6 py-4">{item.temperature}°</td>
                                <td className="px-6 py-4 text-right flex justify-end gap-2">
                                    <button
                                        onClick={() => onEdit(item)}
                                        className="p-2 bg-blue-500/20 hover:bg-blue-500/40 rounded-lg text-blue-200 transition-all"
                                        title="Edit"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button
                                        onClick={() => onDelete(item._id)}
                                        className="p-2 bg-red-500/20 hover:bg-red-500/40 rounded-lg text-red-200 transition-all"
                                        title="Delete"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {history.length === 0 && (
                <div className="text-center py-8 text-white/40">No history found.</div>
            )}
        </div>
    );
};

export default HistoryTable;
