import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ShieldCheck } from 'lucide-react';
import { Modal } from './ModalAndPanel';

type InfoTopic = 'about' | 'contact' | 'privacy' | 'charter' | null;

const TOPIC_CONTENT: Record<Exclude<InfoTopic, null>, { title: string; body: string }> = {
  about: {
    title: 'About CivicSaathi',
    body: 'CivicSaathi is a voice-first, multilingual public grievance platform designed to make municipal issue reporting accessible across English, Telugu, and Hindi with transparent stage-by-stage tracking.',
  },
  contact: {
    title: 'Municipal Grievance Desk',
    body: 'Citizen Helpdesk • Toll-Free Civic Helpline: 1800-425-2484 • Email: grievance@civicsaathi.gov.in • Municipal Civic Operations Center.',
  },
  privacy: {
    title: 'Privacy & Data Stewardship',
    body: 'Voice dictation is processed directly through your browser Speech Recognition interface. Only confirmed grievance descriptions, location landmarks, and workflow status events are persisted in the CivicSaathi municipal database.',
  },
  charter: {
    title: 'Citizen Service Charter',
    body: 'Every confirmed grievance receives an immutable reference ID (CIV-YYYY-NNNNN), automated department assignment, and auditable status transitions from registration through field resolution.',
  },
};

export const Footer: React.FC = () => {
  const [topic, setTopic] = useState<InfoTopic>(null);

  return (
    <footer className="bg-[#1C1917] text-[#D6D3D1] border-t border-[#292524]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#C2410C] flex items-center justify-center text-white">
                <MapPin className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-xl font-bold text-white">CivicSaathi</span>
            </div>
            <p className="mt-3 text-sm text-[#A8A29E] max-w-md leading-relaxed">
              Voice-first multilingual civic grievance platform empowering citizens to report
              neighborhood infrastructure issues in English, Telugu, or Hindi and follow real-time
              municipal resolution.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs text-[#FDE68A] bg-[#292524] border border-[#44403C] px-3 py-1.5 rounded-lg">
              <ShieldCheck className="w-4 h-4 text-[#C2410C] shrink-0" aria-hidden="true" />
              <span>Accessible Public Infrastructure & Grievance Redressal</span>
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-3">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/report" className="hover:text-white transition-colors">
                  Citizen Complaint Portal
                </Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-white transition-colors">
                  Track Complaint
                </Link>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <Link to="/authority" className="hover:text-white transition-colors">
                  Officer Console
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-3">
              Governance
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => setTopic('about')}
                  className="hover:text-white transition-colors"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setTopic('contact')}
                  className="hover:text-white transition-colors"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setTopic('privacy')}
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setTopic('charter')}
                  className="hover:text-white transition-colors"
                >
                  Service Charter
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#292524] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A8A29E]">
          <p>© 2026 CivicSaathi Public Infrastructure Platform.</p>
          <p>Languages: English • తెలుగు • हिन्दी</p>
        </div>
      </div>

      <Modal
        isOpen={topic !== null}
        onClose={() => setTopic(null)}
        title={topic ? TOPIC_CONTENT[topic].title : ''}
        maxWidthClass="max-w-lg"
      >
        <p className="text-sm text-[#57534E] leading-relaxed">
          {topic ? TOPIC_CONTENT[topic].body : ''}
        </p>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => setTopic(null)}
            className="px-4 py-2 rounded-xl bg-[#1C1917] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </Modal>
    </footer>
  );
};
