import React, { useEffect } from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const variants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            duration: 0.8,
            staggerChildren: 0.2,
            ease: 'easeOut',
        },
    },
};

const blobVariants = {
    hidden: {
        opacity: 0,
        scale: 0.8,
    },
    show: {
        opacity: 1,
        scale: 1,
        transition: {
            duration: 1,
            ease: 'easeOut',
        },
    },
};

const BG_CLASS_MAP = {
    'primary/5': 'bg-primary/5',
    'primary/10': 'bg-primary/10',
    'primary/20': 'bg-primary/20',
    'secondary/5': 'bg-secondary/5',
    'secondary/10': 'bg-secondary/10',
    'secondary/20': 'bg-secondary/20',
};

const BLUR_CLASS_MAP = {
    sm: 'blur-sm',
    md: 'blur-md',
    lg: 'blur-lg',
    xl: 'blur-xl',
    '2xl': 'blur-2xl',
    '3xl': 'blur-3xl',
};

const BackgroundEffects = ({
    className,
    variant = 'default',
    colors = {
        first: 'secondary',
        second: 'secondary',
    },
    intensity = '10',
    blurAmount = '3xl',
}) => {
    const positions = {
        default: {
            first: 'top-1/4 -translate-y-1/2 left-1/4',
            second: 'bottom-1/4 translate-y-1/2 right-1/4',
        },
        centered: {
            first: 'top-1/2 -translate-y-1/2 left-1/3 -translate-x-1/2',
            second: 'top-1/2 -translate-y-1/2 right-1/3 translate-x-1/2',
        },
        diagonal: {
            first: 'top-0 left-0',
            second: 'bottom-0 right-0',
        },
        corners: {
            first: 'top-0 right-0',
            second: 'bottom-0 left-0',
        },
    };

    const firstBgClass = BG_CLASS_MAP[`${colors.first}/${intensity}`] || 'bg-secondary/10';
    const secondBgClass = BG_CLASS_MAP[`${colors.second}/${intensity}`] || 'bg-secondary/10';
    const blurClass = BLUR_CLASS_MAP[blurAmount] || 'blur-3xl';

    return (
        <motion.div
            variants={variants}
            initial="hidden"
            animate="show"
            className={cn(
                'absolute inset-0 overflow-hidden pointer-events-none',
                className
            )}
        >
            <motion.div
                variants={blobVariants}
                className={cn(
                    'absolute w-96 h-96 rounded-full',
                    firstBgClass,
                    blurClass,
                    positions[variant].first
                )}
                key={`blob-1-${colors.first}-${variant}`}
            />
            <motion.div
                variants={blobVariants}
                className={cn(
                    'absolute w-96 h-96 rounded-full',
                    secondBgClass,
                    blurClass,
                    positions[variant].second
                )}
                key={`blob-2-${colors.second}-${variant}`}
            />
        </motion.div>
    );
};

export const BackgroundPresets = {
    Subtle: () => (
        <BackgroundEffects
            variant="centered"
            colors={{ first: 'primary', second: 'secondary' }}
            intensity="5"
            blurAmount="3xl"
        />
    ),

    Vibrant: () => (
        <BackgroundEffects
            variant="diagonal"
            colors={{ first: 'primary', second: 'primary' }}
            intensity="20"
            blurAmount="3xl"
        />
    ),

    Corner: () => (
        <BackgroundEffects
            variant="corners"
            colors={{ first: 'secondary', second: 'secondary' }}
            intensity="10"
            blurAmount="3xl"
        />
    ),

    Minimal: () => (
        <BackgroundEffects
            variant="default"
            colors={{ first: 'secondary', second: 'secondary' }}
            intensity="5"
            blurAmount="3xl"
        />
    ),
};

export default BackgroundEffects;
