const { expo } = require('./app.json');

const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;

module.exports = {
  ...expo,
  plugins: [
    ...expo.plugins,
    [
      'react-native-maps',
      {
        androidGoogleMapsApiKey: googleMapsApiKey,
        iosGoogleMapsApiKey: googleMapsApiKey,
      },
    ],
  ],
  extra: {
    ...expo.extra,
    googleMapsConfigured: Boolean(googleMapsApiKey),
  },
};
