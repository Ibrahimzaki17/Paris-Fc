import './MapSection.css';

function MapSection() {
  return (
    <section className="map-section">
      <div className="map-title">
        <h2>FIND OUR STADIUM</h2>
        <p>Visit us at our home ground in Garissa.</p>
      </div>

      <div className="map-container">
        <iframe
          title="Paris FC Stadium - Boystown High School"
          src="https://www.google.com/maps?q=-0.444442,39.652726&output=embed"
          width="100%"
          height="450"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>

      <a
        href="https://www.google.com/maps/dir/?api=1&destination=-0.444442%2C39.652726"
        target="_blank"
        rel="noopener noreferrer"
        className="directions-button"
      >
        Get Directions
      </a>
    </section>
  );
}

export default MapSection;
