// middleware/auth.js

function isUser(req, res, next) {
    if (req.session.userId && req.session.userType === "user") {
        return next();
    }
    return res.redirect("/login");
}

function isAdmin(req, res, next) {
    if (req.session.userId && req.session.userType === "admin") {
        return next();
    }
    return res.redirect("/login");
}

module.exports = { isUser, isAdmin };
