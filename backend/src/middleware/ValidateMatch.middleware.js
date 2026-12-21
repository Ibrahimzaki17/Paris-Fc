import Match from "../models/match.js";
import { hasTeamConflict } from "../utils/match.utils.js";

const validateMatch = async (req, res, next) => {
  try {
    const { homeTeam, awayTeam, matchDate } = req.body;

    // Validate team names
    const home = homeTeam?.trim();
    const away = awayTeam?.trim();

    if (!home || !away) {
      return res.status(400).json({
        message: "Please provide both team names.",
      });
    }

    // Teams cannot play against themselves
    if (home.toLowerCase() === away.toLowerCase()) {
      return res.status(400).json({
        message: "A team cannot play against itself.",
      });
    }

    // Validate date
    const parsedDate = new Date(matchDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        message: "Please provide a valid match date.",
      });
    }

    // Determine the effective match status
    let status = req.body.status;

    if (req.method === "POST") {
      status = status || "upcoming";
    } else if (req.method === "PUT" && !status) {
      const existingMatch = await Match.findById(req.params.id);

      if (!existingMatch) {
        return res.status(404).json({
          message: "Match not found.",
        });
      }

      status = existingMatch.status;
    }

    // Validate status
    const allowedStatuses = ["upcoming", "completed", "postponed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid match status.",
      });
    }

    // Upcoming and postponed matches cannot have past dates
    if (status !== "completed") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (parsedDate < today) {
        return res.status(400).json({
          message: "Upcoming or postponed matches cannot have a past date.",
        });
      }
    }

    // Check team conflicts, excluding the current match during editing
    const existingConflict = await hasTeamConflict(
      home,
      away,
      parsedDate,
      req.params.id
    );

    if (existingConflict) {
      return res.status(400).json({
        message: "One of these teams already has a match scheduled on this date.",
      });
    }

    // Pass validated values to the controller
    req.matchDate = parsedDate;
    req.body.homeTeam = home;
    req.body.awayTeam = away;
    req.body.status = status;

    next();

  } catch (error) {
    next(error);
  }
};

export default validateMatch;
