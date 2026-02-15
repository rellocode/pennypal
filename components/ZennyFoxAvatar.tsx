import React from 'react';
import { motion } from 'framer-motion';

interface ZennyFoxAvatarProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    isListening?: boolean;
}

export function ZennyFoxAvatar({
    size = 'md',
    className = '',
    isListening = false,
}: ZennyFoxAvatarProps) {
    const sizeClasses = {
        sm: 'w-8 h-8',
        md: 'w-12 h-12',
        lg: 'w-16 h-16',
    };

    return (
        <div className="relative inline-flex items-center justify-center">
            {/* Listening Waves */}
            {isListening && (
                <>
                    <motion.div
                        className="absolute inset-0 rounded-full border-2 border-indigo-200"
                        animate={{ scale: [1, 1.4, 1.8], opacity: [0.5, 0.2, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                    />
                    <motion.div
                        className="absolute inset-0 rounded-full border-2 border-indigo-100"
                        animate={{ scale: [1, 1.2, 1.5], opacity: [0.3, 0.1, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: 0.5 }}
                    />
                </>
            )}
            <svg
                viewBox="0 0 100 100"
                className={`${sizeClasses[size]} ${className} ${isListening ? 'animate-zenny-breathe' : ''} relative z-10`}
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="Zenny the Fox"
            >
                {/* Ears */}
                <path
                    d="M20 25L35 45L15 55L20 25Z"
                    fill="#9B6FD4"
                    className={isListening ? 'animate-ear-perk' : ''}
                />
                <path
                    d="M80 25L65 45L85 55L80 25Z"
                    fill="#9B6FD4"
                    className={isListening ? 'animate-ear-perk' : ''}
                    style={{
                        animationDelay: '0.1s',
                    }}
                />

                {/* Inner Ears */}
                <path
                    d="M25 35L32 45L22 50L25 35Z"
                    fill="#F5F0FF"
                    className={isListening ? 'animate-ear-perk' : ''}
                />
                <path
                    d="M75 35L68 45L78 50L75 35Z"
                    fill="#F5F0FF"
                    className={isListening ? 'animate-ear-perk' : ''}
                    style={{
                        animationDelay: '0.1s',
                    }}
                />

                {/* Head Base */}
                <circle cx="50" cy="55" r="35" fill="#9B6FD4" />

                {/* White Face/Belly Mask */}
                <path
                    d="M50 90C70 90 82 75 82 55C82 45 75 35 65 35C58 35 55 45 50 50C45 45 42 35 35 35C25 35 18 45 18 55C18 75 30 90 50 90Z"
                    fill="#F5F0FF"
                />

                {/* Eyes */}
                <g className={isListening ? 'animate-pulse' : ''}>
                    <circle cx="38" cy="52" r="4" fill="#2D1B4E" />
                    <circle cx="40" cy="50" r="1.5" fill="white" />

                    <circle cx="62" cy="52" r="4" fill="#2D1B4E" />
                    <circle cx="64" cy="50" r="1.5" fill="white" />
                </g>

                {/* Nose */}
                <circle cx="50" cy="62" r="3" fill="#2D1B4E" />

                {/* Smile */}
                <path
                    d="M45 68Q50 72 55 68"
                    stroke="#2D1B4E"
                    strokeWidth="2"
                    strokeLinecap="round"
                />

                {/* Cheeks */}
                <circle cx="32" cy="60" r="3" fill="#FFB7B2" opacity="0.6" />
                <circle cx="68" cy="60" r="3" fill="#FFB7B2" opacity="0.6" />
            </svg>
        </div>
    );
}
