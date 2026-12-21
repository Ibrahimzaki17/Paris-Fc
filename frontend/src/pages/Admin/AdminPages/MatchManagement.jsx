import api from "../../../api/axios";
import { useState, useEffect } from "react";
import formatMatchDate from "../../../formatDate";
import { useOutletContext } from "react-router";

function MatchManagement() {
  // const {fetchDashboardData} = useOutletContext();

  //add match
  const [addMatch, setAddMatch] = useState(false);

  //edit match
  const [editMatch, setEditMatch] = useState(false);

  //delete match
  const [deleteMatch, setDeleteMatch] = useState(false);

  const [matchToDelete, setMatchToDelete] = useState(null);


  /**********************CONNECTING TO THE BACKEND************************* */
  //displaying matches states
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  //pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalMatches, setTotalMatches] = useState(0);

  //adding macthes states

  const [matchForm, setMatchForm] = useState({
    homeTeam: "",
    awayTeam: "",
    matchDate: "",
    competition: "",
    venue: "",
    status: "upcoming",
    homeScore: "",
    awayScore: "",
  });


  //images
  const [homeImage, setHomeImage] = useState(null);
  const [homeImagePreview, setHomeImagePreview] = useState(null);
  const [awayImage, setAwayImage] = useState(null);
  const [awayImagePreview, setAwayImagePreview] = useState(null);

  //success state
  const [formSuccess, setFormSuccess] = useState("");

  //error states
  const [formError, setFormError] = useState("");
  const [validationErrors, setValidationErrors] = useState([]);

  //Fetching match api
  const fetchMatches = async (page = currentPage) => {
    try {
      setLoading(true);
      const response = await api.get(`/matches?page=${page}&limit=8`);

      setMatches(response.data.matches);
      setCurrentPage(response.data.currentPage);
      setTotalPages(response.data.totalPages)
      setTotalMatches(response.data.totalMatches)

    } catch (error) {
      setError("Failed to load")
      console.error(error);

    } finally {
      setLoading(false)
    }


  }

  useEffect(() => {
    fetchMatches();
  }, []);

  if (loading) {
    return <div className="spinner">Loading...</div>
  }

  if (error) {
    return <div className="error-message">{error}</div>
  }


  const handleMatchChange = (e) => {
    const { name, value } = e.target;

    setMatchForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setValidationErrors((prev) =>
      prev.filter((error) => error.field !== name)
    );

    setFormError("");
  };


  /*******************ADD MATCH******************** */
  function openAddMatch() {
    setAddMatch(true);
  }

  //add match function


  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      matchForm.homeTeam.trim().toLowerCase() ===
      matchForm.awayTeam.trim().toLowerCase()
    ) {
      setFormError("A team cannot play against itself.");
      return;
    }

    // Only upcoming and postponed matches must not have past dates
    if (
      matchForm.status !== "completed" &&
      matchForm.matchDate < today
    ) {
      setFormError("Upcoming or postponed matches cannot have a past date.");
      return;
    }

    // Validate scores for completed matches
    if (matchForm.status === "completed") {
      const homeScore = Number(matchForm.homeScore);
      const awayScore = Number(matchForm.awayScore);

      if (
        matchForm.homeScore === "" ||
        matchForm.awayScore === "" ||
        !Number.isInteger(homeScore) ||
        !Number.isInteger(awayScore) ||
        homeScore < 0 ||
        awayScore < 0
      ) {
        setFormError("Please enter valid, non-negative match scores.");
        return;
      }
    }

    setFormError("");
    setFormSuccess("");

    try {
      const formData = new FormData();

      formData.append("homeTeam", matchForm.homeTeam);
      formData.append("awayTeam", matchForm.awayTeam);
      formData.append("matchDate", matchForm.matchDate);
      formData.append("competition", matchForm.competition);
      formData.append("venue", matchForm.venue);
      formData.append("status", matchForm.status);

      if (matchForm.status === "completed") {
        formData.append("homeScore", matchForm.homeScore);
        formData.append("awayScore", matchForm.awayScore);
      }

      if (homeImage) {
        formData.append("homeImage", homeImage);
      }

      if (awayImage) {
        formData.append("awayImage", awayImage);
      }

      // Create match
      const response = await api.post("/matches", formData);

      // Display success message
      setFormSuccess(response.data.message || "Match created successfully!");

      setFormError("");

      // Refresh matches separately so refresh failure
      // does not incorrectly report match creation failure.
      try {
        await fetchMatches();
      } catch (refreshError) {
        console.error("Match created, but refreshing the list failed:", refreshError);
      }

      // Reset form
      setMatchForm({
        homeTeam: "",
        awayTeam: "",
        matchDate: "",
        competition: "League",
        venue: "",
        status: "upcoming",
        homeScore: "",
        awayScore: "",
      });

      setHomeImage(null);
      setAwayImage(null);
      setHomeImagePreview(null);
      setAwayImagePreview(null);

      // Close form after displaying success message
      setTimeout(() => {
        closeAddMatch();
      }, 1500);

    } catch (error) {
      console.error("Create match error:", error);

      const responseData = error.response?.data;

      if (responseData?.errors && Array.isArray(responseData.errors)) {
        setValidationErrors(responseData.errors);
      } else {
        setFormError(
          responseData?.message || "Failed to create match."
        );
      }
    }
  };


  const closeAddMatch = () => {
    setAddMatch(false);
    setFormError("");
    setValidationErrors([]);
    setFormSuccess("");
    setMatchForm({
      homeTeam: "",
      awayTeam: "",
      matchDate: "",
      competition: "",
      venue: ""
    })
    setHomeImage(null);
    setAwayImage(null);
    setHomeImagePreview(null);
    setAwayImagePreview(null);
  };

  /**************EDIT MATCH********** */
  const openEditMatch = (match) => {
    setMatchForm({
      id: match.id,
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      matchDate: match.matchDate.split("T")[0],
      competition: match.competition,
      venue: match.venue,
      status: match.status,
      homeScore: match.homeScore,
      awayScore: match.awayScore,
    })
    //show existing images
    setHomeImage(null);
    setAwayImage(null);

    setHomeImagePreview(match.homeImage);
    setAwayImagePreview(match.awayImage);

    setFormError("");
    setFormSuccess("");

    setEditMatch(true);
  };

  //edit match function
  const handleEditMatch = async (e) => {
    e.preventDefault();

    //prepare multipart data for file uploads
    const formData = new FormData();
    formData.append("homeTeam", matchForm.homeTeam);
    formData.append("awayTeam", matchForm.awayTeam);
    formData.append("matchDate", matchForm.matchDate);
    formData.append("competition", matchForm.competition);
    formData.append("venue", matchForm.venue);
    formData.append("status", matchForm.status);

    if (matchForm.status === "completed") {
      formData.append("homeScore", matchForm.homeScore);
      formData.append("awayScore", matchForm.awayScore);
    }

    if (homeImage) {
      formData.append("homeImage", homeImage);
    }

    if (awayImage) {
      formData.append("awayImage", awayImage);
    }

    try {
      const response = await api.put(`/matches/${matchForm.id}`, formData);
      setFormError("");
      setFormSuccess(response.data.message || "Match updated succesfully");

      setTimeout(() => {
        setEditMatch(false);
        setMatchForm({
          homeTeam: "",
          awayTeam: "",
          matchDate: "",
          competition: "",
          venue: ""
        })
        setFormSuccess("");

        fetchMatches();
      }, 1500);


    } catch (error) {
      const data = error.response?.data;
      if (data?.errors) {
        // Validation middleware errors
        setFormError(data.errors[0].message);
      } else {
        // Other errors like "User already exists"
        setFormError(data?.message || "Something went wrong.");
      }

    }

  }

  const closeEditMatch = () => {
    setEditMatch(false);
    setFormError("");
    setFormSuccess("");
    setMatchForm({
      homeTeam: "",
      awayTeam: "",
      matchDate: "",
      competition: "",
      venue: ""
    })

    setHomeImage(null);
    setAwayImage(null);
    setHomeImagePreview(null);
    setAwayImagePreview(null)
  };

  /***************DELETE MATCH*********** */
  const openDeleteMatch = (match) => {
    setMatchToDelete({
      id: match.id,
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      matchDate: match.matchDate.split("T")[0],
      competition: match.competition,
      venue: match.venue,
    })

    setDeleteMatch(true);
  };

  //delete match function
  const handleDeleteMatch = async () => {
    try {
      const response = await api.delete(`/matches/${matchToDelete.id}`);

      setMatches((previousMatches) =>
        previousMatches.filter(
          (match) => match.id !== matchToDelete.id
        )
      )

      setFormError("");
      setFormSuccess(
        response.data.message || "Match deleted successfully"
      );

      setTimeout(async () => {
        setDeleteMatch(false);
        setMatchToDelete(null);

        setFormError("");
        setFormSuccess("");

        // Calculate how many matches remain
        const remainingMatches =
          totalMatches - 1;

        // Calculate the last available page
        const newTotalPages =
          Math.ceil(remainingMatches / 5);

        // If current page no longer exists,
        // move to the previous page
        const pageToFetch =
          currentPage > newTotalPages
            ? newTotalPages
            : currentPage;

        // await fetchMatches(pageToFetch); 

        // fetchDashboardData();

      }, 1500);

    } catch (error) {
      const data = error.response?.data;
      setFormError(data?.message || "Something went wrong.");
    }
  };

  const closeDeleteMatch = () => {
    setDeleteMatch(false);
    setMatchToDelete(null);
    setValidationErrors([])
    setFormError("");
    setFormSuccess("");
  };

  const today = new Date().toLocaleDateString("en-CA");

  return (
    <div className="match-managment">
      <span>
        <h2>MATCH MANAGEMENT</h2>
      </span>


      {addMatch && (
        <div className="delete-overlay">
          <div className="add-coach">
            <form onSubmit={handleSubmit}>
              {/* Home Team Name and Image */}
              <label>Home Team Name</label>
              <input
                type="text"
                placeholder="Enter Home Team Name"
                name="homeTeam"
                value={matchForm.homeTeam}
                onChange={handleMatchChange}
                required
              />

              {validationErrors.find((err) => err.field === "homeTeam") && (
                <p className="form-error">
                  {
                    validationErrors.find((err) => err.field === "homeTeam")
                      .message
                  }
                </p>
              )}

              <label>Home Team Image</label>
              <input
                type="file"
                accept="image/*"
                name="homeImage"
                onChange={(e) => {
                  const file = e.target.files[0];

                  if (file) {
                    setHomeImage(file);
                    setHomeImagePreview(URL.createObjectURL(file));
                  }
                }}
              />

              <div className="image-preview">
                {homeImagePreview && (
                  <img src={homeImagePreview} alt="Home team image preview" />
                )}
              </div>

              {/* Away Team Name and Image */}
              <label>Away Team Name</label>
              <input
                type="text"
                placeholder="Enter Away Team Name"
                name="awayTeam"
                value={matchForm.awayTeam}
                onChange={handleMatchChange}
                required
              />

              {validationErrors.find((err) => err.field === "awayTeam") && (
                <p className="form-error">
                  {
                    validationErrors.find((err) => err.field === "awayTeam")
                      .message
                  }
                </p>
              )}

              <label>Away Team Image</label>
              <input
                type="file"
                accept="image/*"
                name="awayImage"
                onChange={(e) => {
                  const file = e.target.files[0];

                  if (file) {
                    setAwayImage(file);
                    setAwayImagePreview(URL.createObjectURL(file));
                  }
                }}
              />

              <div className="image-preview">
                {awayImagePreview && (
                  <img src={awayImagePreview} alt="Away team image preview" />
                )}
              </div>

              {/* Match Date */}
              <label>Date</label>
              <input
                type="date"
                name="matchDate"
                min={matchForm.status === "completed" ? undefined : today}
                value={matchForm.matchDate}
                onChange={handleMatchChange}
                required
              />

              {validationErrors.find((err) => err.field === "matchDate") && (
                <p className="form-error">
                  {
                    validationErrors.find((err) => err.field === "matchDate")
                      .message
                  }
                </p>
              )}

              {/* Competition */}
              <label>Match Type</label>
              <select
                name="competition"
                value={matchForm.competition}
                onChange={handleMatchChange}
                required
              >
                <option value="League">League</option>
                <option value="Friendly">Friendly</option>
                <option value="Cup">Cup</option>
              </select>

              {validationErrors.find((err) => err.field === "competition") && (
                <p className="form-error">
                  {
                    validationErrors.find((err) => err.field === "competition")
                      .message
                  }
                </p>
              )}

              {/* Venue */}
              <label>Venue</label>
              <input
                type="text"
                placeholder="Enter venue"
                name="venue"
                value={matchForm.venue}
                onChange={handleMatchChange}
                required
              />

              {validationErrors.find((err) => err.field === "venue") && (
                <p className="form-error">
                  {
                    validationErrors.find((err) => err.field === "venue")
                      .message
                  }
                </p>
              )}

              {/* Match Status */}
              <label>Match Status</label>
              <select
                name="status"
                value={matchForm.status}
                onChange={handleMatchChange}
                required
              >
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed</option>
                <option value="postponed">Postponed</option>
              </select>

              {/* Scores - Only visible for completed matches */}
              {matchForm.status === "completed" && (
                <div className="score-inputs">
                  <div>
                    <label>Home Team Score</label>
                    <input
                      type="number"
                      name="homeScore"
                      min="0"
                      step="1"
                      placeholder="Home score"
                      value={matchForm.homeScore}
                      onChange={handleMatchChange}
                      required
                    />
                  </div>

                  <div>
                    <label>Away Team Score</label>
                    <input
                      type="number"
                      name="awayScore"
                      min="0"
                      step="1"
                      placeholder="Away score"
                      value={matchForm.awayScore}
                      onChange={handleMatchChange}
                      required
                    />
                  </div>
                </div>
              )}

              {/* Success and Error Messages */}
              <div>
                {formSuccess && <p className="success">{formSuccess}</p>}
                {formError && <p className="form-error">{formError}</p>}
              </div>

              {/* Buttons */}
              <div className="pagination">
                <button type="submit">Add New Match</button>
                <button type="button" onClick={closeAddMatch}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {editMatch && (
        <div className="edit-overlay">
          <div className="edit-popup">
            <h2>Edit Match</h2>
            <form onSubmit={handleEditMatch}>
              <label>Home Team Name</label>
              <input
                type="text"
                name="homeTeam"
                value={matchForm.homeTeam}
                onChange={handleMatchChange}
              />
              <label>Home Team Image</label>
              <input
                type="file"
                accept="images/*"
                onChange={(e) => {
                  const file = e.target.files[0];

                  if (file) {
                    setHomeImage(file);
                    setHomeImagePreview(URL.createObjectURL(file));
                  }
                }}

              />
              <div className="image-preview">
                {homeImagePreview && (
                  <img src={homeImagePreview} alt="home image" />
                )}
              </div>
              <label>Away Team Name</label>
              <input
                type="text"
                name="awayTeam"
                value={matchForm.awayTeam}
                onChange={handleMatchChange}
              />
              <label>Away Team Image</label>
              <input
                type="file"
                accept="images/*"
                onChange={(e) => {
                  const file = e.target.files[0];

                  if (file) {
                    setAwayImage(file);
                    setAwayImagePreview(URL.createObjectURL(file));
                  }
                }}

              />
              <div className="image-preview">
                {awayImagePreview && (
                  <img src={awayImagePreview} alt="away image" />
                )}
              </div>

              <label>Date</label>
              <input
                type="date"
                name="matchDate"
                value={matchForm.matchDate}
                onChange={handleMatchChange}
              />
              <label>Match Type</label>
              <select
                type="text"
                name="competition"
                value={matchForm.competition}
                onChange={handleMatchChange}
              >
                <option value="Friendly">Friendly</option>
                <option value="League">League</option>
                <option value="Cup">Cup</option>
              </select>
              <label>Venue</label>
              <input
                type="text"
                name="venue"
                value={matchForm.venue}
                onChange={handleMatchChange}
              />
              <label>Match Status</label>
              <select
                name="status"
                value={matchForm.status}
                onChange={handleMatchChange}
              >
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed</option>
                <option value="postponed">Postponed</option>
              </select>

              {matchForm.status === "completed" && (
                <>
                  <label>Home Score</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    name="homeScore"
                    value={matchForm.homeScore}
                    onChange={handleMatchChange}
                    required
                  />

                  <label>Away Score</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    name="awayScore"
                    value={matchForm.awayScore}
                    onChange={handleMatchChange}
                    required
                  />
                </>
              )}
              <div>
                {formSuccess && <p className="success">{formSuccess}</p>}

                {formError && <p className="form-error">{formError}</p>}
              </div>
              <div className="action-btns">
                <button type="submit">Save Changes</button>
                <button type="button" onClick={closeEditMatch}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteMatch && (
        <div className="delete-overlay">
          <div className="confirmation-message">
            <h2>Are you sure you want to delete This Match</h2>
            <p>
              {matchToDelete.homeTeam} VS {matchToDelete.awayTeam}
            </p>
          </div>
          <div>
            {formSuccess && (
              <p className="success-delete-message">{formSuccess}</p>
            )}
          </div>
          <div className="action-btns">
            <button onClick={handleDeleteMatch}>Delete</button>
            <button onClick={closeDeleteMatch}>Cancel</button>
          </div>
        </div>
      )}

      <div className="action-btns">
        <button onClick={openAddMatch}>Add Match</button>
      </div>
      <div className="upcoming-matches">
        <div className="matches-grid">
          {matches.map(match => {
            return (
              <div key={match.id} className="matches-card">
                <div className="teams">
                  <img src={`${match.homeImage}`} alt="homeimage" />
                  <h2>{match.homeTeam}</h2>
                  <p>VS</p>
                  <h2>{match.awayTeam}</h2>
                  <img src={`${match.awayImage}`} />
                </div>
                <div className="match-date">
                  <h2>{formatMatchDate(match.matchDate)}</h2>
                </div>
                <div className="match-type">
                  <h2>{match.competition}</h2>
                </div>
                <div className="match-type">
                  <h2>{match.venue}</h2>
                </div>
                <div className="pagination">
                  <button onClick={() => openEditMatch(match)}>Edit Match</button>
                  <button onClick={() => openDeleteMatch(match)}>Delete Match</button>
                </div>
              </div>

            );
          })}
        </div>


        <div className="pagination">
          <button onClick={() => fetchMatches(currentPage - 1)} disabled={currentPage === 1}>
            Previous
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button onClick={() => fetchMatches(currentPage + 1)} disabled={currentPage === totalPages}>
            Next
          </button>
        </div>

      </div>
    </div>
  );
}

export default MatchManagement;
