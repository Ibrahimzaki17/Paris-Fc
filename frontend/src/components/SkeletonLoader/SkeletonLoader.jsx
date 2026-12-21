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

  //news skeleton
  const NewsSkeleton = () => (
    <div className="skeleton-news-card">
      <div className="skeleton-news-image shimmer"></div>

      <div className="skeleton-news-content">
        <div className="skeleton-line skeleton-news-title shimmer"></div>

        <div className="skeleton-line skeleton-news-description shimmer"></div>
        <div className="skeleton-line skeleton-news-description shimmer"></div>
        <div className="skeleton-line skeleton-news-description short shimmer"></div>

        <div className="skeleton-line skeleton-news-date shimmer"></div>
      </div>
    </div>
  );

  //coach skeleton
  const CoachSkeleton = ({ assistant = false }) => (
    <div className={`skeleton-coach-card ${assistant ? "assistant" : "head"}`}>
      <div className="skeleton-coach-image shimmer"></div>

      <div className="skeleton-coach-details">
        <div className="skeleton-line skeleton-coach-name shimmer"></div>
        <div className="skeleton-line skeleton-coach-position shimmer"></div>

        {!assistant && (
          <>
            <div className="skeleton-line skeleton-coach-description shimmer"></div>
            <div className="skeleton-line skeleton-coach-description shimmer"></div>
            <div className="skeleton-line skeleton-coach-description short shimmer"></div>
          </>
        )}
      </div>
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

  if (variant === "news") {
    return (
      <div className="news-section skeleton-news">
        <div className="news-title">
          <div className="skeleton-heading shimmer"></div>
        </div>

        <div className="recent-announcements skeleton-news-container">
          {Array.from({ length: count }).map((_, index) => (
            <NewsSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (variant === "coaches") {
    return (
      <div className="coach-section skeleton-coaches">
        <div className="section-title">
          <div className="skeleton-heading shimmer"></div>
        </div>

        <div className="head-coach-section">
          <div className="skeleton-coach-subheading shimmer"></div>
          <CoachSkeleton />
        </div>

        <div className="assistant-coach-section">
          <div className="skeleton-coach-subheading shimmer"></div>

          <div className="assistant-coaches-container">
            {Array.from({ length: count }).map((_, index) => (
              <CoachSkeleton key={index} assistant />
            ))}
          </div>
        </div>

        <div className="philosophy-section">
          <div className="skeleton-philosophy-title shimmer"></div>
          <div className="skeleton-philosophy-text shimmer"></div>
        </div>
      </div>
    );
  }

  return null;
}

export default SkeletonLoader;
