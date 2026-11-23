import React, { useState, useRef, useEffect } from 'react';
import { submitSponsorInquiry } from '../lib/supabase';
import { COHORT, SESSIONS } from './blabs/blabsData';

// Row 1: sponsors, investors and accelerators. Row 2: this year's B-Labs partners,
// the organisations behind each session's speakers. `mono` marks white-only logos,
// drawn in black so they show on the light background. A partner without a logo
// shows its name as a text wordmark.
const SPONSORS = [
    { name: "Access Bridge Ventures", type: "VC Partner", logo: "/partners/Access Bridge Ventures.png" },
    { name: "Plug and Play ME", type: "Accelerator", logo: "/partners/Plug play middle east.png" },
    { name: "Salica Investments", type: "Investment", logo: "/partners/Salica Investment.png" },
    { name: "SOSV", type: "VC Partner", logo: "/partners/SOSV.png" },
    { name: "Lenovo", type: "Corporate", logo: "/partners/Lenovo.png" },
    { name: "Plug and Play Africa", type: "Accelerator", logo: "/partners/Plug and Play Africa.png" },
];

const BLABS_PARTNERS = [
    { name: "Samt Health", type: "B-Labs · Session 1", logo: "/partners/samt-health.svg" },
    { name: "CreditPool", type: "B-Labs · Session 1", logo: "/partners/creditpool.png", mono: true },
    { name: "Klui", type: "B-Labs · Session 2", logo: "/partners/hackathon/klui.png" },
    { name: "ArcScale Labs", type: "B-Labs · Session 2", logo: "/partners/arcscale-labs.png", mono: true },
    { name: "in5", type: "B-Labs · Session 4", logo: "/partners/in5.png" },
    { name: "Asteria Space", type: "B-Labs · Session 5", logo: "/partners/asteria-space.png", mono: true },
    { name: "MirZyme", type: "B-Labs · Session 5", logo: "/partners/mirzyme.png", mono: true },
    { name: "British Asian Trust", type: "B-Labs · Session 5", logo: "/partners/british-asian-trust.svg", mono: true },
    // No logo yet: the IPO releases it on request. Add logo: "/partners/uk-ipo.svg" once supplied.
    { name: "UK Intellectual Property Office", type: "B-Labs · Session 6" },
];

const PARTNER_COUNT = SPONSORS.length + BLABS_PARTNERS.length;

const STATS = [
    { value: PARTNER_COUNT, label: 'Partners & sponsors' },
    { value: SESSIONS.length, label: 'B-Labs sessions this year' },
    { value: COHORT.startups, label: 'Startups in Cohort 3' },
];

// Seconds per logo: sets the scroll speed, so both rows move at the same pace.
const SECONDS_PER_LOGO = 1.15;

