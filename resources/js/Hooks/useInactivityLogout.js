import { useCallback, useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';

export default function useInactivityLogout({
    timeoutSeconds = 180,
    warningSeconds = 30,
    enabled = true,
} = {}) {
    const [showWarning, setShowWarning] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState(warningSeconds);

    const warningTimerRef = useRef(null);
    const logoutTimerRef = useRef(null);
    const countdownRef = useRef(null);
    const showWarningRef = useRef(false);

    useEffect(() => {
        showWarningRef.current = showWarning;
    }, [showWarning]);

    const clearAllTimers = useCallback(() => {
        if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
        if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
        if (countdownRef.current) clearInterval(countdownRef.current);
    }, []);

    const performLogout = useCallback(() => {
        clearAllTimers();
        setShowWarning(false);
        router.post('/logout', { reason: 'inactividad' });
    }, [clearAllTimers]);

    const resetTimers = useCallback(() => {
        if (!enabled) return;

        clearAllTimers();
        setShowWarning(false);
        setSecondsLeft(warningSeconds);

        const warningDelayMs = Math.max(timeoutSeconds - warningSeconds, 1) * 1000;
        const logoutDelayMs = timeoutSeconds * 1000;

        warningTimerRef.current = setTimeout(() => {
            setShowWarning(true);
            setSecondsLeft(warningSeconds);
            countdownRef.current = setInterval(() => {
                setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
            }, 1000);
        }, warningDelayMs);

        logoutTimerRef.current = setTimeout(() => {
            performLogout();
        }, logoutDelayMs);
    }, [clearAllTimers, enabled, performLogout, timeoutSeconds, warningSeconds]);

    useEffect(() => {
        if (!enabled) {
            clearAllTimers();
            return;
        }

        const events = ['mousemove', 'keydown', 'scroll', 'click', 'touchstart'];
        const handleActivity = () => {
            if (!showWarningRef.current) {
                resetTimers();
            }
        };

        events.forEach((evt) => window.addEventListener(evt, handleActivity, { passive: true }));
        resetTimers();

        return () => {
            events.forEach((evt) => window.removeEventListener(evt, handleActivity));
            clearAllTimers();
        };
    }, [clearAllTimers, enabled, resetTimers]);

    return {
        showWarning,
        secondsLeft,
        stayConnected: resetTimers,
        logoutNow: performLogout,
    };
}
