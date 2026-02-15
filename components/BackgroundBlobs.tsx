'use client';

import React from 'react';

export function BackgroundBlobs() {
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {/* Top Left Purple Blob */}
            <div
                className="absolute -top-20 -left-20 w-64 h-64 bg-[#B482DC]/25 animate-blob-float"
                style={{
                    borderRadius: '40% 60% 70% 30% / 60% 30% 40% 70%',
                }}
            />

            {/* Middle Right Green Blob */}
            <div
                className="absolute top-1/3 -right-20 w-72 h-72 bg-[#82DCB4]/20 animate-blob-float delay-2000"
                style={{
                    borderRadius: '60% 40% 30% 70% / 40% 60% 70% 30%',
                }}
            />

            {/* Bottom Left Purple Blob */}
            <div
                className="absolute bottom-20 -left-10 w-56 h-56 bg-[#B482DC]/20 animate-blob-float delay-1000"
                style={{
                    borderRadius: '50% 50% 20% 80% / 25% 80% 20% 67%',
                }}
            />

            {/* Bottom Right Green Blob */}
            <div
                className="absolute -bottom-10 right-0 w-60 h-60 bg-[#82DCB4]/25 animate-blob-float delay-3000"
                style={{
                    borderRadius: '30% 70% 70% 30% / 30% 30% 70% 70%',
                }}
            />
        </div>
    );
}
