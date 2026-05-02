const appJson = require('./app.json');

/** Loads EXPO_PUBLIC_* from mobile/.env — restart Expo after changing. */
module.exports = {
  expo: {
    ...appJson.expo,
    extra: {
      ...(appJson.expo.extra || {}),
      apiUrl: process.env.EXPO_PUBLIC_API_URL ?? undefined,
    },
  },
};
