'use client';

import React from 'react';
import { Youtube, Map } from 'lucide-react';

const MediaWidget = () => {
    return (
        <div className="glass-panel w-full h-64 flex items-center justify-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center gap-4 transition-all group-hover:bg-black/30">
                <div className="text-center p-4">
                    <Youtube className="w-12 h-12 text-red-500 mx-auto mb-2 opacity-80" />
                    <p className="text-xs text-white/70">Video Feed</p>
                </div>
                <div className="w-px h-16 bg-white/10"></div>
                <div className="text-center p-4">
                    <Map className="w-12 h-12 text-blue-500 mx-auto mb-2 opacity-80" />
                    <p className="text-xs text-white/70">Map View</p>
                </div>
            </div>
            <div className="absolute bottom-2 right-2 text-[10px] text-white/30 uppercase tracking-widest">
                Media Widget
            </div>
        </div>
    );
};

export default MediaWidget;
