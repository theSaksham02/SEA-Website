import React, { useEffect, useRef, useState } from 'react';
import { createConfetti, prefersReducedMotion } from '../../lib/confetti';
import './WrappedPopup.css';

const SEEN_KEY = 'sea-wrapped-2026-popup-seen';
const OPEN_MS = 1150; // when the paper tears; matches the delays in WrappedPopup.css
const EXIT_MS = 260;

// Figures come from the Wrapped page itself (community, certificates, cohort).
const STATS = [
    { value: 940, suffix: '+', label: 'in the community' },
    { value: 239, suffix: '', label: 'certificates' },
    { value: 6, suffix: '', label: 'B-Labs sessions' },
];

const PHOTOS = [
    { name: 'blabs-s6-crowd', caption: 'B-Labs' },
    { name: 'fashion-host', caption: 'On the mic' },
    { name: 'expo-group', caption: 'Fashion Expo' },
];

// Home page only, once per visit, and never on top of a deep link such as /#events.
const shouldOpen = () => {
    if (window.location.pathname !== '/' || window.location.hash) return false;
    try {
        return sessionStorage.getItem(SEEN_KEY) !== '1';
    } catch {
        return true;
    }
};

// Start fetching the photos while the loading screen is up, so no frame is empty when the card opens.
const photoUrl = (name) => `/wrapped/photos/${name}.webp`;
if (shouldOpen()) {
    PHOTOS.forEach(photo => {
        const img = new Image();
        img.fetchPriority = 'high';
        img.src = photoUrl(photo.name);
    });
}

const markSeen = () => {
    try {
        sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
        /* storage blocked: the card simply shows again next time */
    }
};

