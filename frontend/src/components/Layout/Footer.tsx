import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="fixed bottom-0 left-0 w-full z-[60]">
            <div className="glass-panel border-t border-white/10 px-6 py-4 flex items-center justify-center backdrop-blur-xl bg-background-dark/90 text-center">
                <div className="flex flex-col items-center">
                    <p className="text-[10px] text-slate-400 font-light tracking-wider">
                        Built by <span className="text-primary font-medium">Ajay Bhargava</span> for <span className="text-white">PM Accelerator</span>
                    </p>
                    <p className="text-[9px] text-slate-500 mt-1 max-w-sm leading-tight hidden md:block">
                        PM Accelerator (PMA) is a premier professional development program designed to train and mentor aspiring product managers.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