const Partners = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [showSponsorModal, setShowSponsorModal] = useState(false);
    const sectionRef = useRef(null);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);


    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setIsVisible(true); }, { threshold: 0.15 });
        if (sectionRef.current) observer.observe(sectionRef.current);
        return () => { if (sectionRef.current) observer.unobserve(sectionRef.current); };
    }, []);

    return (
        <section id="partners" ref={sectionRef} style={{ padding: isMobile ? '50px 0' : '80px 0', background: '#FAFAFA', overflow: 'hidden' }}>
            {/* Header */}
            <div style={{
                padding: isMobile ? '0 25px 40px' : '0 50px 60px',
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(40px)',
                transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
            }}>
                <span style={{ fontSize: '11px', color: '#CC0000', fontWeight: 'bold', letterSpacing: '2px', display: 'block', marginBottom: '15px' }}>OUR NETWORK</span>
                <h1 style={{ fontSize: isMobile ? '32px' : 'clamp(40px, 5vw, 60px)', fontWeight: '900', lineHeight: '1.1' }}>
                    PARTNERS &<br /><span style={{ color: '#CC0000' }}>SPONSORS.</span>
                </h1>
            </div>

            {/* Stats */}
            <div className="sea-partners__stats" style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
                transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s'
            }}>
                {STATS.map(stat => (
                    <div className="sea-partners__stat" key={stat.label}>
                        <strong>{stat.value}<span aria-hidden="true">.</span></strong>
                        <small>{stat.label}</small>
                    </div>
                ))}
            </div>

            <p className="sea-partners__lead">
                Backed by <span>{PARTNER_COUNT} partners</span> across venture, industry and B-Labs.
            </p>

            {/* Two logo rows scrolling in opposite directions */}
            <div className="sea-partners__rows" style={{ opacity: isVisible ? 1 : 0, transition: 'opacity 0.8s ease 0.25s' }}>
                <LogoRow partners={SPONSORS} label="Sponsors, investors and accelerators" />
                <LogoRow partners={BLABS_PARTNERS} label="B-Labs partners" reverse />
            </div>

            {/* CTA Section */}
            <div style={{
                margin: isMobile ? '50px 25px 0' : '70px 50px 0',
                background: '#000',
                padding: isMobile ? '50px 30px' : '70px 60px',
                display: 'flex',
                flexDirection: isMobile ? 'column' : 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '30px',
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
                transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.4s'
            }}>
                <div style={{ textAlign: isMobile ? 'center' : 'left' }}>
                    <h3 style={{ color: '#FFF', fontSize: isMobile ? '26px' : '32px', fontWeight: '900', marginBottom: '12px' }}>
                        Partner With Us
                    </h3>
                    <p style={{ color: '#888', fontSize: '15px', maxWidth: '400px' }}>
                        Join our ecosystem and connect with the next generation of student founders.
                    </p>
                </div>
                <button
                    onClick={() => setShowSponsorModal(true)}
                    style={{
                        background: '#CC0000',
                        color: '#FFF',
                        border: 'none',
                        padding: '20px 50px',
                        fontSize: '13px',
                        fontWeight: '800',
                        letterSpacing: '2px',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                    onMouseEnter={e => {
                        e.target.style.background = '#FFF';
                        e.target.style.color = '#000';
                        e.target.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={e => {
                        e.target.style.background = '#CC0000';
                        e.target.style.color = '#FFF';
                        e.target.style.transform = 'scale(1)';
                    }}
                >
                    BECOME A SPONSOR →
                </button>
            </div>

            {showSponsorModal && <SponsorModal onClose={() => setShowSponsorModal(false)} isMobile={isMobile} />}

            <style>{`
                .sea-partners__stats {
                    display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
                    margin: 0 50px; border-top: 1px solid #E5E5E5; border-bottom: 1px solid #E5E5E5;
                }
                .sea-partners__stat { padding: 28px 24px; text-align: center; }
                .sea-partners__stat + .sea-partners__stat { border-left: 1px solid #E5E5E5; }
                .sea-partners__stat strong {
                    display: block; font-size: clamp(40px, 5vw, 64px); font-weight: 900;
                    letter-spacing: -0.05em; line-height: 1; color: #000;
                }
                .sea-partners__stat strong span { color: #CC0000; }
                .sea-partners__stat small {
                    display: block; margin-top: 10px; font-size: 11px; font-weight: 800;
                    letter-spacing: 2px; text-transform: uppercase; color: #777;
                }
                .sea-partners__lead {
                    margin: 44px 50px 8px; text-align: center;
                    font-size: clamp(18px, 2vw, 24px); font-weight: 800; letter-spacing: -0.02em; color: #000;
                }
                .sea-partners__lead span { color: #CC0000; }
                .sea-partners__rows { display: grid; gap: 8px; padding: 24px 0 8px; }
                .sea-partners__row {
                    position: relative; overflow: hidden;
                    -webkit-mask-image: linear-gradient(to right, transparent, #000 10%, #000 90%, transparent);
                    mask-image: linear-gradient(to right, transparent, #000 10%, #000 90%, transparent);
                }
                .sea-partners__track {
                    display: flex; width: max-content;
                    animation: sea-partners-scroll var(--duration) linear infinite;
                }
                .sea-partners__row--reverse .sea-partners__track { animation-direction: reverse; }
                @media (hover: hover) and (pointer: fine) {
                    .sea-partners__row:hover .sea-partners__track { animation-play-state: paused; }
                }
                .sea-partners__item {
                    flex: 0 0 auto; width: 220px; padding: 18px 28px;
                    display: flex; flex-direction: column; align-items: center; gap: 12px;
                }
                .sea-partners__logo { height: 56px; width: 100%; display: flex; align-items: center; justify-content: center; }
                .sea-partners__logo img {
                    max-width: 100%; max-height: 100%; object-fit: contain;
                    mix-blend-mode: multiply; filter: grayscale(100%) opacity(0.65);
                    transition: filter 0.35s ease, transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
                }
                .sea-partners__logo img.is-mono { mix-blend-mode: normal; filter: brightness(0) opacity(0.55); }
                .sea-partners__item:hover .sea-partners__logo img { filter: grayscale(0%) opacity(1); transform: scale(1.08); }
                .sea-partners__item:hover .sea-partners__logo img.is-mono { filter: brightness(0) opacity(0.95); }
                .sea-partners__wordmark {
                    font-size: 15px; font-weight: 800; line-height: 1.15; letter-spacing: -0.01em;
                    text-align: center; color: #777;
                    transition: color 0.35s ease, transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
                }
                .sea-partners__item:hover .sea-partners__wordmark { color: #111; transform: scale(1.05); }
                .sea-partners__type {
                    font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase;
                    color: #999; white-space: nowrap; transition: color 0.3s ease;
                }
                .sea-partners__item:hover .sea-partners__type { color: #CC0000; }
                @keyframes sea-partners-scroll {
                    from { transform: translateX(0); }
                    to { transform: translateX(-50%); }
                }
                @media (max-width: 767px) {
                    .sea-partners__stats { margin: 0 20px; }
                    .sea-partners__stat { padding: 20px 6px; }
                    .sea-partners__stat small { font-size: 9px; letter-spacing: 1px; }
                    .sea-partners__lead { margin: 32px 20px 4px; }
                    .sea-partners__item { width: 160px; padding: 14px 18px; }
                    .sea-partners__logo { height: 44px; }
                    .sea-partners__wordmark { font-size: 12.5px; }
                }
                @media (prefers-reduced-motion: reduce) {
                    .sea-partners__track { animation: none; flex-wrap: wrap; justify-content: center; width: auto; }
                    .sea-partners__track [aria-hidden="true"] { display: none; }
                    .sea-partners__row { -webkit-mask-image: none; mask-image: none; }
                }
            `}</style>
        </section>
    );
};

// Short lists are repeated so one pass is wide enough to fill large screens.
const MIN_LOGOS_PER_PASS = 10;

const LogoRow = ({ partners, label, reverse = false }) => {
    const repeats = Math.ceil(MIN_LOGOS_PER_PASS / partners.length);
    const pass = Array.from({ length: repeats }, () => partners).flat();
    return (
    <div
        className={`sea-partners__row${reverse ? ' sea-partners__row--reverse' : ''}`}
        role="region"
        aria-label={label}
    >
        <div className="sea-partners__track" style={{ '--duration': `${pass.length * SECONDS_PER_LOGO}s` }}>
            {/* Each pass is drawn twice so the loop is seamless; only the first set of logos is read out. */}
            {[0, 1].map(copy => pass.map((partner, i) => (
                <div
                    className="sea-partners__item"
                    key={`${copy}-${i}`}
                    aria-hidden={copy === 1 || i >= partners.length ? 'true' : undefined}
                >
                    <div className="sea-partners__logo">
                        {partner.logo ? (
                            <img
                                src={partner.logo}
                                alt={copy === 1 || i >= partners.length ? '' : partner.name}
                                className={partner.mono ? 'is-mono' : undefined}
                                loading="lazy"
                                decoding="async"
                            />
                        ) : (
                            <span className="sea-partners__wordmark">{partner.name}</span>
                        )}
                    </div>
                    <span className="sea-partners__type">{partner.type}</span>
                </div>
            )))}
        </div>
    </div>
    );
};

const SponsorModal = ({ onClose, isMobile }) => {
    const [formData, setFormData] = useState({ company: '', name: '', email: '', type: '' });
    const [status, setStatus] = useState('idle');
    const [focusedField, setFocusedField] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');
        try {
            await submitSponsorInquiry(formData);
            setStatus('success');
            setTimeout(onClose, 2000);
        } catch {
            setStatus('error');
        }
    };

    const inputStyle = (field) => ({
        width: '100%',
        padding: '16px',
        border: focusedField === field ? '2px solid #CC0000' : '2px solid #EEE',
        marginBottom: '15px',
        fontSize: '16px',
        outline: 'none',
        transition: 'all 0.3s ease',
        background: focusedField === field ? '#FFF9F9' : '#FFF'
    });

    return (
        <div
            style={{
                position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                background: 'rgba(0,0,0,0.9)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 1000, padding: '20px'
            }}
            onClick={onClose}
        >
            <div
                style={{
                    background: '#FFF',
                    padding: isMobile ? '40px 30px' : '50px',
                    maxWidth: '480px',
                    width: '100%',
                    maxHeight: '85vh',
                    overflowY: 'auto'
                }}
                onClick={e => e.stopPropagation()}
            >
                <h2 style={{ fontSize: '11px', color: '#CC0000', letterSpacing: '2px', marginBottom: '10px' }}>PARTNERSHIP INQUIRY</h2>
                <h3 style={{ fontSize: isMobile ? '26px' : '32px', fontWeight: '900', marginBottom: '30px' }}>Become a Sponsor</h3>

                {status === 'success' ? (
                    <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <div style={{ fontSize: '50px', marginBottom: '15px' }}>🤝</div>
                        <p style={{ fontSize: '18px', fontWeight: '600' }}>Thanks! We'll be in touch.</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <input type="text" placeholder="Company Name" required value={formData.company}
                            onChange={e => setFormData({ ...formData, company: e.target.value })}
                            onFocus={() => setFocusedField('company')} onBlur={() => setFocusedField(null)}
                            style={inputStyle('company')} />
                        <input type="text" placeholder="Your Name" required value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            onFocus={() => setFocusedField('name')} onBlur={() => setFocusedField(null)}
                            style={inputStyle('name')} />
                        <input type="email" placeholder="Email" required value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                            onFocus={() => setFocusedField('email')} onBlur={() => setFocusedField(null)}
                            style={inputStyle('email')} />
                        <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}
                            onFocus={() => setFocusedField('type')} onBlur={() => setFocusedField(null)}
                            style={{ ...inputStyle('type'), cursor: 'pointer' }}>
                            <option value="">Partnership Type...</option>
                            <option value="event">Event Sponsor</option>
                            <option value="annual">Annual Partner</option>
                            <option value="vc">VC / Investment</option>
                            <option value="corporate">Corporate Partner</option>
                        </select>
                        <button type="submit" disabled={status === 'loading'}
                            style={{
                                width: '100%', background: '#CC0000', color: '#FFF', border: 'none',
                                padding: '18px', fontSize: '14px', fontWeight: '800', letterSpacing: '1px',
                                cursor: 'pointer', marginTop: '10px', transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={e => { if (status !== 'loading') e.target.style.background = '#000'; }}
                            onMouseLeave={e => { if (status !== 'loading') e.target.style.background = '#CC0000'; }}
                        >
                            {status === 'loading' ? 'SENDING...' : 'SUBMIT APPLICATION'}
                        </button>
                    </form>
                )}
                <button onClick={onClose} style={{ background: 'none', border: 'none', marginTop: '20px', cursor: 'pointer', fontSize: '13px', color: '#888' }}>
                    ← Back to site
                </button>
            </div>
        </div>
    );
};

export default Partners;
