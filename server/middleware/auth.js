
const checkAuth = (req, res, next) => {
    if (!req.session || !req.session.user) {
        return res.status(401).json({
            message: 'Необходимо авторизоваться'
        });
    }

    next();
};

const checkRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.session || !req.session.user) {
            return res.status(401).json({
                message: 'Необходимо авторизоваться'
            });
        }

        const userRole = req.session.user.role_code;

        if (!allowedRoles.includes(userRole)) {
            return res.status(403).json({
                message: 'Недостаточно прав для выполнения операции'
            });
        }

        next();
    };
};

module.exports = {
    checkAuth,
    checkRole
};
