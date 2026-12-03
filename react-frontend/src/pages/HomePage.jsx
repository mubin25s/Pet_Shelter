import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const FEATURED = [
  {
    name: 'Golden Retrievers',
    img: '/images/dog_golden.png',
    desc: 'Loyal, gentle, and always ready for a game of fetch.',
  },
  {
    name: 'Tabby Cats',
    img: '/images/cat_1.webp',
    desc: 'Curious, affectionate companions for cozy afternoons.',
  },
  {
    name: 'Fluffy Rabbits',
    img: '/images/rabbit_1.webp',
    desc: 'Sweet and calm little friends looking for a caring home.',
  },
];

export default function HomePage() {
  const { loggedIn } = useAuth();

  return (
    <div className="fade-in">
      <section className="hero">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="hero-bg" />
        <div className="hero-overlay" />
        <div className="hero-content">
          <h1>Welcome to Paws Shelter</h1>
          <p className="quote">
            &ldquo;Until one has loved an animal, a part of one&rsquo;s soul remains unawakened.&rdquo;
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
            <Link to="/adopt" className="btn btn-primary btn-lg">
              🐾 Find a Friend
            </Link>
            <Link
              to={loggedIn ? '/donate' : '/register'}
              className="btn btn-secondary btn-lg"
              style={{ background: 'rgba(255,255,255,0.92)' }}
            >
              {loggedIn ? '💖 Support Our Shelter' : '✨ Join Our Community'}
            </Link>
          </div>
        </div>
      </section>

      <div className="container" style={{ paddingBottom: 70 }}>
        <h2 className="section-title">Meet Our Friends</h2>
        <p className="section-subtitle">
          Every rescued companion deserves warmth, care, and a forever home.
        </p>

        <div className="featured-pets">
          {FEATURED.map((item, idx) => (
            <Link
              key={item.name}
              to="/adopt"
              className={`featured-card fade-in-up delay-${(idx % 4) + 1}`}
            >
              <img src={item.img} alt={item.name} />
              <h3>{item.name}</h3>
              <p>{item.desc}</p>
            </Link>
          ))}
        </div>

        <h2 className="section-title">How You Can Help</h2>
        <p className="section-subtitle">
          Whether you adopt, donate, or report a stray in need, your kindness saves lives.
        </p>

        <div className="dashboard-grid" style={{ marginTop: 20 }}>
          <div className="dashboard-card">
            <h3>🐾 Adopt a Pet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              Browse vaccinated, health-checked pets waiting for a loving family.
            </p>
            <Link to="/adopt" className="btn btn-primary btn-sm">Browse Catalog</Link>
          </div>

          <div className="dashboard-card">
            <h3>🚑 Report a Rescue</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              Spot an injured or stray animal? Send a quick rescue alert with location and photo.
            </p>
            <Link to="/rescue" className="btn btn-primary btn-sm">Report Rescue</Link>
          </div>

          <div className="dashboard-card">
            <h3>💖 Donate &amp; Sustain</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              Fund meals, vaccinations, and emergency vet care with transparent tracking.
            </p>
            <Link to="/donate" className="btn btn-primary btn-sm">Donate Now</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
