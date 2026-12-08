"use client";
import { forwardRef, useMemo, useRef, useEffect, useState, useCallback } from 'react';

const VariableProximity = forwardRef((props, ref) => {
    const {
        label,
        fromFontVariationSettings,
        toFontVariationSettings,
        containerRef,
        radius = 50,
        falloff = 'linear',
        className = '',
        onClick,
        style,
        ...restProps
    } = props;

    const letterRefs = useRef([]);
    const letterCentersRef = useRef([]);
    const lastAppliedRef = useRef([]);
    const rafIdRef = useRef(0);
    const pointerClientRef = useRef({ x: null, y: null });
    const [isMobile, setIsMobile] = useState(null);

    useEffect(() => {
        const mq = window.matchMedia('(max-width: 767px)');
        const update = () => setIsMobile(mq.matches);
        update();
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, []);

    const parsedSettings = useMemo(() => {
        const parseSettings = settingsStr =>
            new Map(
                settingsStr
                    .split(',')
                    .map(s => s.trim())
                    .map(s => {
                        const [name, value] = s.split(' ');
                        return [name.replace(/['"]/g, ''), parseFloat(value)];
                    })
            );

        const fromSettings = parseSettings(fromFontVariationSettings);
        const toSettings = parseSettings(toFontVariationSettings);

        return Array.from(fromSettings.entries()).map(([axis, fromValue]) => ({
            axis,
            fromValue,
            toValue: toSettings.get(axis) ?? fromValue
        }));
    }, [fromFontVariationSettings, toFontVariationSettings]);

    const calculateFalloff = useCallback(distance => {
        const norm = Math.min(Math.max(1 - distance / radius, 0), 1);
        switch (falloff) {
            case 'exponential':
                return norm ** 2;
            case 'gaussian':
                return Math.exp(-((distance / (radius / 2)) ** 2) / 2);
            case 'linear':
            default:
                return norm;
        }
    }, [falloff, radius]);

    const measureLetters = useCallback(() => {
        if (!containerRef?.current) return;
        const containerRect = containerRef.current.getBoundingClientRect();
        letterCentersRef.current = letterRefs.current.map(letterRef => {
            if (!letterRef) return null;
            const rect = letterRef.getBoundingClientRect();
            return {
                x: rect.left + rect.width / 2 - containerRect.left,
                y: rect.top + rect.height / 2 - containerRect.top
            };
        });
    }, [containerRef]);

    useEffect(() => {
        if (isMobile !== false) return;

        measureLetters();
        if (document.fonts?.ready) {
            document.fonts.ready.then(measureLetters);
        }

        const handleResize = () => measureLetters();
        window.addEventListener('resize', handleResize, { passive: true });

        let resizeObserver;
        if (containerRef?.current && typeof ResizeObserver !== 'undefined') {
            resizeObserver = new ResizeObserver(measureLetters);
            resizeObserver.observe(containerRef.current);
        }

        const updateLetters = () => {
            rafIdRef.current = 0;
            if (!containerRef?.current || pointerClientRef.current.x === null) return;

            const containerRect = containerRef.current.getBoundingClientRect();
            const mouseX = pointerClientRef.current.x - containerRect.left;
            const mouseY = pointerClientRef.current.y - containerRect.top;

            if (letterCentersRef.current.length !== letterRefs.current.length) {
                measureLetters();
            }

            letterRefs.current.forEach((letterRef, index) => {
                const center = letterCentersRef.current[index];
                if (!letterRef || !center) return;

                const dx = center.x - mouseX;
                const dy = center.y - mouseY;
                const distance = Math.sqrt(dx * dx + dy * dy);

                let nextSettings = fromFontVariationSettings;
                if (distance < radius) {
                    const falloffValue = calculateFalloff(distance);
                    nextSettings = parsedSettings
                        .map(({ axis, fromValue, toValue }) => {
                            const interpolatedValue = fromValue + (toValue - fromValue) * falloffValue;
                            return `'${axis}' ${interpolatedValue}`;
                        })
                        .join(', ');
                }

                if (lastAppliedRef.current[index] !== nextSettings) {
                    lastAppliedRef.current[index] = nextSettings;
                    letterRef.style.fontVariationSettings = nextSettings;
                }
            });
        };

        const handleMouseMove = ev => {
            pointerClientRef.current = { x: ev.clientX, y: ev.clientY };
            if (!rafIdRef.current) {
                rafIdRef.current = requestAnimationFrame(updateLetters);
            }
        };

        window.addEventListener('mousemove', handleMouseMove, { passive: true });

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('resize', handleResize);
            resizeObserver?.disconnect();
            if (rafIdRef.current) {
                cancelAnimationFrame(rafIdRef.current);
                rafIdRef.current = 0;
            }
        };
    }, [isMobile, containerRef, fromFontVariationSettings, parsedSettings, radius, calculateFalloff, measureLetters]);

    const words = label.split(' ');
    let letterIndex = 0;

    return (
        <span
            ref={ref}
            className={`${className} variable-proximity`}
            onClick={onClick}
            style={{ display: 'inline', ...style }}
            {...restProps}
        >
            {words.map((word, wordIndex) => (
                <span key={wordIndex} style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
                    {word.split('').map(letter => {
                        const currentLetterIndex = letterIndex++;
                        return (
                            <span
                                key={currentLetterIndex}
                                ref={el => {
                                    letterRefs.current[currentLetterIndex] = el;
                                }}
                                style={{
                                    display: 'inline-block',
                                    fontVariationSettings: fromFontVariationSettings
                                }}
                                aria-hidden="true"
                            >
                                {letter}
                            </span>
                        );
                    })}
                    {wordIndex < words.length - 1 && <span style={{ display: 'inline-block' }}>&nbsp;</span>}
                </span>
            ))}
            <span className="sr-only">{label}</span>
        </span>
    );
});

VariableProximity.displayName = 'VariableProximity';
export default VariableProximity;
