const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID || 'dummy_id',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'dummy_secret',
      callbackURL: 'http://localhost:5000/api/auth/google/callback',
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails && profile.emails.length > 0 ? profile.emails[0].value : '';
        if (!email) {
          return done(new Error('Google account must have an email associated.'), null);
        }

        let user = await User.findOne({
          $or: [{ googleId: profile.id }, { email: email.toLowerCase() }],
        });

        if (!user) {
          // Create new student user
          user = await User.create({
            name: profile.displayName || 'Google User',
            email: email.toLowerCase(),
            role: 'student',
            googleId: profile.id,
            emailVerified: true,
            isVerified: true,
            // Generate a random long password for safety since self-registering
            password: require('crypto').randomBytes(16).toString('hex'),
          });
        } else {
          let updated = false;
          if (!user.googleId) {
            user.googleId = profile.id;
            updated = true;
          }
          // If logged in via Google, mark email verified
          if (!user.emailVerified) {
            user.emailVerified = true;
            user.isVerified = true;
            updated = true;
          }
          if (updated) {
            await user.save();
          }
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

module.exports = passport;
