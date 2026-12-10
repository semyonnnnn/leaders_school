import { PropsWithChildren, useState, useEffect, useRef } from 'react';
import { usePage } from '@inertiajs/react';
///////////////////////////////////////////////////
import { PopUp } from '@/components/custom/PopUp';
import { FlashMessage } from '@/types';


export default function AppLayout({ children }: PropsWithChildren) {
    const [showMessage, setShowMessage] = useState(false);


    const { auth, flash } = usePage().props as {
        auth: any;
        flash?: FlashMessage;
    };


    const popupRemainingRef = useRef(4000);
    const popupStartedAtRef = useRef<number>(0);
    const popupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);





    const pausePopupTimer = () => {
        if (!popupTimerRef.current) return;

        clearTimeout(popupTimerRef.current);
        popupTimerRef.current = null;

        const elapsed = Date.now() - popupStartedAtRef.current;

        popupRemainingRef.current = Math.max(0, popupRemainingRef.current - elapsed);
    };

    const resumePopupTimer = () => {
        if (popupRemainingRef.current <= 0) {
            setShowMessage(false);
            return;
        }

        popupStartedAtRef.current = Date.now();

        popupTimerRef.current = setTimeout(() => {
            setShowMessage(false);
            popupTimerRef.current = null;
        }, popupRemainingRef.current);
    };

    useEffect(() => {
        console.log("flash:", flash);

        if (!flash?.message) { return; }
        if (sessionStorage.getItem('lastFlashNotice') === flash.message) {
            return;
        }
        sessionStorage.setItem('lastFlashNotice', flash.message);

        setShowMessage(true);

        popupRemainingRef.current = 4000;
        popupStartedAtRef.current = Date.now();

        popupTimerRef.current = setTimeout(() => {
            setShowMessage(false);
            popupTimerRef.current = null;
        }, popupRemainingRef.current);

        return () => {
            if (popupTimerRef.current) {
                clearTimeout(popupTimerRef.current);
                popupTimerRef.current = null;
            }
        };


    }, [flash?.message]);

    return (
        <>
            {showMessage && flash && (
                <PopUp
                    key={flash.id}
                    message={flash.message}
                    handleClick={() => setShowMessage(false)}
                    onMouseEnter={pausePopupTimer}
                    onMouseLeave={resumePopupTimer}
                />
            )}
            {children}
        </>
    );
}
