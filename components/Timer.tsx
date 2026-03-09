
import React from 'react';

interface TimerProps {
    time: number | null;
}

const Timer: React.FC<TimerProps> = ({ time }) => {
    if (time === null) {
        return null;
    }

    return (
        <div className="text-center p-3 bg-brand-primary rounded-lg">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Execution Time</h3>
            <p className="text-2xl font-mono font-bold text-brand-accent">
                {time.toFixed(2)}<span className="text-lg ml-1">ms</span>
            </p>
        </div>
    );
};

export default Timer;
