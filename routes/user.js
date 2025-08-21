const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
    if (!req.session.userId || req.session.userType !== "user") {
        return res.redirect("/login");
    }
    res.render("user"); // Ensure user.ejs exists in the views folder
});

module.exports = router;
