const { processData } = require("../services/hierarchyService");

const handleBFHL = (req, res) => {
  const data = req.body.data || [];

  const result = processData(data);

  res.json({
    user_id: "nitinkeshav_08052006",
    email_id: "nitinkeshav0805@gmail.com",
    college_roll_number: "RA2311003050064",
    hierarchies: result.hierarchies,
    invalid_entries: result.invalid_entries,
    duplicate_edges: result.duplicate_edges,
    summary: result.summary
  });
};

module.exports = { handleBFHL };