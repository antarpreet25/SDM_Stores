const express = require('express');
const router = express.Router();
const path = require('path');

// About page route
router.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '/../views/Body.html')); // Ensure the path is correct
});

module.exports = router;
