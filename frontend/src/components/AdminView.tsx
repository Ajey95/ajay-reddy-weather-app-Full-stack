import React from 'react';
import { User } from '../types';

interface AdminViewProps {
    onClose: () => void;
}



const AdminView: React.FC<AdminViewProps> = ({ onClose }) => {
    const [users, setUsers] = React.useState<User[]>([]);
    const [logs, setLogs] = React.useState<any[]>([]);
    const [config, setConfig] = React.useState({ OPENWEATHER_API_KEY: '', MAPBOX_API_KEY: '' });
    const [loading, setLoading] = React.useState(true);
    const [saving, setSaving] = React.useState(false);

    React.useEffect(() => {
        const fetchData = async () => {
            try {
                const [usersRes, logsRes, configRes] = await Promise.all([
                    fetch('http://localhost:5000/api/admin/users'),
                    fetch('http://localhost:5000/api/admin/logs'),
                    fetch('http://localhost:5000/api/admin/config')
                ]);
                const usersData = await usersRes.json();
                const logsData = await logsRes.json();
                const configData = await configRes.json();

                setUsers(usersData);
                setLogs(logsData);
                setConfig(configData);
            } catch (error) {
                console.error('Failed to fetch admin data', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        try {
            await fetch('http://localhost:5000/api/admin/config', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config)
            });
            alert('Settings saved successfully!');
        } catch (error) {
            alert('Failed to save settings.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-20 pb-24 overflow-y-auto font-display">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-background-dark/80 backdrop-blur-sm"
                onClick={onClose}
            ></div>

            {/* Modal Content */}
            <div className="relative w-full max-w-md glass-overlay rounded-3xl p-5 neon-glow animate-fade-in-up">
                {/* Header */}
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/20 rounded-lg text-primary">
                            <span className="material-icons-outlined">admin_panel_settings</span>
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Admin Settings</h2>
                            <p className="text-xs text-slate-400">System Configuration V1.0</p>
                        </div>
                    </div>
                    <button
                        className="text-slate-400 hover:text-white transition-colors"
                        onClick={onClose}
                    >
                        <span className="material-icons-outlined">close</span>
                    </button>
                </div>

                <div className="space-y-6">
                    {/* API Config Section */}
                    <section>
                        <h3 className="text-xs font-bold text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                            <span className="material-icons-outlined text-sm">vpn_key</span> API Configuration
                        </h3>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-xs text-slate-400 mb-1 ml-1">OpenWeather API Key</label>
                                <div className="relative">
                                    <input
                                        type="password"
                                        value={config.OPENWEATHER_API_KEY}
                                        onChange={(e) => setConfig({ ...config, OPENWEATHER_API_KEY: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-mono tracking-wider"
                                    />
                                    <button className="absolute right-3 top-2.5 text-slate-500 hover:text-primary">
                                        <span className="material-icons-outlined text-sm">visibility_off</span>
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 mb-1 ml-1">MapBox Token</label>
                                <div className="relative">
                                    <input
                                        type="password"
                                        value={config.MAPBOX_API_KEY}
                                        onChange={(e) => setConfig({ ...config, MAPBOX_API_KEY: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-mono tracking-wider"
                                    />
                                    <button className="absolute right-3 top-2.5 text-slate-500 hover:text-primary">
                                        <span className="material-icons-outlined text-sm">visibility_off</span>
                                    </button>
                                </div>
                            </div>
                            <button className="w-full py-2 bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary text-xs font-bold rounded-lg uppercase tracking-wider transition-all mt-2 neon-text shadow-[0_0_10px_rgba(13,204,242,0.1)]">
                                Verify Connections
                            </button>
                        </div>
                    </section>

                    {/* User Management Section */}
                    <section>
                        <h3 className="text-xs font-bold text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                            <span className="material-icons-outlined text-sm">group</span> User Management
                        </h3>
                        <div className="bg-black/20 rounded-xl border border-white/5 overflow-hidden">
                            {users.map((user) => (
                                <div key={user.id} className={`p-3 border-b border-white/5 flex items-center justify-between hover:bg-white/5 transition-colors ${user.status === 'Inactive' ? 'opacity-60' : ''}`}>
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${user.colors} flex items-center justify-center text-xs font-bold ${user.role === 'Viewer' ? '' : 'text-white'}`}>
                                            {user.initials}
                                        </div>
                                        <div>
                                            <p className={`text-sm font-medium ${user.role === 'Viewer' ? 'text-slate-300' : 'text-white'}`}>{user.name}</p>
                                            <p className={`text-[10px] ${user.role === 'Viewer' ? 'text-slate-500' : 'text-slate-400'}`}>{user.role} • {user.status}</p>
                                        </div>
                                    </div>
                                    <div className="relative inline-block w-8 align-middle select-none">
                                        <input
                                            type="checkbox"
                                            className="toggle-checkbox absolute block w-4 h-4 rounded-full bg-white border-4 border-slate-900 appearance-none cursor-pointer transition-transform duration-200 ease-in-out transform z-10"
                                            checked={user.status === 'Active'}
                                            readOnly
                                            style={{ right: user.status === 'Active' ? '0' : 'unset' }}
                                        />
                                        <label className={`toggle-label block overflow-hidden h-4 rounded-full cursor-pointer border border-white/10 ${user.status === 'Active' ? 'bg-primary' : 'bg-slate-800'}`}></label>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* System Logs Section */}
                    <section>
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-2">
                                <span className="material-icons-outlined text-sm">terminal</span> System Logs
                            </h3>
                        </div>
                        <div className="bg-[#0c0c0c] border border-white/10 rounded-xl p-3 h-24 overflow-y-auto terminal-text text-xs shadow-inner shadow-black/50 mb-4">
                            {logs.map((log) => (
                                <div key={log.id} className={`${log.color} mb-1`}>{log.text}</div>
                            ))}
                            <div className="text-slate-500 animate-pulse">_</div>
                        </div>
                    </section>

                    {/* Data Export Section */}
                    <section>
                        <h3 className="text-xs font-bold text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                            <span className="material-icons-outlined text-sm">download</span> Export Data
                        </h3>
                        <div className="flex gap-3">
                            <a href="http://localhost:5000/api/history/export?format=csv" target="_blank" rel="noopener noreferrer" className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-2 transition-colors">
                                <span className="material-icons-outlined text-sm">description</span> CSV
                            </a>
                            <a href="http://localhost:5000/api/history/export?format=json" target="_blank" rel="noopener noreferrer" className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-2 transition-colors">
                                <span className="material-icons-outlined text-sm">code</span> JSON
                            </a>
                        </div>
                    </section>

                    {/* Footer Actions */}
                    <div className="flex gap-3 pt-2">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex-1 bg-primary text-background-dark font-bold py-3 rounded-xl shadow-[0_0_20px_rgba(13,204,242,0.4)] hover:shadow-[0_0_30px_rgba(13,204,242,0.6)] transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            <span className="material-icons-outlined text-lg">save</span>
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button className="px-4 bg-white/5 border border-white/10 text-white font-medium rounded-xl hover:bg-white/10 transition-colors flex items-center justify-center">
                            <span className="material-icons-outlined text-primary neon-text">refresh</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminView;
