import React, { useState } from 'react';
import './WrappedBanner.css';

const URL = 'https://seauobd.me/wrapped/';

const WrappedBanner = () => {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'SEA Wrapped 2026', url: URL });
      else {
        await navigator.clipboard.writeText(URL);
        setCopied(true);
      }
    } catch {
      /* share sheet dismissed */
    }
  };

  return (
    <section className="wrapped-banner" aria-label="SEA Wrapped 2026">
      <div className="wrapped-banner__inner">
        <div>
          <p className="wrapped-banner__kicker">NOW LIVE</p>
          <h2>SEA Wrapped 2026</h2>
          <p>Our year in building, unwrapped. Take the quiz and get your own card.</p>
          <div className="wrapped-banner__actions">
            <a className="wrapped-banner__cta" href="/wrapped/">Unwrap it →</a>
            <button type="button" onClick={share}>{copied ? 'Link copied' : 'Share'}</button>
          </div>
        </div>
        <a className="wrapped-banner__photos" href="/wrapped/" tabIndex={-1} aria-hidden="true">
          {['expo-group', 'expo-panel-1', 'blabs-final-session'].map((name) => (
            <img key={name} src={`/wrapped/photos/${name}.webp`} alt="" loading="lazy" />
          ))}
        </a>
      </div>
      <div className="wrapped-banner__marquee" aria-hidden="true">
        <span>{'OTHERS LIKE TO DREAM · WE LIKE TO BUILD · '.repeat(8)}</span>
      </div>
    </section>
  );
};

export default WrappedBanner;
