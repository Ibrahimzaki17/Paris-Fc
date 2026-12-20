import "./SkeletonLoader.css";

function SkeletonLoader({ variant = "match", count = 6 }) {

  // Reusable player card skeleton
  const PlayerSkeleton = ({ type = "player-card" }) => (
    <div className={`skeleton-player-card ${type}`}>
      <div className="skeleton-player-image shimmer"></div>

      <div className="skeleton-player-details">
        <div className="skeleton-line skeleton-name shimmer"></div>
        <div className="skeleton-line skeleton-position shimmer"></div>
        <div className="skeleton-number shimmer"></div>
      </div>
    </div>
  );

  // Reusable match card skeleton
  const MatchSkeleton = () => (
    <div className="skeleton-match-card">

      <div className="skeleton-teams">

        <div className="skeleton-team">
          <div className="skeleton-team-image shimmer"></div>
          <div className="skeleton-line skeleton-team-name shimmer"></div>
        </div>

        <div className="skeleton-vs shimmer"></div>

        <div className="skeleton-team">
          <div className="skeleton-team-image shimmer"></div>
          <div className="skeleton-line skeleton-team-name shimmer"></div>
        </div>

      </div>

      <div className="skeleton-line skeleton-match-date shimmer"></div>
      <div className="skeleton-line skeleton-match-info shimmer"></div>
      <div className="skeleton-line skeleton-match-info shimmer"></div>

    </div>
  );

  // Main players page skeleton
  if (variant === "players-page") {
    const sections = [
      { title: "Goalkeepers", count: 3 },
      { title: "Defenders", count: 4 },
      { title: "Midfielders", count: 4 },
      { title: "Forwards", count: 4 }
    ];

    return (
      <div className="players-page skeleton-players-page">

        <div className="skeleton-heading shimmer"></div>
        <div className="skeleton-navigation">
          {[1, 2, 3, 4].map(item => (
            <div key={item} className="skeleton-nav-item shimmer"></div>
          ))}
        </div>

        {sections.map(section => (
          <div className="skeleton-player-section" key={section.title}>

            <div className="skeleton-section-title shimmer"></div>

            <div className="players-container">
              {Array.from({ length: section.count }).map((_, index) => (
                <PlayerSkeleton key={index} />
              ))}
            </div>

            <div className="skeleton-view-all shimmer"></div>

          </div>
        ))}

      </div>
    );
  }

  // Individual player position page skeleton
  if (variant === "player-list") {
    return (
      <div className="midfield-section skeleton-player-list">

        <div className="skeleton-heading shimmer"></div>

        <div className="midfields-container">
          {Array.from({ length: count }).map((_, index) => (
            <PlayerSkeleton key={index} type="midfield-card" />
          ))}
        </div>

      </div>
    );
  }

  // Matches skeleton
  if (variant === "match") {
    return (
      <div className="matches-section skeleton-matches">

        <div className="skeleton-heading shimmer"></div>

        <div className="match-container">
          {Array.from({ length: count }).map((_, index) => (
            <MatchSkeleton key={index} />
          ))}
        </div>

      </div>
    );
  }

  return null;
}

export default SkeletonLoader;
