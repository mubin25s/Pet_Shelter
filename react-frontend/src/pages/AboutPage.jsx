import React, { useEffect, useState } from 'react';
import { apiCall } from '../api/api';

export default function AboutPage() {
  const [settings, setSettings] = useState(null);
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiCall('settings.php'),
      apiCall('misc.php?type=public_volunteers'),
    ]).then(([s, v]) => {
      if (s && !s.error) setSettings(s);
      if (Array.isArray(v)) setVolunteers(v);
      setLoading(false);
    });
  }, []);

  const paragraphs = (settings?.about_text || 'Dedicated to rescuing, rehabilitating, and rehoming animals in need.')
    .split('\n')
    .filter(Boolean);

  return (
    <div className="page-wrapper fade-in">
      <div className="container">
        <div className="about-hero">
          <h1>About Paws Shelter</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
            Dedicated to rescuing, rehabilitating, and rehoming animals in need.
          </p>
        </div>

        <div className="about-container">
          {loading ? (
            <div className="loading-center">
              <div className="spinner" />
              <p>Loading shelter story...</p>
            </div>
          ) : (
            <>
              <div className="about-content">
                {paragraphs.map((text, i) => (
                  <p key={i}>{text}</p>
                ))}
              </div>

              {/* Founder Section */}
              <div
                style={{
                  textAlign: 'center',
                  marginBottom: 40,
                  padding: 32,
                  background: '#fdfaf4',
                  borderRadius: 18,
                  border: '1px solid #f0e6d8',
                }}
              >
                <h3 style={{ color: 'var(--primary)', marginBottom: 18, fontSize: '1.35rem' }}>
                  Meet Our Founder
                </h3>
                <img
                  src="/images/Founder (2).png"
                  alt={settings?.founder_name || 'Founder'}
                  onError={e => { e.target.style.display = 'none'; }}
                  style={{
                    width: 110,
                    height: 110,
                    borderRadius: '50%',
                    objectFit: 'cover',
                    margin: '0 auto 14px',
                    border: '4px solid var(--primary)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                />
                <h4 style={{ fontSize: '1.35rem', color: 'var(--text)', marginBottom: 4 }}>
                  {settings?.founder_name || 'K.M. Fathum Mubin Sachcha'}
                </h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>Founder &amp; Director</p>
              </div>

              {/* Volunteers Section */}
              <div style={{ textAlign: 'center', marginBottom: 40 }}>
                <h3 style={{ color: 'var(--primary)', marginBottom: 20, fontSize: '1.35rem' }}>
                  Meet Our Volunteers
                </h3>
                {volunteers.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>Our volunteer team is growing every day!</p>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16 }}>
                    {volunteers.map(v => (
                      <div
                        key={v.id}
                        style={{
                          background: '#fff',
                          border: '1px solid #f0e6d8',
                          borderRadius: 14,
                          padding: '16px 22px',
                          minWidth: 180,
                          boxShadow: 'var(--shadow-sm)',
                        }}
                      >
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: '50%',
                            background: 'var(--primary-gradient)',
                            color: '#fff',
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 10px',
                          }}
                        >
                          {v.name?.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ fontWeight: 700 }}>{v.name}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          Volunteer{v.age ? ` • ${v.age} yrs` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Contact Section */}
              <div className="contact-section">
                <h3>Get in Touch</h3>
                <div className="contact-grid">
                  <div className="contact-item">
                    <div className="contact-icon">📍</div>
                    <div>
                      <strong>Location</strong>
                      <p style={{ color: 'var(--text-muted)' }}>
                        {settings?.shelter_location || 'Ashulia, Savar, Dhaka'}
                      </p>
                    </div>
                  </div>
                  <div className="contact-item">
                    <div className="contact-icon">📧</div>
                    <div>
                      <strong>Email</strong>
                      <p style={{ color: 'var(--text-muted)' }}>
                        {settings?.contact_email || 'petshelter@gmail.com'}
                      </p>
                    </div>
                  </div>
                  <div className="contact-item">
                    <div className="contact-icon">📞</div>
                    <div>
                      <strong>Phone</strong>
                      <p style={{ color: 'var(--text-muted)' }}>
                        {settings?.contact_phone || '+880 1302 910017'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
