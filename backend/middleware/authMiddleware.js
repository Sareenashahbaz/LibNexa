const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: 'Access denied. No token provided.'
        });
    }

    const [scheme, token] = authHeader.trim().split(/\s+/);

    if (scheme.toLowerCase() !== 'bearer' || !token) {
        return res.status(401).json({
            message: 'Access denied. Use the Authorization header in the format: Bearer <token>.'
        });
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;
        next();

    } catch (error) {

        const message = error.name === 'TokenExpiredError'
            ? 'Token expired. Please log in again.'
            : error.name === 'JsonWebTokenError' && error.message === 'invalid signature'
                ? 'Invalid token signature. The login and report requests are using different JWT secrets or server instances.'
                : error.name === 'JsonWebTokenError' && error.message === 'jwt malformed'
                    ? 'Malformed token. Copy only the token value from the login response—without quotes or a Bearer prefix.'
                    : 'Token verification failed.';

        return res.status(401).json({
            message
        });
    }
};

module.exports = verifyToken;