const CountUp = ({ value, suffix, start }) => {
    const [shown, setShown] = useState(() => (prefersReducedMotion() ? value : 0));

    useEffect(() => {
        if (!start || prefersReducedMotion()) return undefined;
        let frame;
        const from = performance.now();
        const step = (now) => {
            const progress = Math.max(0, Math.min(1, (now - from) / 1300));
            setShown(Math.round(value * (1 - (1 - progress) ** 4)));
            if (progress < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [start, value]);

    return <>{shown}{suffix}</>;
};

const Spark = ({ className }) => (
    <svg className={`wrapped-pop__spark ${className}`} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 0c1.2 7.2 4.8 10.8 12 12-7.2 1.2-10.8 4.8-12 12-1.2-7.2-4.8-10.8-12-12C7.2 10.8 10.8 7.2 12 0Z" />
    </svg>
);

const WrappedPopup = () => {
    const [visible, setVisible] = useState(shouldOpen);
    const [opened, setOpened] = useState(false);
    const [closing, setClosing] = useState(false);
    const dialogRef = useRef(null);
    const canvasRef = useRef(null);
    const confettiRef = useRef(null);

    useEffect(() => {
        if (!visible) return undefined;
        const dialog = dialogRef.current;
        const root = document.documentElement;
        const previousOverflow = root.style.overflow;
        // A native modal dialog traps focus, handles Escape and sits above everything else.
        dialog.showModal();
        dialog.focus();
        root.style.overflow = 'hidden';

        const confetti = createConfetti(canvasRef.current);
        confettiRef.current = confetti;
        const timers = [
            setTimeout(() => {
                setOpened(true);
                confetti.burst({ y: 0.45, count: 120, power: 17 });
            }, prefersReducedMotion() ? 0 : OPEN_MS),
            setTimeout(() => {
                confetti.burst({ x: 0, y: 0.85, count: 55, angle: -58, spread: 40, power: 24 });
                confetti.burst({ x: 1, y: 0.85, count: 55, angle: -122, spread: 40, power: 24 });
            }, OPEN_MS + 450),
            setTimeout(() => {
                confetti.burst({ x: 0.25, y: -0.03, count: 30, angle: 90, spread: 150, power: 7 });
                confetti.burst({ x: 0.75, y: -0.03, count: 30, angle: 90, spread: 150, power: 7 });
            }, OPEN_MS + 1100),
        ];

        return () => {
            timers.forEach(clearTimeout);
            confetti.destroy();
            root.style.overflow = previousOverflow;
            if (dialog.open) dialog.close();
        };
    }, [visible]);

    const dismiss = () => {
        if (closing) return;
        markSeen();
        setClosing(true);
        setTimeout(() => setVisible(false), prefersReducedMotion() ? 0 : EXIT_MS);
    };

    const celebrate = (event) => {
        const box = event.currentTarget.getBoundingClientRect();
        confettiRef.current?.burst({
            x: (box.left + box.width / 2) / window.innerWidth,
            y: box.top / window.innerHeight,
            count: 26,
            spread: 110,
            power: 11,
        });
    };

    if (!visible) return null;

    return (
        <dialog
            ref={dialogRef}
            tabIndex={-1}
            className={`wrapped-pop${opened ? ' is-open' : ''}${closing ? ' is-closing' : ''}`}
            aria-labelledby="wrapped-pop-title"
            onCancel={event => { event.preventDefault(); dismiss(); }}
            onClick={event => { if (!event.target.closest('.wrapped-pop__parcel')) dismiss(); }}
        >
            <div className="wrapped-pop__parcel">
                <div className="wrapped-pop__card">
                    <div className="wrapped-pop__body">
                        <div className="wrapped-pop__rays" aria-hidden="true" />
                        <div className="wrapped-pop__text">
                            <p className="wrapped-pop__kicker"><i aria-hidden="true" />Now live</p>
                            <h2 id="wrapped-pop-title" aria-label="SEA Wrapped 2026">
                                <span aria-hidden="true"><b>SEA</b></span>{' '}
                                <span aria-hidden="true"><b>Wrapped</b></span>{' '}
                                <span aria-hidden="true"><b className="is-year">2026</b></span>
                            </h2>
                            <p className="wrapped-pop__copy">
                                Our year in photos, numbers and a quiz. Finish it and get a card with your name on it.
                            </p>
                            <ul className="wrapped-pop__stats">
                                {STATS.map(stat => (
                                    <li key={stat.label}>
                                        <strong aria-hidden="true"><CountUp {...stat} start={opened} /></strong>
                                        <span className="wrapped-pop__sr">{stat.value}{stat.suffix} </span>
                                        <small>{stat.label}</small>
                                    </li>
                                ))}
                            </ul>
                            <div className="wrapped-pop__actions">
                                {/* Plain link: the Wrapped page is static and sits outside the React router. */}
                                <a href="/seawrapped/" onClick={markSeen} onMouseEnter={celebrate}>
                                    Unwrap it <span aria-hidden="true">→</span>
                                </a>
                                <button type="button" onClick={dismiss}>Maybe later</button>
                            </div>
                        </div>
                        <div className="wrapped-pop__photos" aria-hidden="true">
                            {PHOTOS.map(photo => (
                                <figure key={photo.name}>
                                    <img src={photoUrl(photo.name)} alt="" />
                                    <figcaption>{photo.caption}</figcaption>
                                </figure>
                            ))}
                            <Spark className="is-a" />
                            <Spark className="is-b" />
                            <Spark className="is-c" />
                        </div>
                    </div>
                    <div className="wrapped-pop__tape" aria-hidden="true">
                        <span>{'OTHERS LIKE TO DREAM · WE LIKE TO BUILD · '.repeat(6)}</span>
                    </div>
                    <button type="button" className="wrapped-pop__close" onClick={dismiss} aria-label="Close">×</button>
                </div>

                <div className="wrapped-pop__paper is-left" aria-hidden="true" />
                <div className="wrapped-pop__paper is-right" aria-hidden="true" />
                <div className="wrapped-pop__ribbon" aria-hidden="true" />
                <svg className="wrapped-pop__bow" viewBox="0 0 160 110" aria-hidden="true">
                    <path d="M76 52 46 106l20-6 12 10 6-50ZM84 52l30 54-20-6-12 10-6-50Z" fill="#d9c9ae" />
                    <path d="M80 48C62 8 22-4 10 14s10 46 70 40ZM80 48C98 8 138-4 150 14s-10 46-70 40Z" fill="#f2e6d1" />
                    <path d="M72 46C58 24 34 14 26 22s10 22 46 28ZM88 46c14-22 38-32 46-24s-10 22-46 28Z" fill="#cbb994" />
                    <rect x="66" y="36" width="28" height="28" rx="8" fill="#fff7e8" />
                </svg>
            </div>
            <canvas ref={canvasRef} className="wrapped-pop__confetti" aria-hidden="true" />
        </dialog>
    );
};

export default WrappedPopup;
