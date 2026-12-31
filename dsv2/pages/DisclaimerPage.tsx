import React from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  makeNavHandler,
  PageHero,
  Reveal,
  type NavigateFn,
} from '../components/SharedUI';

interface DisclaimerPageProps {
  onNavigate: NavigateFn;
}

export const DisclaimerPage: React.FC<DisclaimerPageProps> = ({ onNavigate }) => {
  const supportEmail = SITE_CONFIG.integrations.supportEmail;

  return (
    <div className="ds-page">
      <PageHero
        kicker="Important Notice"
        title="Disclaimer"
        subtitle={`Educational scope, spiritual practice notices, and terms of reliance for content, courses, workshops, and digital guides published by ${SITE_CONFIG.brandName}.`}
        bgImage={SITE_CONFIG.assets.offerCelestialArt}
      />

      <section className="section-pad" aria-labelledby="disclaimer-heading">
        <div className="container ds-narrow-container">
          <Reveal>
            <article className="subpage-card legal-prose legal-prose-borderless">
              <h2 className="subpage-title" id="disclaimer-heading">
                Website &amp; Educational Disclaimer
              </h2>
              <p className="legal-org-line">
                <strong>Organization:</strong> {SITE_CONFIG.brandName} &middot; {SITE_CONFIG.location}
              </p>

              <h2>1. Educational &amp; Informational Purpose Only</h2>
              <p>
                All content, live online masterclasses, multi-day workshops, self-paced courses, downloadable PDF remedy guides, blog articles, and community discussions offered by {SITE_CONFIG.brandName} are provided solely for general educational, cultural, reflective, and spiritual learning purposes.
              </p>

              <h2>2. Not Medical, Legal, Financial, or Psychological Advice</h2>
              <p>
                None of the occult sciences, angelic modalities, Reiki systems, healing concepts, switch words, kitchen remedies, or divination methods taught on this platform constitute, or substitute for, licensed medical diagnosis, clinical treatment, mental health therapy, legal counsel, or financial investment advice. Always consult a qualified, licensed professional before making decisions affecting your health, finances, legal standing, or safety.
              </p>

              <h2>3. No Guaranteed Outcomes or Results</h2>
              <p>
                Spiritual, energetic, and traditional practices are deeply personal and vary widely from individual to individual. {SITE_CONFIG.brandName} makes no promises, warranties, or guarantees of specific physical, financial, relational, career, or life outcomes from attending any session, studying any course, or applying any remedy shared through our platform.
              </p>

              <h2>4. Traditional &amp; Cultural Perspectives</h2>
              <p>
                Certain modalities discussed on this website draw from historical, folk, metaphysical, and spiritual traditions. These teachings are presented with respect as systems of study and reflection rather than scientifically validated or empirically proven treatments.
              </p>

              <h2>5. Personal Responsibility</h2>
              <p>
                By accessing this website, purchasing a digital guide, or enrolling in any program, you acknowledge that you participate voluntarily and assume full personal responsibility for how you interpret, practice, or apply the information shared. Exercise discernment and stop any physical practice (such as lighting candles, using herbs/spices, or breathwork) if it causes discomfort or safety concern.
              </p>

              <h2>6. Certification Scope</h2>
              <p>
                Completion certificates awarded by {SITE_CONFIG.brandName} certify participation and structured learning within our private educational programs. They are not university degrees, statutory diplomas, or government-regulated professional licenses.
              </p>

              <h2>7. Testimonials, Examples &amp; Earnings Illustrations</h2>
              <p>
                Any personal reflections, sample leaderboards, or illustrative earnings estimators (such as on our{' '}
                <a
                  href="/affiliate-program"
                  onClick={makeNavHandler(onNavigate, '/affiliate-program')}
                >
                  Affiliate Program
                </a>{' '}
                page) are provided purely as examples or individual perspectives and do not guarantee similar outcomes or earnings for other learners or partners.
              </p>

              <h2>8. Third-Party Links &amp; External Platforms</h2>
              <p>
                Our website may link to external services such as payment gateways, social media profiles, video conferencing tools, or WhatsApp. {SITE_CONFIG.brandName} does not control and is not responsible for the availability, content, privacy practices, or terms of any third-party website or service.
              </p>

              <h2>9. Accuracy &amp; Updates</h2>
              <p>
                While we strive to keep program details, schedules, pricing, and editorial guides accurate and current, information may be updated, corrected, or revised without prior notice. Confirmed batch timings and official terms are always communicated directly upon enrollment.
              </p>

              <h2>10. Contact &amp; Clarifications</h2>
              <p>
                {supportEmail ? (
                  <>
                    If you have any questions about this Disclaimer or the educational scope of a specific offering, please email{' '}
                    <a href={`mailto:${supportEmail}`}>{supportEmail}</a> or reach us through our{' '}
                    <a href="/contact" onClick={makeNavHandler(onNavigate, '/contact')}>
                      Contact page
                    </a>
                    .
                  </>
                ) : (
                  <>
                    If you have any questions about this Disclaimer or the educational scope of a specific offering, please reach out through our{' '}
                    <a href="/contact" onClick={makeNavHandler(onNavigate, '/contact')}>
                      Contact page
                    </a>
                    .
                  </>
                )}
              </p>
            </article>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
